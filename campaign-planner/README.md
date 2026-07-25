# AI-Powered Marketing Campaign Planner

Full codebase for the PRD: React (Vite) frontend + Express backend (AI proxy) +
Supabase (Auth, Postgres, RLS) + Gemini API.

This repo is ready to run locally and deploy, but **you need to provide your
own Supabase project and Gemini API key** — none of that can be created for
you automatically.

## 1. Supabase setup
1. Create a project at https://supabase.com.
2. In the SQL Editor, run `supabase/schema.sql` — this creates the
   `campaigns` and `user_brand_profiles` tables and enables Row Level Security.
3. Under Project Settings → API, copy your **Project URL** and **anon public key**.
4. Under Authentication → Providers, make sure Email is enabled (default).

## 2. Backend (Express API proxy)
```bash
cd backend
cp .env.example .env
# edit .env: add your GEMINI_API_KEY (from https://aistudio.google.com/apikey)
npm install
npm run dev        # runs on http://localhost:10000
```
Health check: `GET http://localhost:10000/health`

## 3. Frontend (React + Vite)
```bash
cd frontend
cp .env.example .env
# edit .env: add your Supabase URL/anon key, and VITE_API_URL (local backend for now)
npm install
npm run dev         # runs on http://localhost:5173
```

## 4. Deploying
- **Backend → Render:** create a new Web Service from this `backend/` folder.
  Set `GEMINI_API_KEY` and `EXTRA_ALLOWED_ORIGINS` (your Vercel URL) as
  environment variables. Render sets `PORT` automatically; the server already
  binds to `process.env.PORT` and `0.0.0.0`.
- **Frontend → Vercel:** import this repo, set the root directory to
  `frontend/`, and add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and
  `VITE_API_URL` (your live Render URL) as environment variables.
- After both are live, open the Vercel URL, sign up, and generate a campaign
  to confirm the CORS handshake works end-to-end.

## Project structure
```
backend/     Express API proxy — the only place the Gemini API key lives
frontend/    React app — auth, campaign wizard, dashboard, visualizer
supabase/    schema.sql — tables + RLS policies
```

## Notes / things you'll likely want to adjust
- The Gemini prompt lives in `backend/src/services/gemini.js` — tune it for
  tone, JSON strictness, or a different model as needed.
- `enable_meme_mode` and `target_language` are the two levers driving the
  transcreation/meme differentiators from the PRD (FR-1.1, FR-2.1).
- The frontend currently supports Email/Password auth only (per PRD scope).
- No automated tests are included — this is an MVP/hackathon scaffold.
