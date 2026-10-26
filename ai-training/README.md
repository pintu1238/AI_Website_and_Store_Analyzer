# AI Training (isolated from SaaS)

LoRA fine-tuning workspace for a **Shopify Store Analyzer** recommendation model.

**Hard rules**
- Never use the SaaS Windows `.venv` (Python 3.14) for training.
- Train only inside WSL with a dedicated Python **3.11** venv at `ai-training/.venv`.
- Never overwrite Ollama model `qwen3.5:9b`.
- Do not start training without explicit approval.
- Official scores stay deterministic engines; AI only explains/recommends.

**Phase status:** see `SETUP_STATUS.md`

## Quick checks (Ubuntu WSL)

```bash
cd /mnt/c/Users/pintu/Desktop/AI-website-analyzer/ai-training
source .venv/bin/activate
python scripts/check_environment.py
python scripts/check_gpu.py
```
