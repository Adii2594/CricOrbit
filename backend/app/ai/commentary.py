"""Rewrites the template line for big moments, after the ball is already live."""
from sqlalchemy import select

from app.ai.gemini import generate
from app.db.session import SessionLocal
from app.models import Ball
from app.ws.hub import hub

INSTRUCTION = (
    "You are a cricket commentator. Write one lively sentence under 30 words about this "
    "delivery, using only the given facts."
)


def enhance(match_id: str, seq: int) -> str | None:
    query = select(Ball).where(Ball.match_id == match_id, Ball.seq == seq)
    with SessionLocal() as db:
        ball = db.scalar(query)
        if ball is None or not (ball.is_wicket or ball.runs_bat >= 4):
            return None
        facts = {"bowler": ball.bowler, "batter": ball.striker, "runs_off_bat": ball.runs_bat,
                 "wicket": ball.wicket_type}
    text = generate(INSTRUCTION, facts)  # no database connection held while waiting
    if not text:
        return None
    with SessionLocal.begin() as db:
        db.scalar(query).commentary = text[:300]
    hub.publish_commentary(match_id, seq, text[:300])
    return text
