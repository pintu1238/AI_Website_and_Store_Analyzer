# AI Training (isolated from SaaS)

LoRA fine-tuning workspace for a **Shopify Store Analyzer** recommendation model.

**Hard rules**
- Never use the SaaS Windows `.venv` (Python 3.14) for training.
- Train only inside WSL with a dedicated Python **3.11** venv at `ai-training/.venv`.
- Never overwrite Ollama model `qwen3.5:9b`.
- Do not start training without explicit approval.
- Official scores stay deterministic engines; AI only explains/recommends.

**Phase status:** Phase **6 partial** — see `SETUP_STATUS.md` / `reports/export_report.md`  
**Artifacts:** adapter · merged_16bit · GGUF f16/q8 under `outputs/exports/shopify-analyzer-qwen35-2b/`  
**Ollama:** custom Qwen3.5 GGUF **does not run** on 0.40.16 (`ssm_beta` missing); tag not left installed. Never use `qwen3.5:9b` for specialty export.  
**Phase 7 (SaaS):** FastAPI explain layer uses official Ollama tag `qwen3.5:9b` via `OLLAMA_*` settings — specialty LoRA/GGUF stays experimental and separate.

## Quick checks (Ubuntu WSL)

```bash
cd /mnt/c/Users/pintu/Desktop/AI-website-analyzer/ai-training
source .venv/bin/activate
python scripts/check_environment.py
python scripts/check_gpu.py
python scripts/build_dataset.py
python scripts/validate_dataset.py
python scripts/evaluate.py          # base vs LoRA (needs GPU + CC)
python scripts/rescore_eval.py      # metric tweaks without GPU
```

Dataset: Shopify 21-point checklist SFT seeds → `datasets/processed/{train,val,test}.jsonl`  
Report: `reports/dataset_report.md`

Download / train remain gated (Phase 4 already ran once successfully):

```bash
export CC=$HOME/miniconda3/bin/x86_64-conda-linux-gnu-gcc   # if no system gcc
export CXX=$HOME/miniconda3/bin/x86_64-conda-linux-gnu-g++
APPROVE_MODEL_DOWNLOAD=1 python scripts/download_model.py --model 2b
APPROVE_TRAINING=1 python scripts/train.py --config configs/qwen_2b_config.yaml
```
