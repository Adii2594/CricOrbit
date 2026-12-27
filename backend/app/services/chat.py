import threading
from datetime import timezone

from sqlalchemy import func, select

from app.db.session import SessionLocal
from app.models import ChatMessage, User

# Keeps message ids in the same order as they are committed.
chat_lock = threading.Lock()


def to_dict(message: ChatMessage, username: str) -> dict:
    stamp = message.created_at
    stamp = stamp if stamp.tzinfo else stamp.replace(tzinfo=timezone.utc)
    return {
        "id": message.id, "match_id": message.match_id, "user_id": message.user_id,
        "username": username, "text": message.text, "timestamp": stamp.isoformat(),
    }


def visible(match_id: str):
    return (
        select(ChatMessage, User.username)
        .join(User, User.id == ChatMessage.user_id)
        .where(ChatMessage.match_id == match_id, ChatMessage.status == "visible")
    )


def latest_chat_id(match_id: str) -> int:
    with SessionLocal() as db:
        query = select(func.max(ChatMessage.id)).where(ChatMessage.match_id == match_id)
        return db.scalar(query) or 0


def chats_after(match_id: str, cursor: int) -> list[dict]:
    query = visible(match_id).where(ChatMessage.id > cursor).order_by(ChatMessage.id).limit(100)
    with SessionLocal() as db:
        return [to_dict(m, name) for m, name in db.execute(query)]
