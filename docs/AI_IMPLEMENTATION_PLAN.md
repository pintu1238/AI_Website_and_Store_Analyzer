# AI Implementation Plan

**Phase:** 1 deliverable — sequence only; no installs/training until approved  
**Date:** 2026-11-17 (revised for post Day 21–30 codebase)  
**Companion:** `docs/AI_IMPLEMENTATION_AUDIT.md`

---

## Goal

Add a modular, evidence-based **AI explanation & recommendation layer** (local Ollama + optional Qwen 3.5 LoRA specialty model) **on top of** the existing crawl + deterministic engines — without replacing auth, crawl, Celery, or official scores.

**Architecture:**

```
Crawl evidence → Engines (official findings + scores) → [AI explains / recommends] → UI
                         ↑ never written by LLM
```

**Training:** Isolated `ai-training/` (WSL Python 3.11 + Unsloth). Never share root `.venv` (Python 3.14).

**Official Unsloth Qwen 3.5 guide:** https://unsloth.ai/docs/models/qwen3.5/fine-tune

---

## Hard rules (always)

1. Never modify or replace SaaS Python 3.14 `.venv` with training deps.  
2. Never uninstall Ollama or overwrite `qwen3.5:9b`.  
3. Never use QLoRA/4-bit for Qwen 3.5 unless Unsloth guide changes.  
4. Never let LLM set `overall_score` / `category_scores` / finding severity.  
5. Never expose Ollama `:11434` publicly.  
6. Never start training without explicit approval.  
7. Additive DB migrations only.  
8. No paid OpenAI/token APIs for this workstream.  
9. Follow existing layout: `backend/src/modules/` (not invent `backend/app/`).  
10. Stop between phases for approval when marked.

---

## Phase map vs 50-day plan

| Master phase | Day mapping | Status after Phase 1 |
|--------------|-------------|----------------------|
| 1 Inspection | — | **Done (this docs)** |
| 2 Training env | Parallel to Day 31 | Pending approval |
| 3 Dataset | Parallel | Pending |
| 4 Training scripts | Parallel | Pending (run only on approve) |
| 5 Evaluation | Parallel | Pending |
| 6 Export / Ollama import | Parallel | Pending |
| 7 Backend AI | **Day 31–35** | Pending (engines already done) |
| 8 Tests + docs | End of block | Pending |

**Note:** Master prompt Phase 7 previously included “build scoring engines.” Those already exist (Days 21–30). Phase 7 now focuses on **Ollama service + recommendations + UI**.

---

## Safest implementation sequence

```
Phase 1  Audit + Plan                          ✅ (await Phase 2 or Day 31 approve)
    ↓
Phase 2  WSL Python 3.11 + ai-training scaffold + GPU check
    ↓
Phase 3  Dataset schema + small high-quality synthetic set + validators
    ↓
Phase 4  Training scripts configured (NO auto-run)
    ↓  [explicit: "approve training run"]
Phase 4b Optional first LoRA run (2B or 0.8B per GPU report)
    ↓
Phase 5  Eval base vs fine-tuned
    ↓
Phase 6  Export / new Ollama model name if compatible
    ↓
Phase 7A Day 31–33: Ollama client, recommendations table, grounded prompts
Phase 7B Day 34–35: Worker stage + overview UI + fallbacks
    ↓
Phase 8  Tests + remaining AI docs
```

**Product shortcut (optional):** If you want user-facing AI sooner, approve **Phase 7A first** using stock Ollama `qwen3.5:9b` for inference, while Phases 2–6 proceed in parallel for the specialty model. Fine-tuned 2B does **not** transfer to 9B.

---

## Phase 2 — Training environment

**Objective:** Isolated env; hardware report; **no training run**.

1. Create `ai-training/` tree (configs, datasets, scripts, src, outputs, logs).  
2. WSL: Python **3.11** venv (not 3.14).  
3. Pin deps per current Unsloth Qwen 3.5 docs (Transformers v5, BF16 LoRA).  
4. Scripts: `check_environment.py`, `check_gpu.py` → report Python/CUDA/VRAM/RAM/disk + **2B vs 0.8B recommendation**.  
5. Configs: `qwen_2b_config.yaml`, `qwen_08b_config.yaml` (batch 1, grad checkpoint, conservative seq len).

**Stop** for approval before installing heavy CUDA wheels if you want a gate; otherwise install only after you say `approve Phase 2`.

---

## Phase 3 — Dataset pipeline

**Objective:** High-quality JSONL, not volume spam.

- Schema: `task`, `category`, `input`, `expected_output` (chat template compatible with Qwen 3.5).  
- Synthetic examples **marked synthetic**; no fake “real measurements.”  
- Cover explain / recommend / refuse-unsupported / false-positive handling.  
- Validators + train/val/test split + leakage checks.  
- Prefer fewer reviewed examples.

---

## Phase 4 — Training pipeline

**Objective:** Scripts ready; run only on approval.

- Unsloth LoRA SFT; configurable rank/alpha/lr/epochs/seq/accum.  
- Checkpoints, logs, dataset version, library versions recorded.  
- Target: Qwen 3.5 **2B**; fallback **0.8B**.  
- **Do not** attempt 4B/9B LoRA on RTX 4060.

---

## Phase 5 — Evaluation

