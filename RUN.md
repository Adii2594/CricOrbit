Backend:  cd backend; python -m venv .venv; .venv\Scripts\activate; pip install -r requirements.txt; copy .env.example .env; uvicorn app.main:app --reload
Frontend: cd frontend; npm install; npm run dev
Open http://localhost:5173
