"""Checks a running Krikbuzz: python smoke_test.py https://your-backend (needs: pip install httpx websockets)"""
import asyncio, json, sys, uuid
import httpx, websockets

base = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8000").rstrip("/")
c = httpx.Client(base_url=base + "/api", timeout=20)
fails = []

def check(name, ok, info=""):
    print("PASS" if ok else "FAIL", name, "" if ok else info)
    ok or fails.append(name)

async def replay(since):
    seqs = []
    async with websockets.connect(base.replace("http", "ws", 1) + f"/ws?matchId=demo&since={since}") as ws:
        while True:
            m = json.loads(await asyncio.wait_for(ws.recv(), 15))
            if m.get("type") == "ready":
                return seqs
            seq = m.get("seq") or (m.get("data") or {}).get("seq")
            if m.get("type") == "ball" and seq:
                seqs.append(seq)

r = c.post("/auth/signup", json={"name": "Smoke", "email": f"s{uuid.uuid4().hex[:8]}@example.com", "password": "Sm0ke-test-pass"})
check("signup", r.status_code == 201, r.text)
h = {"Authorization": "Bearer " + r.json().get("access_token", "")}
check("login rejects unknown user", c.post("/auth/login", json={"email": "no@example.com", "password": "whatever1"}).status_code == 401)
check("admin blocked for guests", c.get("/admin/overview").status_code == 401)
check("admin blocked for fans", c.get("/admin/overview", headers=h).status_code == 403)
check("match list", c.get("/matches").status_code == 200)
seqs = asyncio.run(replay(0))
check("replay is ordered, no duplicates", bool(seqs) and seqs == sorted(set(seqs)), seqs[:10])
if len(seqs) > 2:
    later = asyncio.run(replay(seqs[1]))
    check("replay honours since", bool(later) and min(later) > seqs[1], later[:5])
codes = [c.post("/matches/demo/chat", json={"text": f"Great shot {i}"}, headers=h).status_code for i in range(6)]
check("chat allows 5 then limits", codes[:5].count(429) == 0 and codes[5] == 429, codes)
r = c.post("/matches/demo/ask", json={"question": "What is the score?"}, headers=h)
check("ask the match", r.status_code == 200, r.text[:200])
r = c.get("/matches/demo/leaderboard")
check("leaderboard", r.status_code == 200, r.text[:200])
print(len(fails), "failed")
sys.exit(1 if fails else 0)
