# Installation

## 1. Backend

```bash
cd backend
npm install
```

In `.env` and fill in your keys (Mongo URI, Groq/OpenAI/Anthropic key, Mistral key).

```bash
npm run dev
```

Backend runs on the port set in `backend/.env` (`PORT=5005`).

## 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Make sure `frontend/.env`'s `VITE_API_BASE_URL` matches the backend port (e.g. `http://localhost:5005`).

## 3. Open the app
From frontend Terminal
Visit the URL printed by Vite (usually `http://localhost:5173`).
