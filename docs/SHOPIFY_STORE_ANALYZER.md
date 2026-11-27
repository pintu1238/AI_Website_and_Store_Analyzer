# Shopify Store Analyzer (SignalCart) — Architecture

> **Doc index:** [`README.md`](README.md) in this folder lists all English documentation.

**Product:** AI Website Analyzer / SignalCart — Shopify conversion checklist audits on public store URLs.  
**Scoring formula:** `0.6.0-shopify-9groups` (`modules.engines.scoring.FORMULA_VERSION`)  
**Checklist:** **23 equal-weight points** rolled into **9 overview groups** (not the legacy 4-group model).

**Primary branch:** `master` on GitHub (`AI-Website-Analyzer`).  
**Run locally:** see [`project_run_command.txt`](../project_run_command.txt) at repo root.

---

## Repository layout

```
AI-website-analyzer/
├── backend/                 # FastAPI API + Celery worker + Alembic
│   ├── run.py               # API (http://localhost:8000)
│   ├── run_worker.py        # Celery worker (audits)
│   ├── start_redis.ps1      # Redis on port 6380 (Windows)
│   ├── migrations/          # Postgres schema (Supabase)
│   ├── scripts/             # Regression / day-* verification scripts
│   └── src/
│       ├── main.py          # App factory, routers
│       ├── config/          # Settings (.env)
│       ├── constants/       # Checklist, crawl, report, findings
│       ├── modules/         # Domain modules (see below)
│       ├── tasks/           # Celery audit job orchestration
│       └── workers/         # Celery app
├── frontend/                # Next.js App Router (http://localhost:3000)
│   └── src/
│       ├── app/               # Routes: (marketing), (app), (admin), auth
│       ├── api/               # Typed fetch clients → backend
│       ├── components/        # UI by area (audit, dashboard, scanner, marketing)
│       └── constants/         # shopifyChecklist.ts mirror of backend checklist
├── docs/                    # This file, AUTH_RUNBOOK, guides, plans
├── tools/redis/             # Bundled Redis for Windows dev
├── ai-training/             # Optional dataset / training utilities (out of audit path)
└── project_run_command.txt  # Dev cheat sheet (Redis, API, worker, frontend, admin, auth)
```

---

## Runtime (three processes)

| Process | Command | Role |
|---------|---------|------|
| Redis | `backend/start_redis.ps1` | Celery broker; default `redis://localhost:6380/0` |
| API | `backend/run.py` | FastAPI, JWT sessions, enqueue audits |
| Worker | `backend/run_worker.py` | Crawl → engines → optional Ollama recommendations |
| Frontend | `frontend/npm run dev` | UI (`--webpack` per project notes if styles look wrong) |

Worker pipeline (see `tasks/audit_jobs.py`):

1. **Crawl** — `modules.crawl.service.start_crawl` (fetch, sitemap hints, page typing, screenshots).
2. **Analyze** — `modules.engines.runner.run_engines` (detectors + behavioral probes).
3. **Recommend** (optional) — `modules.ai.service.generate_recommendations_for_audit` if Ollama enabled.
4. **Finalize** — status `completed` / `failed` / warnings in `error_message`.

---

## End-to-end audit pipeline

```
User URL (website)
  → POST /websites or start audit on existing website
  → Celery job: crawl audit_pages (home / product / cart prioritized)
  → Layer 1: HTML detectors per checklist code (ACTIVE_DETECTORS)
  → Layer 2: Playwright behavioral probes (OR-merge into present set)
  → 9 × ShopifyGroupEngine → category_scores + findings
  → Weighted overall score + store assessment (Shopify confidence)
  → Persist audit + optional AI recommendations
  → UI: /audits/{id} overview (9 groups) + per-category checklist reports
```

### Page types

Crawl classifies and prioritizes **`home`**, **`product`**, **`cart`** (`modules/crawl/page_types.py`, `constants/crawl.py`).  
Many detectors only inspect fetched HTML for relevant page types.

### Detection layers

| Layer | Module | Notes |
|-------|--------|--------|
| 1 — Static HTML | `modules/engines/detectors/` (`urgency`, `trust`, `pdp`, `site_cart`) | Registered in `ACTIVE_DETECTORS` |
| 2 — Behavior | `modules/engines/behavioral.py` | Playwright after hydrate/scroll; codes like `sticky_atc`, `product_faq`, `express_pay` |
| Merge | `shopify_conversion.detect_present_codes` | Union of layer 1 + `_behavioral_present` on audit |

Points without a real detector still use a **stub** (always missing) until implemented in `DETECTORS`.

### Store assessment

`modules/engines/shopify_detect.py` — Shopify confidence + crawl coverage notes; may append **`completed_with_warnings:`** on `error_message` (see Warnings).

---

## Scoring model

### Points and groups

Source of truth:

