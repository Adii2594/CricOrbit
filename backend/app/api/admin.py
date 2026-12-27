from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import require_admin
from app.core.config import settings
from app.db.session import get_db
from app.models import Ball, ChatMessage, Prediction, User
from app.schemas import UserOut
from app.schemas.match import SimulatorCommand, SimulatorStatus
from app.simulator.engine import DEMO_ID
from app.simulator.runner import simulator

router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(require_admin)])


@router.get("/users", response_model=list[UserOut])
def list_users(db: Session = Depends(get_db)) -> list[User]:
    return list(db.scalars(select(User).order_by(User.id)))


def check_demo(match_id: str) -> None:
    if match_id != DEMO_ID:
        raise HTTPException(404, "Only the demo match has a simulator")


@router.get("/matches/{match_id}/simulator", dependencies=[Depends(check_demo)])
async def simulator_status(match_id: str) -> SimulatorStatus:
    return SimulatorStatus(running=simulator.running)


@router.post("/matches/{match_id}/simulator", dependencies=[Depends(check_demo)])
async def control_simulator(match_id: str, command: SimulatorCommand) -> SimulatorStatus:
    action = simulator.start if command.action == "start" else simulator.stop
    changed = await action()
    return SimulatorStatus(running=simulator.running, changed=changed)


@router.get("/stats")
def stats(db: Session = Depends(get_db)) -> dict[str, int | bool]:
    def count(model) -> int:
        return db.scalar(select(func.count()).select_from(model))

    return {"users": count(User), "balls": count(Ball), "predictions": count(Prediction),
            "chat_messages": count(ChatMessage), "simulator_running": simulator.running,
            "ai_configured": bool(settings.gemini_api_key)}


@router.delete("/chat/{message_id}", status_code=204)
def delete_chat(message_id: int, db: Session = Depends(get_db)) -> None:
    message = db.get(ChatMessage, message_id)
    if message is None:
        raise HTTPException(404, "Message not found")
    message.status = "deleted"  # kept for audit, hidden from history
    db.commit()
