# AI implementation plan

**Last updated:** 2026-11-26  
**Companion:** [`AI_IMPLEMENTATION_AUDIT.md`](AI_IMPLEMENTATION_AUDIT.md)  
**Production architecture:** [`SHOPIFY_STORE_ANALYZER.md`](SHOPIFY_STORE_ANALYZER.md)

---

## Goal

Keep **deterministic checklist engines** as the only source of official scores. Use AI for **explanations and recommendations** after engines finish (local Ollama + optional experimental LoRA).

```
Crawl evidence → Engines (scores + findings) → [Ollama / fallback text] → UI
                         ↑ never written by LLM
```

**Training:** isolated `ai-training/` (WSL Python 3.11). Never install training deps into the Windows SaaS `.venv`.

---

## Hard rules

1. Do not replace or corrupt SaaS `.venv` with Unsloth/training stacks.  
2. Do not uninstall or overwrite the official Ollama tag `qwen3.5:9b`.  
3. LLM output must not mutate `overall_score` / `category_scores` / severities.  
4. Do not expose Ollama `:11434` on the public internet.  
5. Additive DB migrations only.  
6. Follow `backend/src/modules/*` layout (no parallel `app/` tree).

---

## Phase status (2026-11-26)

| Phase | Description | Status on `master` |
|-------|-------------|-------------------|
| 1 | Inspection / docs | **Done** |
| 2–6 | `ai-training/` env, dataset, LoRA, export | **Partial** — artifacts exist; custom GGUF blocked on Ollama 0.40.x |
| 7A | `modules/ai/` + worker hook + env | **Done** (toggle with `OLLAMA_ENABLED`) |
| 7B | UI surfaces for recommendations | **Done** (overview / audit UX) |
| 8 | Broader automated tests for AI output | **Ongoing** — rely on manual smoke + day scripts |

Days 21–30 “multi-engine” SEO/perf work was **superseded** by the Shopify 9-group checklist product. Marketing tool pages are not part of Phase 7.

---

## Safest sequence for new AI work

1. Read audit + architecture docs (this folder).  
2. Change prompts/fallbacks in `modules/ai/` — never scoring.  
3. Run worker with `OLLAMA_ENABLED=true` locally; verify `GET /health`.  
4. If training: work only under `ai-training/` after `APPROVE_*` gates.  
5. Run `day14_final_verify.py` before merging engine-adjacent changes.

---

## Ollama configuration (production path)

```env
OLLAMA_ENABLED=true
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen3.5:9b
OLLAMA_TIMEOUT_SECONDS=60
```

Restart **API + Celery worker** after changes.

Specialty merged models from `ai-training/exports/` remain **experimental** until Ollama supports the exported Qwen3.5 hybrid graphs — use the official tag for SaaS.

---

## Approval gates (training only)

```bash
# WSL — see ai-training/README.md
APPROVE_MODEL_DOWNLOAD=1 python scripts/download_model.py --model 2b
APPROVE_TRAINING=1 python scripts/train.py --config configs/qwen_2b_config.yaml
```

Do not run training on shared laptops without explicit approval and GPU checks (`check_gpu.py`).

---

## Related docs

- [`../ai-training/README.md`](../ai-training/README.md)  
- [`../ai-training/SETUP_STATUS.md`](../ai-training/SETUP_STATUS.md)  
- [`AUTH_RUNBOOK.md`](AUTH_RUNBOOK.md) (unrelated to scoring, needed for full-stack smoke)