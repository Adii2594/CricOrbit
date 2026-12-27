from anyio import from_thread
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.ai.moderation import ModerationUnavailable, is_allowed
from app.api.deps import require_fan
from app.api.matches import find_match
from app.core.rate_limit import chat_limit
from app.db.session import get_db
from app.models import ChatMessage, Match, User
from app.schemas.fan import ChatCreate, ChatOut, ChatPage
from app.services.chat import chat_lock, to_dict, visible
from app.ws.hub import hub

router = APIRouter(prefix="/api/matches/{match_id}/chat", tags=["chat"])


@router.post("", status_code=201)
def send_message(
    data: ChatCreate,
    match: Match = Depends(find_match),
    user: User = Depends(require_fan),
    db: Session = Depends(get_db),
) -> ChatOut:
    chat_limit.check(str(user.id), "Slow down: 5 messages per 10 seconds")
    db.commit()  # free the database connection while waiting for the AI
    try:
        allowed = is_allowed(data.text)
    except ModerationUnavailable:
        raise HTTPException(503, "Moderation is unavailable. Please try again shortly.")
    if not allowed:
        raise HTTPException(422, "Message rejected by moderation")

    with chat_lock:
        message = ChatMessage(user_id=user.id, match_id=match.id, text=data.text)
        db.add(message)
        db.commit()  # saved before anyone is told
        db.refresh(message)
    from_thread.run_sync(hub.notify, match.id)  # wake sockets on their own loop
    return ChatOut(**to_dict(message, user.username))


@router.get("")
def history(
    match: Match = Depends(find_match),
    before: int | None = Query(None, ge=1),
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
) -> ChatPage:
    query = visible(match.id)
    if before:
        query = query.where(ChatMessage.id < before)
    rows = db.execute(query.order_by(ChatMessage.id.desc()).limit(limit + 1)).all()
    page = [ChatOut(**to_dict(m, name)) for m, name in reversed(rows[:limit])]
    return ChatPage(messages=page, has_more=len(rows) > limit)
