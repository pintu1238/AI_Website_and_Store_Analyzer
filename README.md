# SignalCart — Shopify Store Analyzer

Full-stack SaaS that **crawls a public Shopify store URL**, scores **23 checklist points** across **9 groups**, and shows findings in the dashboard. Marketing pages explain SEO/speed/accessibility tools; **only the in-app audit** runs the real crawl + engines.

**Default branch:** `master`  
**Deep architecture:** [`docs/SHOPIFY_STORE_ANALYZER.md`](docs/SHOPIFY_STORE_ANALYZER.md)  
**Shorter run cheat sheet:** [`project_run_command.txt`](project_run_command.txt)

---

## What this project uses

| Layer | Technology | Role |
|-------|------------|------|
| Frontend | **Next.js 16** (App Router), React 19, Tailwind 4 | Marketing site, app UI, admin console |
| API | **FastAPI**, Uvicorn | REST API, auth, audits, websites |
| Database | **PostgreSQL** (Supabase) | Users, websites, audits, findings, pages |
| Queue | **Celery** + **Redis** | Background crawl + scoring jobs |
| Crawl | **httpx**, **BeautifulSoup**, **Playwright** | Fetch pages, screenshots, behavioral probes |
| Scoring | Python checklist **engines** | Deterministic scores (`0.6.0-shopify-9groups`) |
| AI (optional) | **Ollama** (`qwen3.5:9b`) | Recommendation text only — scores never change |
| Auth | JWT + Argon2, **Google OAuth**, SMTP | Login, signup, forgot/reset password |

---

## How it works (short)

1. User signs in and adds a **website** (store URL).
2. User starts an **audit** → API enqueues a Celery task.
3. **Worker** crawls home / product / cart pages (sitemap helps discovery).
4. **Engines** run HTML detectors + optional Playwright probes → 9 group scores + findings.
5. Optional **Ollama** generates explanations after engines finish.
6. UI shows overview, category reports, checklist ✅/❌, history, view-store demos.

You need **Redis + API + worker + frontend** running for a full audit. API alone can serve auth/UI but audits will not complete without the worker.

---

## Prerequisites (install once)

| Requirement | Version / notes |
|-------------|-----------------|
| **Git** | Clone this repo |
| **Python** | 3.12+ (repo uses `.venv` at repo root) |
| **Node.js** | 20+ (for `frontend/`) |
| **PostgreSQL** | Supabase project — connection string in `backend/.env` |
| **Redis** | Bundled Windows build under `tools/redis/` (started via script) |
| **Playwright Chromium** | `playwright install chromium` (crawl screenshots + behavioral probes) |

**Optional (features still work without them):**

| Optional | Purpose |
|----------|---------|
| **Ollama** + `ollama pull qwen3.5:9b` | AI recommendations on audit pages |
| **Google OAuth** credentials | “Continue with Google” — [`docs/GOOGLE_OAUTH_FIND_ACCOUNT.md`](docs/GOOGLE_OAUTH_FIND_ACCOUNT.md) |
| **SMTP** (e.g. Gmail app password) | Forgot-password emails — [`docs/AUTH_RUNBOOK.md`](docs/AUTH_RUNBOOK.md) |

---

## First-time setup (Windows PowerShell)

Paths assume repo at `C:\Users\pintu\Desktop\AI-website-analyzer`. Adjust if yours differs.

### 1. Clone and open repo

```powershell
cd C:\Users\pintu\Desktop\AI-website-analyzer
```

### 2. Python virtual environment + backend dependencies

```powershell
python -m venv .venv
.\.venv\Scripts\pip install -r backend\requirements.txt
.\.venv\Scripts\playwright install chromium
```

### 3. Backend environment file

```powershell
cd backend
copy .env.example .env
```

Edit `backend/.env` (minimum for local dev):

- `DATABASE_URL` — Supabase Postgres URL (password URL-encoded)
- `JWT_SECRET` — long random string
- `REDIS_URL=redis://localhost:6380/0`
- `FRONTEND_ORIGIN=http://localhost:3000`

Add Google/SMTP/Ollama keys when you need those features (see `.env.example` comments).

### 4. Database migrations

```powershell
cd C:\Users\pintu\Desktop\AI-website-analyzer\backend
..\.venv\Scripts\alembic upgrade head
```

### 5. Frontend dependencies

