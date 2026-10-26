# Shopify Store Analyzer — Architecture

**Status:** Days 1–14 complete (checklist product pivot)  
**Formula:** `0.5.0-shopify-checklist`  
**Score:** `(present / 21) × 100` — equal weight per Notes PDF point

## Pipeline

```
Store URL
  → Crawl (prefer home / product / cart; tag page_type)
  → Shopify checklist engines (4 groups)
  → Store assessment (Shopify confidence + coverage notes)
  → Persist category_scores, findings, checklist report
  → UI: overall + 4 groups + ✅/❌ checklist
```

## Groups (21 points)

| Group key | Label | Points | ~Weight |
|-----------|-------|--------|---------|
| `urgency` | Urgency | 5 | 24% |
| `trust` | Trust | 6 | 29% |
| `pdp` | Product page | 6 | 29% |
| `cart` | Site & cart | 4 | 19% |

Point definitions: `backend/src/constants/shopify_checklist.py`  
Frontend mirror: `frontend/src/constants/shopifyChecklist.ts`

## Key modules

| Area | Path |
|------|------|
| Checklist constants | `backend/src/constants/shopify_checklist.py` |
| Detectors | `backend/src/modules/engines/detectors/` |
| Engines + runner | `backend/src/modules/engines/shopify_conversion.py`, `runner.py` |
| Shopify confidence | `backend/src/modules/engines/shopify_detect.py` |
| Page types / crawl priority | `backend/src/modules/crawl/page_types.py`, `service.py` |
| Category checklist API | `backend/src/modules/audits/checklist.py`, `router.py` |
| Checklist UI | `frontend/src/components/audit/ChecklistPanel.tsx` |

## API

- `GET /audits/{id}` — overall + 4 `category_scores`
- `GET /audits/{id}/categories/{urgency|trust|pdp|cart}` — score + `checklist[]` + findings
- Finding codes: `missing_<checklist_code>`

## Warnings (Day 12)

| Code | Meaning |
|------|---------|
| `low_shopify_confidence` | URL/HTML may not be Shopify; checklist still runs |
| `no_product_page` | No `/products/` page crawled; PDP points often missing |

Stored on completed audits as `error_message` starting with `completed_with_warnings:`.

## Verify

```powershell
cd backend
..\.venv\Scripts\python scripts\day14_final_verify.py
```

Individual scripts: `day1_shopify_checklist_check.py` … `day12_edge_cases_check.py`.

## Removed (Day 13)

Legacy engines deleted: SEO, Performance, Accessibility, Security, Mobile, Content.  
Old `day21`–`day30` scripts are deprecation stubs only.

## Out of scope (later)

- Paid AI scoring (official scores stay deterministic)
- N/A for apparel-only points (current policy: missing = 0)
- Live multi-store benchmark harness
