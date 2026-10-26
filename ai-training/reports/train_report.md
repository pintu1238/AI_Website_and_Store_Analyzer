# Train Report — Phase 4

**Status:** success  
**Ended:** 2026-11-18T10:26:19Z  
**Duration:** ~8.2 min (wall) · train_runtime 322.3s  
**Model:** `unsloth/Qwen3.5-2B` BF16 LoRA (not 4-bit)  
**GPU:** RTX 4060 Laptop 8GB  
**Ollama:** `qwen3.5:9b` untouched  

## Metrics

| Metric | Value |
|--------|-------|
| train_loss | 0.791 |
| steps | 100 |
| epochs (effective) | ~16.8 |
| trainable params | 5,455,872 / 2,218,697,536 (0.25%) |
| batch | 1 × accum 8 |

## Artifacts

- Adapter: `outputs/adapters/qwen35_2b`
- Checkpoints: `outputs/checkpoints/qwen35_2b`
- Dataset: Phase 3 synthetic Shopify checklist SFT v0.3.0 (42 train)

## Notes

- First attempt failed: Triton needed a host C compiler (no system `gcc` / no sudo).
- Fixed with user-space conda-forge `x86_64-conda-linux-gnu-gcc` + `CC`/`CXX`.
- `train.py` auto-detects that compiler when system gcc is missing.
- No GGUF / Ollama export yet (Phase 6). No FastAPI wiring yet (Phase 7).
