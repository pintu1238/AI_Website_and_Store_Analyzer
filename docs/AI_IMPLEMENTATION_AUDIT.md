# AI Implementation Audit

**Phase:** 1 — Repository inspection only  
**Date:** 2026-11-17 (revised after Days 21–30 engines shipped)  
**Scope:** Inspect existing SaaS codebase; identify AI integration points.  
**Constraints honored:** No package installs, no training, no destructive code/schema changes in this phase.

---

## 1. Executive summary

The repository is a working **crawl → deterministic engines → weighted scores** SaaS. Official scores and findings already come from rule-based engines. **LLM / Ollama / fine-tuning / RAG are not implemented yet.**

| Area | Status |
|------|--------|
| Frontend (Next.js 16 + React 19 + Tailwind 4) | Present — auth, scanner, websites, audit overview, pages, category reports, history |
| Backend (FastAPI + SQLAlchemy + Alembic) | Present — modular `modules/*` |
| Auth | Custom JWT + Argon2 + refresh sessions (**not Clerk**) |
| Crawl + Celery/Redis + Playwright screenshots | Present and wired |
| Deterministic scoring engines | **Present** — Shopify conversion checklist (urgency / trust / pdp / cart); legacy SEO/Perf engines removed (see `docs/SHOPIFY_STORE_ANALYZER.md`) |
| Findings + category reports API/UI | Present |
| Ollama / LLM explanation layer | **Missing** |
| `audit_recommendations` table | **Missing** |
| RAG / knowledge base | **Missing** |
| Fine-tuning / `ai-training/` | **Missing** |
| Formal pytest suite | **Missing** (manual `backend/scripts/day*_*.py` only) |
| Lighthouse / PageSpeed / axe-core / Scrapy | **Not in repo** |
| Stripe / Sentry / ReportLab PDF | **Not in repo** |
| shadcn/ui / Recharts | **Not installed** (custom UI components) |

**Verdict:** AI should be added as a **new modular subsystem** after engines, never replacing crawl or scoring. Day 31–35 (Ollama recommendations) maps to Phase 7A/7B of the master plan; fine-tuning lives in isolated `ai-training/` (Phases 2–6).

---

## 2. Repository structure

```
AI-website-analyzer/
├── .venv/                 # Windows app venv — Python 3.14.6 (DO NOT use for training)
├── backend/               # FastAPI + Celery + Alembic
│   ├── src/
│   │   ├── config/        # settings.py
│   │   ├── constants/     # audit, crawl, errors, findings, report, engine_docs, progress
│   │   ├── db/            # session, base
│   │   ├── middlewares/   # CORS, login rate limit
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── websites/
│   │   │   ├── audits/    # models, schemas, router, service
│   │   │   ├── crawl/     # fetch, links, sitemap, storage, screenshots, service
│   │   │   ├── engines/   # seo, content, security, performance, accessibility, mobile, scoring, runner
│   │   │   └── health/
│   │   ├── tasks/         # audit_jobs.py (Celery)
│   │   ├── workers/       # celery_app.py
│   │   └── utils/         # url_validation (SSRF), audit_rate_limit, security
│   ├── migrations/versions/
│   ├── scripts/           # day*_check.py manual verifiers
│   ├── requirements.txt
│   ├── run.py / run_worker.py
│   └── .env / .env.example
├── frontend/              # Next.js App Router
├── tools/redis/           # Local Redis 5 (port 6380)
├── docs/                  # This audit + plan
└── README.md
```

**Not present:** `ai-training/`, `backend/src/modules/ai/`, `src/prompts/` (AI), vector/RAG modules.

---

## 3. Frontend (relevant)

| Path | Role |
|------|------|
| `frontend/src/app/(app)/scanner/` | Start scan UX |
| `frontend/src/app/(app)/websites/` | Website CRUD |
| `frontend/src/app/(app)/audits/[id]/` | Overview (scores, strengths/weaknesses, findings preview) |
| `frontend/src/app/(app)/audits/[id]/progress/` | Live progress stages |
| `frontend/src/app/(app)/audits/[id]/pages/` | Crawled pages list |
| `frontend/src/app/(app)/audits/[id]/categories/[category]/` | Category report UI |
| `frontend/src/app/(app)/history/` | Audit history + overall score badge |
| `frontend/src/api/audits.ts` | API client |
| `frontend/src/constants/report.ts` | Category keys |

**AI UI gap:** No recommendations panel; overview strengths/weaknesses are template strings from engines, not LLM.

---

## 4. Backend APIs (existing)

### Auth (`/auth`)
- `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`

### Websites (`/websites`)
- `POST /websites`, `GET /websites`, `GET|PATCH|DELETE /websites/{id}`
- `POST /websites/{id}/audits` — enqueue crawl+engines job