- Backend: `backend/src/constants/shopify_checklist.py`
- Frontend: `frontend/src/constants/shopifyChecklist.ts`
- Labels / legacy aliases: `frontend/src/constants/checklistDisplay.ts`
- Category metadata + banner images: `frontend/src/constants/report.ts`, `backend/src/constants/report.py`

**Overall checklist score (point-count basis):**

`(present_checklist_points / 23) × 100` — equal marks per point (`compute_checklist_score`).

**Per-group score:**

`(present_in_group / group_size) × 100` (`compute_group_scores` / `score_group`).

**Overall audit score (stored on audit):**

Weighted mean of the **9 group scores** using weights proportional to group size (`CATEGORY_WEIGHTS` in `scoring.py`), then `compute_overall_score`.

| Group key | Label | Points in group | Weight (of 23) |
|-----------|-------|-----------------|----------------|
| `sale_urgency` | Sale Urgency | 2 | 2/23 |
| `stock_pressure` | Stock Pressure | 2 | 2/23 |
| `buy_bar` | Buy Bar | 1 | 1/23 |
| `social_proof` | Social Proof | 4 | 4/23 |
| `brand_trust` | Brand Trust | 3 | 3/23 |
| `product_clarity` | Product Clarity | 3 | 3/23 |
| `product_education` | Product Education | 3 | 3/23 |
| `discovery` | Discovery | 2 | 2/23 |
| `checkout_ease` | Checkout Ease | 3 | 3/23 |

### Legacy 4-group keys

Older audits or APIs may still expose **`urgency`**, **`trust`**, **`pdp`**, **`cart`**. The UI and dashboard also read these when reconciling `category_scores` (see `DashboardView` legacy key list). New audits use the **9 keys** above.

### Findings

- Missing checklist item: finding code **`missing_<checklist_code>`** (e.g. `missing_sticky_atc`).
- Severity and copy come from the checklist point definition + detector evidence.

---

## Backend modules

| Area | Path | Responsibility |
|------|------|----------------|
| Checklist constants | `constants/shopify_checklist.py` | 23 points, groups, marks |
| Scoring | `modules/engines/scoring.py` | Weights, formula version, overall roll-up |
| Engines | `modules/engines/shopify_conversion.py` | One engine per group; detectors + findings |
| Runner | `modules/engines/runner.py` | Behavioral probes → engines → DB findings |
| Crawl | `modules/crawl/` (`service`, `fetch`, `sitemap`, `links`, `screenshots`, `playwright_fetch`) | Multi-page crawl, errors, progress |
| Audits API | `modules/audits/` (`router`, `service`, `models`, `checklist.py`) | CRUD, category reports, pages |
| Auth | `modules/auth/` | Email/password, Google OAuth, sessions, reset |
| Websites | `modules/websites/` | Saved stores, start audit |
| Admin | `modules/admin/` | Ops console APIs |
| View store | `modules/view_store/` | Example HTML storefronts for demos |
| AI (optional) | `modules/ai/` | Ollama recommendations (scores unchanged) |
| Health | `modules/health/` | `/health` (+ Ollama probe when configured) |

Legacy **SEO / Performance / Accessibility / Security / Mobile / Content** engines are **removed**; marketing “tools” pages are **frontend-only** education, not scored audit engines.

---

## HTTP API (audits)

