#!/usr/bin/env bash
set -euo pipefail
export PATH="$HOME/.local/bin:$PATH"
cd /mnt/c/Users/pintu/Desktop/AI-website-analyzer/ai-training
source .venv/bin/activate
python - <<'PY'
import torch
print("torch", torch.__version__)
print("cuda", torch.cuda.is_available())
if torch.cuda.is_available():
    print("device", torch.cuda.get_device_name(0))
import transformers
print("transformers", transformers.__version__)
import unsloth
print("unsloth OK")
import peft, trl, datasets, accelerate, safetensors
print("stack OK")
PY
python scripts/check_environment.py
python scripts/check_gpu.py
