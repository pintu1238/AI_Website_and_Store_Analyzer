# Export Report — Phase 6

**Status:** partial success (artifacts ready; Ollama runtime blocked)  
**Specialty name:** `shopify-analyzer-qwen35-2b` (**never** `qwen3.5:9b`)  
**Ollama version tested:** 0.40.16  
**Date:** 2026-11-18

## What worked

| Artifact | Path |
|----------|------|
| LoRA adapter (train-time) | `outputs/adapters/qwen35_2b` |
| Merged 16-bit HF | `outputs/exports/shopify-analyzer-qwen35-2b/merged_16bit` |
| GGUF F16 (~3.9GB) | `outputs/exports/shopify-analyzer-qwen35-2b/gguf_f16/shopify-analyzer-qwen35-2b-f16.gguf` |
| GGUF Q8 (~2.0GB) | `outputs/exports/shopify-analyzer-qwen35-2b/gguf_q8_0/…` (q8 showed quant overflow warnings) |
| Modelfile | `outputs/exports/shopify-analyzer-qwen35-2b/Modelfile` |

- `ollama create shopify-analyzer-qwen35-2b` succeeded for both Q8 and F16 imports.
- **No overwrite** of `qwen3.5:9b` (that tag was not present in `ollama list` during export).

## What failed

`ollama run shopify-analyzer-qwen35-2b` crashes:

```text
error loading model: check_tensor_dims: tensor 'blk.0.ssm_beta.weight' not found
```

Cause: Qwen3.5 hybrid (gated-delta / SSM) GGUFs from HF→GGUF conversion are not loadable in this Ollama build for custom imports (aligned with Unsloth notes that Qwen3.5 GGUF↔Ollama is still rough). The broken Ollama tag was **removed** so it cannot be selected by accident.

## Recommended inference until Ollama support improves

Use Unsloth / HF merged + adapter locally (localhost WSL), not Ollama:

```bash
cd /mnt/c/Users/pintu/Desktop/AI-website-analyzer/ai-training
source .venv/bin/activate
export CC=$HOME/miniconda3/bin/x86_64-conda-linux-gnu-gcc
# Load outputs/adapters/qwen35_2b via FastLanguageModel.from_pretrained(adapter_dir)
```

For SaaS Day 31, keep using official **`ollama pull qwen3.5:9b`** (or another official tag) for explain — do not point production at the broken specialty import.

## Localhost ops

```powershell
# Ollama should stay on http://localhost:11434
ollama list
# Re-pull general model when needed:
# ollama pull qwen3.5:9b
```

Do not bind Ollama to public interfaces.

## Eval reminder

Phase 5 heuristics did **not** show LoRA > base. Treat specialty weights as experimental even after export.