Base URL: `http://localhost:8000` (see `main.py` and OpenAPI `/docs`).

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/audits` | List audits (auth) |
| `GET` | `/audits/{id}` | Overall + **9** `category_scores`, status, formula_version |
| `GET` | `/audits/{id}/categories/{category}` | Group score, `checklist[]`, findings for one of the 9 keys |
| `GET` | `/audits/{id}/findings` | Filter by `category` |
| `GET` | `/audits/{id}/pages` | Crawled pages |
| `GET` | `/audits/{id}/pages/{page_id}` | Page detail |
| `GET` | `/audits/{id}/home-screenshot` | Homepage capture |
| `GET` | `/audits/{id}/recommendations` | Rule-based and/or Ollama tips |
| `POST` | `/audits/{id}/retry` | Re-run failed audit |
| `POST` | `/audits/{id}/cancel` | Cancel in-flight job |

Websites: `POST /websites`, `POST /websites/{id}/audits`, etc.  
Auth: `/auth/register`, `/auth/login`, `/auth/google/*`, `/auth/forgot-password`, … — details in [`AUTH_RUNBOOK.md`](AUTH_RUNBOOK.md).

---

## Frontend structure

### App surfaces

| Route group | Examples | Auth |
|-------------|----------|------|
| `(marketing)/` | `/`, `/tools`, `/tools/search-visibility`, `/compare`, `/about`, `/contact` | Public |
| `(app)/` | `/dashboard`, `/scanner`, `/websites`, `/history`, `/profile`, `/audits/[id]`, `/view-store/[code]` | Protected |
| `(admin)/admin/` | `/admin`, users, audits, logs, system, view-store | Admin role |
| Auth pages | `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/auth/callback` | Public |

### Audit UI (primary product)

| Screen | File(s) | Shows |
|--------|---------|--------|
| Overview | `app/(app)/audits/[id]/AuditOverviewClient.tsx` | 9 group cards, banners, score bands |
| Category report | `.../categories/[category]/CategoryReportClient.tsx` | Checklist panel, gradient score meter, findings |
| Progress | `.../progress/AuditProgressClient.tsx` | Live crawl/analyze stages |
| Checklist UI | `components/audit/ChecklistPanel.tsx` | List/cards toggle (`usePersistedItemViewMode`) |
| Scanner (demo) | `app/(app)/scanner/`, `components/scanner/*` | Marketing-style preview of groups/charts |

Score band colors (rings/meters): `frontend/src/lib/scoreBandTheme.ts` (aligned with Khushi’s gradient meter work on `master`).

### Marketing tools vs audit engines

Routes under `/tools/*` explain SEO, speed, accessibility, UX, etc. They **do not** replace the Shopify checklist worker; the **only** automated store score path is crawl + checklist engines above.

---

## Auth & admin (summary)

- **Google OAuth** + email/password; frontend `ContinueWithGoogleButton`, callback `/auth/callback`.
- Env: `GOOGLE_*`, `SMTP_*`, `FRONTEND_ORIGIN` in `backend/.env` — setup: [`GOOGLE_OAUTH_FIND_ACCOUNT.md`](GOOGLE_OAUTH_FIND_ACCOUNT.md), [`AUTH_RUNBOOK.md`](AUTH_RUNBOOK.md).
- **Admin UI:** `http://localhost:3000/admin` (credentials in `project_run_command.txt` for local dev only).

---

## Optional AI recommendations

Official scores stay **deterministic**. When `OLLAMA_ENABLED=true` and Ollama is reachable, the worker adds narrative recommendations after engines finish.

```env
OLLAMA_ENABLED=false
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen3.5:9b
OLLAMA_TIMEOUT_SECONDS=60
```

Restart API + worker after changing `.env`.

---

## Warnings & edge cases

| Code / prefix | Meaning |
|---------------|---------|
| `low_shopify_confidence` | URL/HTML may not be Shopify; checklist still runs (`shopify_detect`) |
| `no_product_page` | No product URL crawled; PDP-related points often missing |
| `completed_with_warnings:` | Audit completed but crawl/assessment issues (e.g. 429 on product pages, partial fetch) |

Verify behaviors: `backend/scripts/day12_edge_cases_check.py`.

---

## Crawl & operations (selected)

- SSRF / URL validation: `utils/url_validation`, `day9_url_ssrf_check.py`
- Rate limits: `AUDIT_RATE_LIMIT_*`, `CRAWL_CONCURRENCY`, `CRAWL_MAX_PAGES` in settings
- Error taxonomy: `ssrf_blocked`, `dns_failed`, `timeout`, `tls_error`, `http_4xx`/`http_5xx`, etc.
- Sitemap-assisted discovery: `modules/crawl/sitemap.py` (feeds link discovery when crawl runs)

Regression: `backend/scripts/day18_20_verify.py`, `day11_crawl_check.py`, `day12_13_crawl_check.py`.

---

## Verification scripts

**Full regression (Days 1–12 core):**

```powershell
cd backend
..\.venv\Scripts\python scripts\day14_final_verify.py
```

Includes: `day1_shopify_checklist_check.py`, `day2_shopify_engines_check.py`, `day3_shopify_crawl_check.py`, `day4_5_detectors_check.py`, `day6_7_detectors_check.py`, `day8_api_contract_check.py`, `day12_edge_cases_check.py`.

Additional: `behavioral_probes_check.py`, `day15_real_stores_qa.py`, `day16_17_check.py`, … `day28_30_check.py` (extended QA).

`day8_api_contract_check.py` asserts `FORMULA_VERSION.startswith("0.6.0-shopify-9groups")`.

---

## Related documentation

| Doc | Topic |
|-----|--------|
| [`../README.md`](../README.md) | Quick start, prerequisites |
| [`../project_run_command.txt`](../project_run_command.txt) | Local ports, admin login, Ollama, Google OAuth |
| [`AUTH_RUNBOOK.md`](AUTH_RUNBOOK.md) | Auth smoke tests |
| [`AUDIT_SYSTEM_WORKING_GUIDE.html`](AUDIT_SYSTEM_WORKING_GUIDE.html) | Broader audit system guide (HTML) |
| [`EXAMPLE_TEMPLATE_UNIQUENESS.md`](EXAMPLE_TEMPLATE_UNIQUENESS.md) | Example template mocks + design rules |

---

## Policy (unchanged)

- **No paid AI scoring** — Ollama is explain-only; checklist math is fixed.
- **Missing = not present** — no apparel-only N/A exemptions in current policy.
- **Out of scope (future):** live multi-store benchmark harness, non-Shopify vertical checklists.