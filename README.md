# Shopify Store Analyzer

Full-stack Shopify conversion audit SaaS: crawl a store (home / product / cart), score **21 equal-weight checklist points** across urgency, trust, product page, and site & cart, then review ✅/❌ findings.

Stack: Next.js frontend + FastAPI backend + Supabase Postgres + Celery/Redis crawl workers.

**Architecture:** [`docs/SHOPIFY_STORE_ANALYZER.md`](docs/SHOPIFY_STORE_ANALYZER.md)  
**Final verify:** `backend/scripts/day14_final_verify.py`

## Prerequisites

- Python 3.12+ (project uses a local `.venv`)
- Node.js 20+
- Redis 5 (Windows: tporadowski build in `tools/redis`)
- Playwright Chromium (for homepage screenshots)

## Backend

```powershell
cd backend
..\.venv\Scripts\pip install -r requirements.txt
..\.venv\Scripts\playwright install chromium
copy .env.example .env   # then set DATABASE_URL / JWT_SECRET
..\.venv\Scripts\alembic upgrade head
```

### Run (3 processes)

```powershell
# 1) Redis on port 6380
cd backend
.\start_redis.ps1

# 2) API
..\.venv\Scripts\python run.py

# 3) Celery worker (solo pool for Windows)
..\.venv\Scripts\python run_worker.py
```

`REDIS_URL` should be `redis://localhost:6380/0` (see `tools/redis/README.md`).

## Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:3000 — API defaults to http://localhost:8000 (`frontend/.env.local`).

## Crawl features (Day 18–20)

- Pages API: `GET /audits/{id}/pages`, `GET /audits/{id}/pages/{page_id}`
- Retry / cancel: `POST /audits/{id}/retry`, `POST /audits/{id}/cancel`
- Error taxonomy: `ssrf_blocked`, `dns_failed`, `timeout`, `tls_error`, `http_4xx`/`http_5xx`, `too_many_redirects`
- `CRAWL_CONCURRENCY`, `AUDIT_RATE_LIMIT_*`

## Shopify checklist engines

Engines run after crawl (Celery worker). **21 equal-weight points** → group scores + overall `(present / 21) × 100` (`0.5.0-shopify-checklist`).

| Group | Weight | Points (examples) |
|-------|--------|-------------------|
| Urgency | ~24% | countdown, limited offer, low stock, qty discount, sticky ATC |
| Trust | ~29% | review videos, payment logos, reviews, rating, marquee, trust benefits |
| Product page (PDP) | ~29% | PDP basics, FAQ, benefits, color/size, comparison, how-to-use |
| Site & cart | ~19% | cart layout, footer FAQ, related products, wishlist |

Crawl prioritizes `home` / `product` / `cart` (`audit_pages.page_type`).

- Findings: `GET /audits/{id}/findings?category=urgency`
- Category report + checklist: `GET /audits/{id}/categories/{category}`
- Recommendations (explain-only): `GET /audits/{id}/recommendations`
- Verify scripts: `backend/scripts/day1_shopify_checklist_check.py` … `day8_api_contract_check.py`

## AI recommendations (Phase 7)

Optional Ollama layer explains missing checklist points. **Official scores stay deterministic**; if Ollama is off or fails, the API returns rule-based tips.

```
OLLAMA_ENABLED=false
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen3.5:9b
OLLAMA_TIMEOUT_SECONDS=60
```

Default model is the official `qwen3.5:9b` tag (do not overwrite it with specialty GGUF exports). Enable only after `ollama pull qwen3.5:9b`. Health: `GET /health` includes an `ollama` probe.

## Demo checklist

| Case | Expect |
|------|--------|
| Public Shopify store URL | pages ≥ 1 (prefer product + cart), completed, 4 group scores |
| `http://localhost` | reject |
| Slow / timeout host | failed + actionable error; retry works |
| Site with many links | respects `CRAWL_MAX_PAGES`; cart/product prioritized |
