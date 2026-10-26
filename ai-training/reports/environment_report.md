# Environment Report — Phase 1 (inspection only)

**Date:** 2026-11-18  
**Scope:** Verify Windows + WSL + GPU + Ollama. **No packages installed. No models downloaded.**

---

## A. Windows host

| Check | Result |
|-------|--------|
| OS | Windows 11 Home Single Language (`10.0.26300`) |
| Total physical RAM | **15.71 GB** |
| Free RAM (at check) | **~1.87 GB** (host was under load) |
| Disk C: | Used ~270 GB / Free **~660 GB** |
| Disk D: | Empty / unused |
| NVIDIA driver | **566.14** |
| CUDA (driver reports) | **12.7** |
| GPU | NVIDIA GeForce RTX 4060 Laptop |
| VRAM total | **8188 MiB (~8 GB)** |
| VRAM used (at check) | **~1529 MiB** (desktop apps: Cursor, Brave, ChatGPT, etc.) |
| Est. free VRAM | **~6.6 GB** (volatile — closes apps before train) |

## B. Ollama (Windows)

| Check | Result |
|-------|--------|
| `ollama --version` | **0.40.16** |
| API `http://localhost:11434/api/tags` | **Responding OK** |
| Installed models | **`qwen3.5:9b` only** (ID `56671c2ab938`, ~6.6 GB, Q4_K_M) |
| `qwen3.5:2b` | **Not present** |
| `qwen3.5:0.8b` | **Not present** |

**Action:** Reuse Ollama + preserve `qwen3.5:9b`. Do not overwrite.

## C. SaaS app Python (must not touch for training)

| Check | Result |
|-------|--------|
| Project `.venv` | **Python 3.14.6** (Windows) |
| `ai-training/` before this phase | **Did not exist** (scaffold dirs created for reports only) |

## D. Ubuntu WSL

| Check | Result |
|-------|--------|
| Distro | Ubuntu **26.04.1 LTS** (`resolute`) |
| User | `pintu` |
| `nvidia-smi` in WSL | **Works** (driver 566.14 via Windows; WSL reports 565.72 tooling) |
| GPU in WSL | RTX 4060, **8188 MiB** visible |
| WSL RAM | **7.6 GiB total** (~7.0 GiB available at check) |
| WSL swap | 2.0 GiB |
| WSL disk (`~`) | ~1007G filesystem, **~955G avail** |
| Default `python3` | **3.14.4** (`/usr/bin/python3.14`) |
| `python3.11` binary | **Missing** |
| `python3.12` binary | **Missing** |
| `apt-cache` for `python3.11` | **Empty / not indexed** at inspection (likely need `sudo apt update` before install is possible) |
| PyTorch | **Not installed** |
| Transformers | **Not installed** |
| Unsloth | **Not installed** |

**Note:** WSL RAM (7.6 GB) is **less than** Windows host RAM (15.71 GB). Training may need WSL memory limit raised in `.wslconfig` before heavy LoRA runs.

## E. Hardware suitability (estimates)

Unsloth Qwen 3.5 guide (approximate VRAM for BF16 LoRA):

| Model | Guide VRAM est. | On RTX 4060 8 GB |
|-------|-----------------|------------------|
| 0.8B | ~3 GB | **Likely OK** |
| 2B | ~5 GB | **Conditionally OK** if free VRAM ≥ ~5.5–6 GB, batch=1, grad checkpoint, short seq |
| 4B | ~10 GB | **No** (local) |
| 9B train | ~22 GB | **No** (local). Inference via Ollama Q4 is separate. |

**Recommendation:** Prefer **2B attempt after env + free-VRAM check**; fallback **0.8B** if OOM or WSL RAM pressure. Do **not** train 9B. Do **not** assume 2B LoRA works on 9B Ollama model.

**Storage estimates (not downloads yet):**

| Item | Estimate |
|------|----------|
| HF Qwen 3.5 2B weights + tokenizer | ~4–8 GB (varies by precision/repo) |
| HF Qwen 3.5 0.8B | ~2–4 GB |
| PyTorch + Unsloth stack (venv) | ~8–15 GB |
| Checkpoints / adapters | +2–10 GB over time |
| Comfortable free disk before start | **≥ 40 GB** (you have ~660 GB on C:) |

## F. Product note (for later dataset phase)

SaaS product is now **Shopify Store Analyzer** (21-point conversion checklist), not generic SEO/CWV engines. Dataset Phase should align with Shopify checklist findings when we reach Step 5 — not invent Lighthouse metrics. Inspection phase does not change app code.

## G. Phase 1 conclusion

Inspection complete. **No installs. No model downloads.** Awaiting approval for next safe step: create WSL Python **3.11** training venv + install Unsloth stack per official guide (still no training run).

---

## H. Phase 2 addendum (2026-11-18)

| Check | Result |
|-------|--------|
| Python 3.11 (WSL) | **3.11.18** via `uv python install 3.11` |
| Training venv | `ai-training/.venv` |
| torch | **2.13.0+cu129**, `cuda=True` |
| transformers | **5.17.0** |
| unsloth | **2026.11.6** |
| GPU recommendation | **2B (conditional)** — see `gpu_check.txt` / `dependency_report.md` |
| Model download | **Not done** |
| Training | **Not done** |
| Ollama `qwen3.5:9b` | **Untouched** |
| SaaS `.venv` | **Untouched** |

## I. Phase 3 addendum (2026-11-18)

| Check | Result |
|-------|--------|
| Schema | `datasets/schema.json` v0.3.0 — task/category/input/expected_output → chat messages |
| Seed set | **56** synthetic rows; **21/21** checklist codes |
| Tasks | explain, recommend, refuse_unsupported, false_positive |
| Splits | train/val/test with id/input leakage checks |
| Validators | `scripts/build_dataset.py` + `scripts/validate_dataset.py` OK |
| Model download | **Not done** |
| Training | **Not done** |

Awaiting **`approve Phase 4`** (or separate download/train approvals) before HF 2B pull / LoRA.
