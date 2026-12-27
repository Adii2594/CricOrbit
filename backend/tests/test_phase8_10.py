from fastapi.testclient import TestClient

from app.ai import commentary
from app.core.security import create_access_token
from app.db.base import Base
from app.db.session import SessionLocal, engine
from app.main import app
from app.models import Ball, ChatMessage, User
from app.simulator.engine import bowl_next_ball

Base.metadata.create_all(engine)


def login(name, role):
    with SessionLocal.begin() as db:
        user = User(username=name, email=f"{name}@t.com", password_hash="h", role=role)
        db.add(user)
        db.flush()
        return user.id, {"Authorization": f"Bearer {create_access_token(user.id, role)}"}


def test_ask_and_admin():
    fan_id, fan = login("final_fan", "fan")
    _, admin = login("final_admin", "admin")
    with TestClient(app) as client:
        url = "/api/matches/demo/ask"
        assert client.post(url, json={"question": "Score?"}).status_code == 401
        reply = client.post(url, json={"question": "Score?"}, headers=fan).json()
        assert reply["source"] == "scoreboard" and "score" in reply["answer"]
        assert client.get("/api/admin/stats", headers=fan).status_code == 403
        assert client.get("/api/admin/stats", headers=admin).json()["users"] >= 2
        with SessionLocal.begin() as db:
            message = ChatMessage(user_id=fan_id, match_id="demo", text="remove me")
            db.add(message)
            db.flush()
            message_id = message.id
        assert client.delete(f"/api/admin/chat/{message_id}", headers=fan).status_code == 403
        assert client.delete(f"/api/admin/chat/{message_id}", headers=admin).status_code == 204
        texts = [m["text"] for m in client.get("/api/matches/demo/chat").json()["messages"]]
        assert "remove me" not in texts


def test_ai_commentary_reaches_sockets(monkeypatch):
    monkeypatch.setattr(commentary, "generate", lambda *args: "What a moment!")
    with TestClient(app) as client:
        with client.websocket_connect("/ws?matchId=demo") as socket:
            socket.receive_json()
            for _ in range(300):
                seq = bowl_next_ball(__import__("random").Random())
                if commentary.enhance("demo", seq):
                    break
            while (message := socket.receive_json())["type"] != "commentary":
                pass
            assert message["data"] == {"seq": seq, "text": "What a moment!"}
        with SessionLocal() as db:
            assert db.query(Ball).filter_by(seq=seq).one().commentary == "What a moment!"
