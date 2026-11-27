# AI training (optional — not required to run the app)

Isolated **WSL** workspace for LoRA fine-tuning on recommendation copy. The live product runs on Windows: **FastAPI + Celery + Ollama `qwen3.5:9b`** — see the [root `README.md`](../README.md).

**Scoring in production:** 23 checklist points, 9 groups — [`../docs/SHOPIFY_STORE_ANALYZER.md`](../docs/SHOPIFY_STORE_ANALYZER.md).

---

## When you need this folder

- Experimenting with a custom recommendation model  
- **Not** needed for crawl, engines, or dashboard audits  

---

## Prerequisites (WSL Ubuntu)

| Requirement | Notes |
|-------------|--------|
| **WSL2** + Ubuntu | Training runs inside Linux |
| **Python 3.11** venv at `ai-training/.venv` | Do **not** use Windows `.venv` (3.12+) |
| **NVIDIA GPU** (optional) | For train/eval; CPU-only for dataset scripts |
| **Conda GCC** (optional) | If system `gcc` missing for some wheels |

---

## Install (first time in WSL)

```bash
cd /mnt/c/Users/pintu/Desktop/AI-website-analyzer/ai-training
python3.11 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt   # if present; else follow SETUP_STATUS.md gates
```

Use Unsloth install steps from historical Phase 2 if reproducing the environment (`check_environment.py`).

---

## Commands (check only — no training without approval)

```bash
cd /mnt/c/Users/pintu/Desktop/AI-website-analyzer/ai-training
source .venv/bin/activate

python scripts/check_environment.py
python scripts/check_gpu.py
python scripts/build_dataset.py
python scripts/validate_dataset.py
python scripts/evaluate.py
python scripts/rescore_eval.py
```

**Gated training** (explicit flags required):

```bash
export CC=$HOME/miniconda3/bin/x86_64-conda-linux-gnu-gcc
export CXX=$HOME/miniconda3/bin/x86_64-conda-linux-gnu-g++
APPROVE_MODEL_DOWNLOAD=1 python scripts/download_model.py --model 2b
APPROVE_TRAINING=1 python scripts/train.py --config configs/qwen_2b_config.yaml
```

---

## Hard rules

- Never install Unsloth/torch into the Windows SaaS `.venv`.
- Never overwrite Ollama **`qwen3.5:9b`**.
- Official audit scores stay on deterministic engines; AI only explains.

---

## Status & artifacts

See [`SETUP_STATUS.md`](SETUP_STATUS.md). Export files live under `outputs/exports/shopify-analyzer-qwen35-2b/` when present.

---

## Related

- [`../docs/AI_IMPLEMENTATION_PLAN.md`](../docs/AI_IMPLEMENTATION_PLAN.md)  
- [`../docs/AI_IMPLEMENTATION_AUDIT.md`](../docs/AI_IMPLEMENTATION_AUDIT.md)