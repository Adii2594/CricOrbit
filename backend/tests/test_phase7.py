import itertools
from concurrent.futures import ThreadPoolExecutor

import pytest
from fastapi.testclient import TestClient

from app.ai import moderation
from app.core.config import settings
from app.core.security import create_access_token
from app.db.base import Base
from app.db.session import SessionLocal, engine
from app.main import app
from app.models import ChatMessage, User

Base.metadata.create_all(engine)
URL = "/api/matches/demo/chat"
names = itertools.count()


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setattr(moderation, "ask_gemini", lambda text: "nasty" not in text)
    with TestClient(app) as test_client:
        yield test_client


def login(role="fan"):
    name = f"chat{next(names)}"
    with SessionLocal.begin() as db:
        user = User(username=name, email=f"{name}@t.com", password_hash="h", role=role)
        db.add(user)
        db.flush()
        return {"Authorization": f"Bearer {create_access_token(user.id, role)}"}


def say(client, headers, text):
    return client.post(URL, json={"text": text}, headers=headers)


def count():
    with SessionLocal() as db:
        return db.query(ChatMessage).count()


def test_access_validation_history(client):
    fan, before = login(), count()
    assert client.post(URL, json={"text": "hi"}).status_code == 401
    assert say(client, login("admin"), "hi").status_code == 403
    assert say(client, login(), "   ").status_code == 422
    assert say(client, login(), "x" * 201).status_code == 422
    for text in ["one", "two", "three"]:
        assert say(client, fan, text).status_code == 201
    assert count() == before + 3
    page = client.get(f"{URL}?limit=2").json()
    assert [m["text"] for m in page["messages"]] == ["two", "three"] and page["has_more"]
    older = client.get(f"{URL}?limit=2&before={page['messages'][0]['id']}").json()
    assert older["messages"][-1]["text"] == "one"


def test_moderation_and_failures(client, monkeypatch):
    fan, before = login(), count()
    for text in ["this is nasty", "you IDIOT"]:  # AI verdict, then local filter
        response = say(client, fan, text)
        assert response.status_code == 422 and "moderation" in response.json()["error"]["message"]
    assert count() == before

    def broken(text):
        raise moderation.ModerationUnavailable("down")

    monkeypatch.setattr(moderation, "ask_gemini", broken)
    assert say(client, fan, "nice over").status_code == 201
    monkeypatch.setattr(settings, "chat_fail_closed", True)
    assert say(client, fan, "another").status_code == 503
    assert count() == before + 1


def test_rate_limit_with_concurrent_requests(client):
    fan, before = login(), count()
    with ThreadPoolExecutor(10) as pool:
        codes = list(pool.map(lambda i: say(client, fan, f"m{i}").status_code, range(10)))
    assert sorted(codes) == [201] * 5 + [429] * 5
    assert count() == before + 5


def test_broadcast_to_every_fan_once(client):
    fan = login()
    url = "/ws?matchId=demo"
    with client.websocket_connect(url) as a, client.websocket_connect(url) as b:
        assert a.receive_json()["type"] == b.receive_json()["type"] == "ready"
        assert say(client, fan, "nasty words").status_code == 422
        saved = say(client, fan, "what a catch").json()
        say(client, fan, "brilliant")
        for socket in (a, b):
            first, second = socket.receive_json(), socket.receive_json()
            assert first["type"] == "chat_message" and first["data"]["id"] == saved["id"]
            assert second["data"]["text"] == "brilliant"
