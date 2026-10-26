# AI Training Setup Status

Updated: 2026-11-18 (Phase 1 — environment inspection only)

| Component | Status | Version / Note | Action |
|-----------|--------|----------------|--------|
| Ollama | Installed | 0.40.16 | Reuse |
| Qwen 3.5 9B (Ollama) | Downloaded | 6.6 GB, Q4_K_M | **Preserve — never overwrite** |
| WSL Ubuntu | Installed | 26.04.1 LTS | Reuse |
| NVIDIA GPU (Windows) | Working | RTX 4060, driver 566.14, CUDA 12.7 | Reuse |
| NVIDIA in WSL | Working | `nvidia-smi` OK, 8188 MiB | Reuse Windows driver |
| Windows RAM | Verified | 15.71 GB total | Monitor before train |
| WSL RAM | Verified | 7.6 GB exposed | Consider raise via `.wslconfig` later |
| Disk free (C:) | Verified | ~660 GB | OK |
| SaaS `.venv` | Exists | Python **3.14.6** | **Do not use for training** |
| WSL system Python | Exists | **3.14.4 only** | Do not use for Unsloth |
| Python 3.11 (WSL) | Missing | apt cache empty at check | Install after `apt update` (needs approval) |
| PyTorch CUDA | Missing | — | Install in training venv (needs approval) |
| Transformers / PEFT / TRL | Missing | — | Install with Unsloth stack (needs approval) |
| Unsloth | Missing | — | Install per Qwen 3.5 guide (needs approval) |
| Qwen 3.5 2B (HF/train) | Not downloaded | — | Download only after env ready + approval |
| Qwen 3.5 0.8B | Not downloaded | — | Fallback if 2B unsuitable |
| Dataset | Pending | Align with Shopify checklist later | Create after env |
| LoRA training | Pending | — | Implement; **no auto-run** |
| Evaluation | Pending | — | Implement |
| Ollama export | Pending | New name only | Never overwrite 9B |
| FastAPI AI module | Pending | Separate from training venv | After inference path ready |

## Phase gate

- [x] Phase 1 — Environment inspection + reports  
- [ ] Phase 2 — Training env scaffold + Python 3.11 venv + deps (**await approval**)  
- [ ] Phase 3+ — Dataset / train / eval / export / FastAPI (later approvals)