- Held-out test set; faithfulness, JSON validity, hallucination, unsupported recommendations.  
- Compare base vs fine-tuned; no claimed improvement without metrics.  
- Hard cases: missing evidence, conflicts, outdated metrics (e.g. FID vs INP awareness in docs).

---

## Phase 6 — Export + Ollama

- Save adapter matching **same** base checkpoint.  
- Investigate GGUF / Ollama import for Qwen 3.5 with installed Ollama version.  
- New name e.g. `website-auditor-qwen35-2b` — never overwrite `qwen3.5:9b`.  
- Document start/stop; localhost only.

---

## Phase 7 — FastAPI AI integration (Day 31–35)

### 7A — Client, schema, prompts, table
- `backend/src/modules/ai/`: `ollama_client.py`, prompts, Pydantic AI schemas, validator, recommendation service  
- Settings: `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, `OLLAMA_ENABLED`, `OLLAMA_TIMEOUT_SECONDS`  
- Migration: `audit_recommendations`  
- API: `GET /audits/{id}/recommendations` (auth + ownership)  
- Optional: `GET /health` includes non-blocking Ollama ping  

### 7B — Worker + UI
- After `run_engines` in `audit_jobs.py`: `recommending` progress → generate recommendations  
- Input pack: domain, scores, top findings only (not raw HTML dump)  
- Parse strict JSON; retry; **template fallback** if Ollama down  
- Overview UI: recommendations list + “AI unavailable — rule-based tips”  
- **Never** fail audit on AI errors  

### Explicitly out of Phase 7 first slice
- Full RAG/pgvector (Phase 7C later)  
- Competitor AI compare (needs product Day 36+)  
- Replacing engines with Lighthouse/axe (separate product milestone)

---

## Phase 8 — Testing & documentation

- Unit tests with mocked Ollama  
- Optional GPU integration test (manual)  
- Docs: `AI_ARCHITECTURE.md`, `AI_TRAINING_GUIDE.md`, `AI_DATASET_GUIDE.md`, `AI_EVALUATION_GUIDE.md`, `OLLAMA_INTEGRATION.md`, `AI_PRODUCTION_DEPLOYMENT.md`  
- PowerShell vs WSL commands labeled separately  

---

## Dependencies (by phase)

| Phase | Where | Packages (illustrative — pin at install time) |
|-------|--------|-----------------------------------------------|
| 7 | `backend/requirements.txt` | Prefer **httpx only** (already present) for Ollama HTTP |
| 2–6 | `ai-training/` venv | torch (CUDA), transformers, unsloth, peft, trl, datasets, accelerate, … per Unsloth guide |
| RAG later | backend or optional | embedding lib + pgvector **only if** Supabase OK |

Do not add Unsloth/PyTorch to the SaaS venv.

---

## New files (planned)

```
ai-training/                          # Phases 2–6
backend/src/modules/ai/               # Phase 7
backend/migrations/versions/*_recommendations.py
docs/AI_ARCHITECTURE.md               # Phase 8 (and drafts earlier)
docs/AI_TRAINING_GUIDE.md
docs/AI_DATASET_GUIDE.md
docs/AI_EVALUATION_GUIDE.md
docs/OLLAMA_INTEGRATION.md
docs/AI_PRODUCTION_DEPLOYMENT.md
backend/scripts/day31_35_check.py
```

---

## Can Qwen 3.5 2B LoRA run on RTX 4060?

**Conditionally yes, not guaranteed.**

- Guide estimate ~5 GB BF16 LoRA for 2B; card has 8 GB; Windows GPU overhead reduces headroom.  
- Safe defaults: batch 1, gradient checkpointing, short sequence, grad accumulation.  
- Phase 2 script must measure **free VRAM + RAM** before any run.  
- If OOM or &lt; ~5.5 GB free: use **0.8B** or cloud GPU.  
- Do not train 4B/9B locally.

---

## Answers checklist (Phase 1 required)

1. **Already implemented?** Auth, websites, Celery crawl, pages/screenshots, 6 deterministic engines, findings, weighted scores, category reports UI.  
2. **Missing?** Ollama AI layer, recommendations table/API/UI, fine-tune env, dataset/train/eval/export, RAG, pytest, Lighthouse/axe/PSI.  
3. **Files to change?** See audit §16 — mainly settings, audit_jobs, audits API/schemas, overview UI; additive migration.  
4. **New files?** `modules/ai/**`, `ai-training/**`, AI docs, recommendation migration.  
5. **Dependencies?** Backend: httpx (exists). Training: separate Unsloth stack in WSL 3.11.  
6. **Hardware limits?** 8 GB VRAM, Windows overhead, WSL RAM ~7.6 GB per user note; isolate training; no public Ollama.  
7. **2B LoRA attempt?** Only after Phase 2 check; fallback 0.8B.  
8. **Safest sequence?** This document’s phase map — **stop here until you approve Phase 2 and/or Phase 7A (Day 31).**

---

## Next approval options

Reply with one of:

- `approve Phase 2` — create `ai-training/` + GPU/env verification (no training run)  
- `approve Day 31` / `approve Phase 7A` — Ollama client + settings first (product AI path)  
- `approve Phase 2 and Phase 7A` — parallel tracks  

No further Phase 1 actions remain.
