# Dataset Report — Phase 3

**Built:** 2026-11-18T09:53:48.562768+00:00
**Version:** 0.3.0
**All rows:** synthetic (`meta.synthetic=true`)

## Counts

| Split | N |
|-------|---|
| train | 42 |
| val | 4 |
| test | 10 |
| **total** | **56** |

## Tasks

| Task | N |
|------|---|
| explain | 25 |
| false_positive | 4 |
| recommend | 22 |
| refuse_unsupported | 5 |

## Categories

| Category | N |
|----------|---|
| cart | 11 |
| meta | 5 |
| pdp | 14 |
| trust | 14 |
| urgency | 12 |

Checklist codes covered: **21/21**

## Format

- Raw: `task`, `category`, `input`, `expected_output`, `meta`
- Processed: Qwen-compatible `messages` [system, user, assistant]
- Product-aligned: Shopify 21-point conversion checklist only

## Gates

- No HF model download
- No LoRA training
- Ollama `qwen3.5:9b` untouched
