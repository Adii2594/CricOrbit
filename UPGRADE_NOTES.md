# Frontend upgrade notes

## Done (frontend only; backend, database and API unchanged)
- New homepage; new routes /live, /predictions, /chat, /ask, /about, /contact, /privacy, /terms; footer; phone bottom navigation.
- Match centre tabs: Live Score, Commentary, Full Scorecard, Match Statistics, Playing XI.
- Interactive ground with fullscreen mode, Escape/Exit, and delivery, four, six and wicket effects.
- Scorecards with maidens, extras and fall of wickets; over-wise commentary with filters; charts; partnerships.
- Heuristic win estimate, documented in frontend/src/utils/matchStats.js.
- Fixes: chat no longer scrolls the whole page; old balls are cleared when the demo match restarts;
  replayed balls trigger one match refresh instead of one request per ball.

## Not done (needs backend work)
- Wicket and match-winner predictions.
- Global leaderboard (rankings are per match) and ranking changes.
- Reporting chat messages.
- Ask the Match conversation context and team comparison (not reviewed or changed).

## Problem found, not fixed
backend/app/services/simulator.py `reset_match_data` deletes predictions and over scores. The demo simulator calls it
each time the match loops, so demo points and prediction history are lost. A fix probably needs a match "run" number
on predictions and over_scores, plus an Alembic migration.

## Verification
- tests/matchStats.test.js: 6/6, run with a small stand-in for Vitest.
- Batting and bowling figures matched the server's Python function on 300 random innings.
- UI checked in headless Chromium at 1366px and 390px with sample data and stand-ins for react-router-dom,
  axios and lucide-react. No page errors or horizontal overflow.
- NOT run: backend, pytest, existing Vitest specs, `npm run build`, a live WebSocket, Safari or a real phone.

## Run it
No new dependencies and no database changes. Environment variables are unchanged (.env.example).

    cd backend && pip install -r requirements.txt && alembic upgrade head && python -m app.scripts.seed
    uvicorn app.main:app --reload --port 8000
    cd frontend && npm install && npm test && npm run build && npm run dev

Deployment is unchanged: `docker compose up --build -d`.