### Audits
- `GET /audits`, `GET /audits/{id}`
- `GET /audits/{id}/pages`, `GET /audits/{id}/pages/{page_id}`
- `GET /audits/{id}/findings?category=`
- `GET /audits/{id}/categories/{category}`
- `POST /audits/{id}/retry`, `POST /audits/{id}/cancel`

### Health
- `GET /health` — app + DB (no Ollama status yet)

---

## 5. Database models & migrations

### Tables (SQLAlchemy)
- `users`, `user_sessions`
- `websites` (+ `archived_at`)
- `audits` — status, progress, `overall_score`, `formula_version`, `category_scores` JSONB, `summary`, `strengths`, `weaknesses`
- `audit_jobs` — Celery task id, attempts, last_error
- `audit_pages` — crawl evidence, `html_storage_key`, `screenshot_path`, `response_headers` JSONB
- `audit_findings` — category, code, severity, title, detail, evidence JSONB, score_impact

### Migrations (Alembic)
1. `366cc014dfd1` users  
2. `fb5398b2d06a` user_sessions  
3. `7ba037eecee0` websites + audits  
4. `5d7f35dc2061` website archived_at  
5. `cb82dad0eeed` audit_pages  
6. `a1b2c3d4e5f6` screenshot_path  
7. `b2c3d4e5f607` findings + category_scores  
8. `c3d4e5f60708` response_headers + summary/strengths/weaknesses  

**Missing for AI:** `audit_recommendations` (or equivalent).

---

## 6. Website scanning workflow (current)

```
POST /websites/{id}/audits
  → Audit + AuditJob (queued)
  → Celery audits.run_audit_job
       1) start_crawl (httpx SSRF-safe fetch, BFS, sitemap, HTML storage, Playwright screenshot)
       2) progress → analyzing (~90)
       3) run_engines → findings + category_scores + weighted overall (formula 0.4.0-weighted)
       4) progress → 100 completed
```

**Evidence available to AI later:** pages HTML (disk + excerpt), headers, status codes, screenshots, `audit_findings` rows, category scores, formula version.

**Not measured today:** LCP/INP/CLS (true CWV), full axe tree, PageSpeed API, Scrapy spider graphs.

---

## 7. Deterministic engines (already implemented)

| Engine | File | Category key |
|--------|------|--------------|
| SEO | `modules/engines/seo.py` | `seo` |
| Content / page health | `modules/engines/content.py` | `content` |
| Security headers | `modules/engines/security.py` | `security` |
| Performance (HTML signals) | `modules/engines/performance.py` | `performance` |
| Accessibility (static HTML) | `modules/engines/accessibility.py` | `accessibility` |
| Mobile (viewport etc.) | `modules/engines/mobile.py` | `mobile` |
| Rollup | `modules/engines/scoring.py` | weighted overall |
| Runner | `modules/engines/runner.py` | registry |

**Hard rule for AI work:** These remain the **official** score source. LLM must not overwrite `overall_score` / `category_scores` / finding severities.

---

## 8. Celery / Redis

- Broker: `REDIS_URL` default `redis://localhost:6380/0`
- App: `backend/src/workers/celery_app.py`
- Task: `audits.run_audit_job` in `tasks/audit_jobs.py`
- Windows: `run_worker.py` uses `--pool=solo`
- Local Redis binary under `tools/redis/`

**AI integration point:** After `run_engines`, before finalize — optional `recommending` stage (fail-soft).

---

## 9. Auth & authorization

- JWT access + refresh token sessions (`user_sessions`)
- Ownership checks on websites/audits by `user_id`
- Login rate limit middleware
- SSRF guards on website create / audit start / redirect hops

**AI APIs must reuse the same ownership model** — no cross-user audit access.

---

## 10. Ollama / AI / env

| Item | Status |
|------|--------|
| Ollama in codebase | None |
| `OLLAMA_*` settings | None in `settings.py` / `.env.example` |
| AI prompts module | None |
| User machine (per prompt) | Ollama on Windows `:11434`, Qwen 3.5 9B downloaded — for inference experiments |

---

## 11. Environment variables (backend today)

