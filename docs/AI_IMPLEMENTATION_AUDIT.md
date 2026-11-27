# AI integration audit (current codebase)

**Last updated:** 2026-11-26  
**Branch:** `master`  
**Scoring source of truth:** [`SHOPIFY_STORE_ANALYZER.md`](SHOPIFY_STORE_ANALYZER.md) — **not** this file for checklist math.

---

## 1. Executive summary

The SaaS is **crawl → deterministic Shopify checklist engines → weighted scores → optional Ollama explanations**.

| Area | Status |
|------|--------|
| Crawl + Celery + Redis + Playwright | **Live** |
| Checklist engines (9 groups, 23 points, `0.6.0-shopify-9groups`) | **Live** |
| HTML detectors + behavioral Playwright probes | **Live** |
| Auth (email, Google OAuth, password reset) | **Live** |
| Admin console (`/admin`, `/admin/*` API) | **Live** |
| View-store HTML demos | **Live** |
| Ollama recommendations (`modules/ai/`) | **Live** when `OLLAMA_ENABLED=true` |
| LoRA specialty model in Ollama | **Experimental** — see `ai-training/` |
| Marketing `/tools/*` pages | **Frontend only** — not scoring engines |
| Legacy SEO/Perf/A11y engines | **Removed** |

**Hard rule:** LLMs must not set `overall_score`, `category_scores`, or finding severity. Engines own official numbers.

---

## 2. Repository layout (high level)

```
AI-website-analyzer/
├── backend/                 # FastAPI + Celery + Alembic
│   ├── src/modules/
│   │   ├── auth/            # JWT, Google OAuth, SMTP reset
│   │   ├── audits/          # Models, router, category reports
│   │   ├── crawl/           # Fetch, sitemap, screenshots, playwright_fetch
│   │   ├── engines/         # shopify_conversion, detectors, behavioral, scoring, runner
│   │   ├── ai/              # Ollama client, prompts, fallbacks, recommendations
│   │   ├── admin/           # Operator APIs
│   │   ├── websites/
│   │   └── view_store/
│   ├── scripts/             # day*_check.py regression suite
│   └── tests/               # unittest (auth, Google OAuth)
├── frontend/                # Next.js — (marketing), (app), (admin)
├── ai-training/             # Isolated WSL LoRA workspace (optional)
├── docs/
└── tools/redis/
```

---

## 3. Worker pipeline (where AI hooks)

`tasks/audit_jobs.py`:

1. `start_crawl` — pages + evidence on disk  
2. `run_engines` — findings + `category_scores` + `formula_version`  
3. `generate_recommendations_for_audit` — **optional**, fail-soft  
4. Finalize — `completed` / `failed` / `completed_with_warnings`

**Evidence available to prompts:** page HTML excerpts, headers, screenshots, `audit_findings`, scores, checklist labels.

---

## 4. Backend AI module

| Path | Role |
|------|------|
| `modules/ai/service.py` | Orchestrates recommendation generation |
| `modules/ai/ollama_client.py` | HTTP to local Ollama |
| `modules/ai/prompts.py` | Grounded prompts (checklist context) |
| `modules/ai/fallback.py` | Rule-based tips when Ollama off/fails |
| `modules/ai/validator.py` | Guards against score tampering in model output |

Config: `OLLAMA_*` in `backend/.env` (see root `README.md`).

Health: `GET /health` can surface Ollama reachability when configured.

---

## 5. Frontend AI surfaces

| Surface | Behavior |
|---------|----------|
| Audit overview | Strengths/weaknesses from engines; recommendations section when API returns data |
| Category report | Checklist + findings; optional recommendation rows |
| Marketing tools | No LLM scoring — static/educational content |

---

## 6. Database (AI-relevant)

Recommendations may be persisted on the audit record or served per request depending on version — check `modules/audits/models.py` and `modules/ai/service.py` for the current shape.

Core tables unchanged: `audits`, `audit_findings`, `audit_pages`, `audit_jobs`.

---

## 7. Tests & verification

- **Auth:** `backend/tests/test_auth_edge_cases.py`, `test_google_oauth.py`
- **Engines/API:** `backend/scripts/day14_final_verify.py` (aggregates day1–day8 + day12)
- **Behavioral:** `backend/scripts/behavioral_probes_check.py`
- **Frontend Google helper:** `frontend/scripts/google-continue.test.mjs`

No full pytest coverage of all engines; day scripts are the regression harness.

---

## 8. Fine-tuning workspace (`ai-training/`)

Isolated from SaaS `.venv`. Produces LoRA adapters / GGUF exports. **Does not** replace production scoring.

See [`../ai-training/README.md`](../ai-training/README.md) and [`AI_IMPLEMENTATION_PLAN.md`](AI_IMPLEMENTATION_PLAN.md).

---

## 9. Gaps / future work

- RAG over crawl HTML at scale (not implemented)
- Dedicated `audit_recommendations` table versioning / history (verify current schema)
- Public exposure of Ollama (must stay localhost/private)
- Multi-worker OAuth `state` store (in-memory today — see auth runbook)

---

## Historical note

Earlier revisions of this audit (2026-11-17) described 4-group scoring and missing `modules/ai/`. That predates the **9-group pivot** and the Ollama service integration on `master`.