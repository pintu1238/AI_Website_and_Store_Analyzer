# SignalCart — Shopify Store Analyzer

Full-stack SaaS that **crawls a public Shopify store URL**, scores **23 checklist points** across **9 groups**, and shows findings in the dashboard. Marketing pages explain SEO/speed/accessibility tools; **only the in-app audit** runs the real crawl + engines.

**Live website:** [https://ai-website-analyzer-frontend-nine.vercel.app/](https://ai-website-analyzer-frontend-nine.vercel.app/)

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

1. User signs in and adds a **website** (public store URL).
2. User starts an **audit** → API writes a row in Supabase and enqueues a Celery task on Redis.
3. **Worker** crawls **home**, **product**, and **cart** pages (sitemap + link discovery).
4. **Engines** score **23 checklist points** in **9 groups** (`sale_urgency`, `stock_pressure`, … `checkout_ease`). See [`docs/SHOPIFY_STORE_ANALYZER.md`](docs/SHOPIFY_STORE_ANALYZER.md).
5. Optional **Ollama** adds recommendation text (scores do not change).
6. UI: audit overview, per-category checklist, findings, history, marketing scanner preview.

You need **Redis + API + worker + frontend** running for a full audit. API alone can serve auth/UI but audits will not complete without the worker.

### Main UI routes (after login)

| Route | Use case |
|-------|----------|
| `/dashboard` | Overview metrics and shortcuts |
| `/websites` | Save store URLs and start audits |
| `/scanner` | Marketing-style analyze demo |
| `/history` | Past audits |
| `/audits/{id}` | Full report — 9 category cards |
| `/audits/{id}/categories/{group}` | Checklist + findings for one group |
| `/view-store/{code}` | HTML demo storefront (examples, not live Shopify) |
| `/profile` | Account, password, security |
| `/admin` | Ops console (admin role only) |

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

## Set up on another PC (ZIP copy)

Use this when you copied the project as a **ZIP** (or USB) instead of `git clone`.

### What each part does (use case)

| Piece | What it is | Why you need it | If you skip it |
|-------|------------|-----------------|----------------|
| **`frontend/`** | Next.js website | UI in the browser (`localhost:3000`) | No UI |
| **`backend/`** + **`run.py`** | FastAPI API | Login, websites, audits API, OpenAPI | No backend |
| **`run_worker.py`** | Celery worker | **Crawls stores and runs scoring** (long jobs) | Audits stay queued / never finish |
| **Redis** (`tools/redis/` + `start_redis.ps1`) | Message broker | Worker talks to API via Redis queue | Worker cannot run jobs |
| **`backend/.env`** | Secrets + config | DB URL, JWT, Redis URL, OAuth, SMTP, Ollama | API fails or cannot connect |
| **Supabase `DATABASE_URL`** | Cloud Postgres | Users, audits, findings (shared across PCs) | Same DB on every machine if you reuse `.env` |
| **`.venv/`** (Python) | Installed packages | FastAPI, Celery, Playwright, etc. | Recreate with `pip install` (recommended on new PC) |
| **`frontend/node_modules/`** | npm packages | Next.js, React, Tailwind | Recreate with `npm install` (recommended on new PC) |
| **Playwright Chromium** | Browser automation | Screenshots + behavioral checklist probes | Install via `playwright install chromium` |
| **`backend/storage/`** | Crawl HTML/screenshots | Local files for completed audits on *this* PC | New PC starts empty until new audits |
| **Ollama** (optional) | Local LLM | AI recommendation text on reports | Rule-based tips only |
| **Google OAuth + SMTP** (optional) | External services | Google login + forgot-password email | Email/password login only |
| **`ai-training/`** | WSL training sandbox | Custom model experiments | **Not needed** to run the app |

### What to put in the ZIP

**Include:**

- Full project **source** (`backend/`, `frontend/`, `docs/`, `tools/redis/` if Redis binaries are there)
- Your **`backend/.env`** file — **copy separately** if the ZIP tool skips hidden files (`.env` is gitignored but required on the new PC)

**Exclude (save size; reinstall on new PC):**

- `frontend/node_modules/` (often 500MB+)
- `.venv/` at repo root (machine-specific; rebuild with `pip install`)
- `backend/__pycache__/`, `frontend/.next/`
- `ai-training/.venv/`, large `outputs/` under `ai-training/` if present

### New PC checklist (Windows)

1. Install **Python 3.12+** and **Node.js 20+** (add to PATH).
2. Unzip project, e.g. `D:\AI-website-analyzer`.
3. If **`backend/.env` is missing**, copy from old PC or from `backend/.env.example` and fill in values (especially `DATABASE_URL`, `JWT_SECRET`, `REDIS_URL`).
4. If **Redis** is missing under `tools/redis/`, download [Redis for Windows](https://github.com/tporadowski/redis/releases/tag/v5.0.14.1) into `tools/redis/` (see [`tools/redis/README.md`](tools/redis/README.md)).
5. Run **first-time setup** below (venv, pip, playwright, `npm install`, `alembic upgrade head`).
6. Start **4 processes** every day (Redis → API → worker → frontend).

**Same data on both PCs:** use the **same Supabase `DATABASE_URL`** in `.env` — both machines share one database.

**Different data per PC:** use a separate Supabase project or different `DATABASE_URL` on the second machine.

### Optional: copy crawl files to the new PC

If you need **screenshots and HTML** from old audits on the new machine:

1. Copy the whole folder `backend/storage/` from the old PC into the same path on the new PC.
2. Keep the **same** `DATABASE_URL` so audit IDs in the DB match files on disk.

If you only copy code without `storage/`, old audits still show scores in the DB but screenshots may 404 until you re-run crawls.

### Security when moving `.env`

The `.env` file contains database passwords, JWT secret, Google client secret, and SMTP password. Do not upload it to public cloud or group chat. Prefer USB, password manager, or secure copy alongside the ZIP.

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
| Live site (Vercel) | https://ai-website-analyzer-frontend-nine.vercel.app/ |
| Frontend home (local) | http://localhost:3000 |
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

## Repository map (what lives where)

```
AI-website-analyzer/
├── .venv/                 # Python packages (create on each PC — do not rely on zip)
├── backend/
│   ├── .env               # Secrets (NOT in git — copy manually when moving PCs)
│   ├── .env.example       # Template for all env keys
│   ├── run.py             # Start FastAPI on port 8000
│   ├── run_worker.py      # Start Celery worker (audits)
│   ├── start_redis.ps1    # Start Redis on port 6380
│   ├── alembic/           # DB schema migrations
│   ├── migrations/        # Migration scripts
│   ├── scripts/           # Regression checks (day14_final_verify, etc.)
│   ├── storage/           # Crawled HTML + screenshots (local disk, per PC)
│   └── src/
│       ├── main.py        # FastAPI app + router registration
│       ├── config/        # Settings loaded from .env
│       ├── modules/       # auth, audits, crawl, engines, ai, admin, …
│       ├── tasks/         # Celery audit job
│       └── workers/       # Celery app config
├── frontend/
│   ├── src/app/           # Next.js routes (marketing, app, admin)
│   ├── src/api/           # HTTP client to backend
│   ├── src/components/    # UI
│   └── package.json       # npm run dev uses --webpack
├── docs/                  # Architecture + auth + examples
├── tools/redis/           # redis-server.exe + redis-cli (Windows)
├── ai-training/           # Optional WSL fine-tuning (not required)
├── project_run_command.txt
└── README.md
```

---

## Ports, URLs, and who listens

| Port | Service | Started by | Used for |
|------|---------|------------|----------|
| **6380** | Redis | `start_redis.ps1` | Celery task queue |
| **8000** | FastAPI | `run.py` | REST API, OAuth callback host |
| **3000** | Next.js | `npm run dev` | Browser UI |
| **11434** | Ollama (optional) | Ollama app | LLM recommendations |

| URL | Purpose |
|-----|---------|
| http://localhost:3000 | Main app |
| http://localhost:8000/docs | Swagger / OpenAPI |
| http://localhost:8000/health | API + DB (+ Ollama if enabled) |
| http://localhost:8000/auth/google/callback | Google OAuth redirect (must match Console) |

The browser only talks to **port 3000**. The Next.js app calls the API on **8000** (`NEXT_PUBLIC_API_URL`).

---

## Get the project (Git vs ZIP)

| Method | When to use | Notes |
|--------|-------------|-------|
| **`git clone`** | Same team, ongoing updates | `git pull origin master` for Khushi/team changes |
| **ZIP copy** | Offline / one-time move | Reinstall `.venv` + `node_modules`; copy `.env` by hand |

After clone or unzip, always run **first-time setup** on that machine.

---

## Supabase (database) — what you need

The app does **not** ship with a local Postgres server. It uses **Supabase** (hosted PostgreSQL).

1. Create a project at [supabase.com](https://supabase.com) (free tier is enough for dev).
2. **Project Settings → Database** → copy the **connection string** (URI).
3. URL-encode special characters in the password (`@`, `#`, etc.).
4. Paste into `backend/.env` as `DATABASE_URL=postgresql+psycopg://...`
5. On a new PC with the **same** `.env`, you see the **same users and audits**.
6. Run migrations once per database:

   ```powershell
   cd backend
   ..\.venv\Scripts\alembic upgrade head
   ```

**Pooler tip:** If you hit “too many connections” in dev, use Supabase **transaction pooler** port `6543` in the URL (see comments in `.env.example`).

---

## `backend/.env` — variables and use cases

Copy from `.env.example`. Minimum to boot:

| Variable | Required | Use case |
|----------|----------|----------|
| `DATABASE_URL` | **Yes** | All data: users, websites, audits, findings |
| `JWT_SECRET` | **Yes** | Signs login tokens — use a long random string; **new PC must use same secret** if you want existing sessions, or any secret for fresh logins |
| `REDIS_URL` | **Yes** | `redis://localhost:6380/0` — must match `start_redis.ps1` |
| `FRONTEND_ORIGIN` | **Yes** | CORS — must match browser URL (`http://localhost:3000`) |
| `API_PORT` | No | Default `8000` |
| `DATABASE_NULL_POOL` | Dev | `true` in example; see `.env.example` for pooler notes |
| `GOOGLE_*` | Optional | Google sign-in |
| `SMTP_*` | Optional | Forgot-password emails |
| `OLLAMA_*` | Optional | AI text on audit pages |
| `CRAWL_*` | No | Crawl limits, storage dir, screenshots, behavioral probes |
| `AUDIT_RATE_LIMIT_*` | No | Max audits per user per minute |
| `AUDIT_USE_CELERY` | Rare | Leave unset/`true` — use **worker** for real audits |

Never commit `.env` to GitHub. When zipping, copy it in a **separate** encrypted channel if possible.

**Crawl storage:** `CRAWL_STORAGE_DIR=storage` (under `backend/`) holds HTML and screenshots. Copying this folder to another PC restores **local** crawl files but DB rows must still match (same audit IDs).

---

## Platform admin user (local dev)

Admin UI: http://localhost:3000/admin (role `admin` only).

Default dev credentials are in [`project_run_command.txt`](project_run_command.txt). To create/reset the admin user in the database:

```powershell
cd C:\Users\pintu\Desktop\AI-website-analyzer\backend
$env:PYTHONPATH = "src"
..\.venv\Scripts\python scripts\ensure_admin_schema.py
```

This ensures the `role` column, admin log table, and upserts `admin@signalcart.app`.

---

## Verify installs (new PC)

```powershell
python --version    # 3.12+
node --version      # v20+
npm --version
cd backend
..\.venv\Scripts\python -c "import fastapi, celery, playwright; print('ok')"
cd ..\frontend
npm ls next
```

---

## End-to-end request flow (which process handles what)

```
Browser (3000)
  → Next.js pages / client fetch
  → FastAPI (8000): auth, create website, start audit
  → Redis queue: audit job message
  → Celery worker: crawl → engines → optional Ollama
  → Supabase: save pages, findings, scores
  → Browser polls/refreshes audit pages (still via 8000 API)
```

If the worker is **off**, you can still log in and click “scan”, but the job will not finish.

---

## Git workflow (team)

```powershell
cd C:\Users\pintu\Desktop\AI-website-analyzer
git pull origin master    # get Khushi / team updates
# … work …
git add .
git commit -m "your message"
git push origin master
```

Branch in use: **`master`**.

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---------|----------------|-----|
| Audit stuck on “running” / low progress | Worker not running | Start `run_worker.py` + Redis |
| `Connection refused` Redis/Celery | Redis not on 6380 | `.\start_redis.ps1` |
| API 503 database busy | Too many DB connections | Use pooler URL; restart API |
| Login works, audit fails | Missing Playwright | `playwright install chromium` |
| `redirect_uri_mismatch` (Google) | Console URI wrong | Add API callback — auth doc |
| Forgot email never arrives | SMTP | Set `SMTP_*`, test `send_test_email.py` |
| UI unstyled | Wrong dev mode | `npm run dev` (uses webpack in `package.json`) |
| Port 3000 in use | Old Next dev | Kill PID or use existing server |
| Empty recommendations | Ollama off/fail | `OLLAMA_ENABLED`, pull model, restart worker |
| CORS error in browser | Wrong origin | `FRONTEND_ORIGIN=http://localhost:3000` |

Backend tests (auth):

```powershell
cd backend
$env:PYTHONPATH = "src"
..\.venv\Scripts\python -m unittest tests.test_auth_edge_cases tests.test_google_oauth -v
```

More: [`docs/AUTH_RUNBOOK.md`](docs/AUTH_RUNBOOK.md).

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