From `.env.example`: `DATABASE_URL`, JWT_*, `REDIS_URL`, crawl/*, screenshot/*, audit rate limit.  
**No** Ollama, Stripe, Clerk, or external AI keys (correct for local-only AI plan).

App venv: **Python 3.14.6** — incompatible with typical Unsloth/PyTorch training stacks → training must use **separate Python 3.11** env (WSL).

---

## 12. Testing infrastructure

- No `tests/` or pytest config found
- Manual scripts: `backend/scripts/day8_e2e.py` … `day28_30_check.py`
- Frontend: `eslint` only

AI work should add mocked unit tests without requiring GPU for CI.

---

## 13. Missing AI functionality (vs master prompt)

1. Ollama client + health + timeouts  
2. Grounded prompt builders + versioned system prompts  
3. Strict AI JSON schema (Pydantic) + parse/retry/fallback  
4. `audit_recommendations` persistence + API + overview UI  
5. Worker stage for recommendations (template fallback if Ollama down)  
6. Isolated `ai-training/` (Unsloth LoRA, dataset, eval, export)  
7. Optional RAG / pgvector (only if Supabase supports cleanly)  
8. Competitor compare AI endpoint (later; needs two verified audits)  
9. Model registry / specialty model name (never overwrite `qwen3.5:9b`)

---

## 14. Integration points (recommended)

| Step | Hook |
|------|------|
| After engines | `tasks/audit_jobs.py` — call AI recommendations service |
| Settings | `config/settings.py` + `.env.example` — `OLLAMA_*` only additive |
| New module | `backend/src/modules/ai/` — client, prompts, schemas, service |
| DB | New Alembic revision for `audit_recommendations` |
| API | `GET /audits/{id}/recommendations` (+ optional explain endpoints) |
| UI | Overview recommendations section; keep category scores as engine data |
| Training | Top-level `ai-training/` — zero coupling to `.venv` |

---

## 15. Risks

| Risk | Mitigation |
|------|------------|
| LLM invents scores/CWV | Prompt rules + validate JSON; never write to score columns |
| Prompt injection via crawled HTML | Treat HTML as untrusted; pass only structured findings to LLM |
| Ollama timeout blocks worker | Short timeout, retries, template fallback; never fail audit |
| Training pollutes app venv | Separate WSL Python 3.11 + `ai-training/` |
| RTX 4060 8GB OOM on 2B LoRA | Conservative settings; fallback 0.8B; no 4B/9B LoRA |
| Adapter≠9B | Fine-tune 2B → serve 2B(+adapter); do not attach to 9B |
| Stale docs previously claimed “no scoring” | This audit supersedes earlier Phase 1 draft |
| Destructive migrations | Additive tables/columns only; no drops of crawl/score data |

---

## 16. Files that need modification (later phases — not Phase 1)

**Likely touch (additive):**
- `backend/src/config/settings.py`, `backend/.env.example`
- `backend/src/tasks/audit_jobs.py` (post-engines hook)
- `backend/src/constants/progress.py` / crawl stage constants (optional `recommending`)
- `backend/src/modules/audits/schemas.py`, `service.py`, `router.py` (recommendations list)
- `frontend/.../AuditOverviewClient.tsx`, `frontend/src/api/audits.ts`
- `README.md` (Ollama section)
- New Alembic migration

**Create new:**
- `backend/src/modules/ai/**`
- `docs/AI_*.md` (architecture, training, dataset, eval, Ollama, deployment)
- `ai-training/**` (Phases 2+)

---

## 17. Files / areas that should remain untouched

- Crawl SSRF / fetch / storage core behavior (unless adding safe evidence fields)
- Engine scoring formulas as source of truth (extend carefully; don’t replace with LLM)
- Auth JWT model (do not swap to Clerk in this AI workstream)
- Existing Redis/Celery Windows solo worker pattern
- User’s Ollama install and `qwen3.5:9b` model
- Root `.venv` package set for training deps
- Do not delete migrations or production audit data

---

## 18. Stack mismatch notes (prompt vs repo)

| Prompt mentions | Repo reality |
|-----------------|--------------|
| Clerk | Custom JWT auth |
| Stripe / Sentry / ReportLab | Not present |
| Scrapy / Lighthouse / PSI / axe | Not present; engines use HTML/headers/Playwright screenshot |
| shadcn / Recharts | Custom components; charts not required for AI Phase 1–7 |
| `backend/app/` layout | Actual layout is `backend/src/modules/` — **follow existing** |

---

## 19. Hardware limitations (from user prompt — not re-measured in Phase 1)

- GPU: RTX 4060 **8 GB** VRAM; Windows already uses some GPU memory  
- Unsloth Qwen 3.5 BF16 LoRA estimates: 0.8B ~3GB, 2B ~5GB, 4B ~10GB, 9B ~22GB  
- **Attempt 2B only after Phase 2 GPU script**; default fallback **0.8B**  
- No 4B/9B LoRA locally; no QLoRA for Qwen 3.5 per current Unsloth guide  
- Training: WSL Ubuntu + Python 3.11; app stays on Windows Python 3.14  
- Ollama remains on Windows `localhost:11434` (not public)

**Phase 1 does not claim measured free VRAM** — Phase 2 `check_gpu.py` must produce the go/no-go.

---

## 20. Phase 1 conclusion

The SaaS already delivers **verified crawl evidence + deterministic multi-category scores**. The master AI prompt’s highest-value next product work is:

1. **Local Ollama explanations/recommendations** grounded in `audit_findings` (Day 31–35 / Phase 7).  
2. **Isolated fine-tuning pipeline** for a specialty auditor style model (Phases 2–6), served as a **separate** model name.  
3. Keep scoring and AI explanation **strictly separated**.

Await approval before Phase 2 (training environment) or before implementing Day 31 backend Ollama wiring.