```powershell
cd C:\Users\pintu\Desktop\AI-website-analyzer\frontend
npm install
```

Optional: create `frontend/.env.local` if API is not on default host:

```text
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## Run the project (every day — 4 processes)

Use **four terminals** (or background jobs). Order: Redis → API → worker → frontend.

### Terminal 1 — Redis (port 6380)

```powershell
cd C:\Users\pintu\Desktop\AI-website-analyzer\backend
.\start_redis.ps1
```

Details: [`tools/redis/README.md`](tools/redis/README.md)

### Terminal 2 — Backend API

```powershell
cd C:\Users\pintu\Desktop\AI-website-analyzer\backend
..\.venv\Scripts\python run.py
```

- API: http://localhost:8000  
- OpenAPI: http://localhost:8000/docs  
- Health: http://localhost:8000/health  

### Terminal 3 — Celery worker (required for audits)

```powershell
cd C:\Users\pintu\Desktop\AI-website-analyzer\backend
..\.venv\Scripts\python run_worker.py
```

On Windows the worker uses a **solo** pool (see `run_worker.py`).

### Terminal 4 — Frontend

```powershell
cd C:\Users\pintu\Desktop\AI-website-analyzer\frontend
npm run dev
```

- App: http://localhost:3000  

The dev script uses **`next dev --webpack`** so Tailwind/globals load reliably. If the UI looks unstyled, hard-refresh (`Ctrl+Shift+R`).

**Port already in use:** open http://localhost:3000 or stop the old process (`taskkill /PID <pid> /F`) and run `npm run dev` again.

---

## Verify it works

| Check | URL / action |
|-------|----------------|
| Frontend home | http://localhost:3000 |
| Sign up / login | http://localhost:3000/signup |
| Dashboard (after login) | http://localhost:3000/dashboard |
| Start scan | Scanner or Websites → run audit |
| API docs | http://localhost:8000/docs |

Regression (backend):

```powershell
cd C:\Users\pintu\Desktop\AI-website-analyzer\backend
..\.venv\Scripts\python scripts\day14_final_verify.py
```

---

## Admin console (local)

1. Log in at http://localhost:3000/login  
2. Open http://localhost:3000/admin  

Local dev admin credentials are listed in [`project_run_command.txt`](project_run_command.txt) (do not use in production).

Non-admin users are redirected away from `/admin`.

---

## Optional: Ollama recommendations

1. Install [Ollama](https://ollama.com) and run:

   ```powershell
   ollama pull qwen3.5:9b
   ```

2. In `backend/.env`:

   ```text
   OLLAMA_ENABLED=true
   OLLAMA_BASE_URL=http://127.0.0.1:11434
   OLLAMA_MODEL=qwen3.5:9b
   OLLAMA_TIMEOUT_SECONDS=180
   ```

3. Restart **API** and **worker**, run a new audit, open recommendations on the audit overview.

---

## Optional: Google sign-in + email password reset

- Console setup: [`docs/GOOGLE_OAUTH_FIND_ACCOUNT.md`](docs/GOOGLE_OAUTH_FIND_ACCOUNT.md)  
- Redirect URI: `http://localhost:8000/auth/google/callback`  
- JS origin: `http://localhost:3000`  
- Smoke tests: [`docs/AUTH_RUNBOOK.md`](docs/AUTH_RUNBOOK.md)

---

## Repository map

```
AI-website-analyzer/
├── backend/          # FastAPI, Celery, engines, crawl
├── frontend/         # Next.js UI
├── docs/             # Architecture, auth, examples
├── tools/redis/      # Local Redis for Windows
├── ai-training/      # Optional WSL LoRA (not required to run the app)
├── README.md         # This file
└── project_run_command.txt
```

---

## Production build (frontend)

```powershell
cd frontend
npm run build
npm run start
```

Set production `FRONTEND_ORIGIN`, `GOOGLE_REDIRECT_URI`, and SMTP for your domain before going live.

---

## More documentation

| Doc | Content |
|-----|---------|
| [`docs/README.md`](docs/README.md) | Index of all docs |
| [`docs/SHOPIFY_STORE_ANALYZER.md`](docs/SHOPIFY_STORE_ANALYZER.md) | 9 groups, API, modules, pipeline |
| [`frontend/README.md`](frontend/README.md) | Frontend-only setup and routes |
| [`ai-training/README.md`](ai-training/README.md) | Optional fine-tuning (WSL) |