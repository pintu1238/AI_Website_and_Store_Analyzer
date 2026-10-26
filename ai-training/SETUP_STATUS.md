# AI Training Setup Status

Updated: 2026-11-18 (**Phase 6 partial** — export artifacts ready; Ollama runtime blocked for custom Qwen3.5 GGUF)

| Component | Status | Note |
|-----------|--------|------|
| LoRA adapter | Ready | `outputs/adapters/qwen35_2b` |
| Merged 16-bit | Ready | `outputs/exports/shopify-analyzer-qwen35-2b/merged_16bit` |
| GGUF F16 / Q8 | Ready | under `outputs/exports/shopify-analyzer-qwen35-2b/` |
| Ollama specialty tag | **Not runnable** | create OK; run fails (`ssm_beta`); tag removed |
| `qwen3.5:9b` | Untouched | Not overwritten (was absent from list during export) |
| Evaluation | Done | LoRA did not beat base on n=14 heuristics |
| FastAPI AI | Pending | Day 31 / Phase 7 — use official Ollama tag for explain |

## Phase gate

- [x] Phase 1 — Inspection  
- [x] Phase 2 — Env + Unsloth  
- [x] Phase 3 — Dataset  
- [x] Phase 4 — Train 2B LoRA  
- [x] Phase 5 — Eval  
- [x] Phase 6 — Export artifacts (**Ollama custom import blocked**)  
- [ ] Phase 7 — FastAPI AI integration  

## Localhost

```powershell
ollama list
# ollama pull qwen3.5:9b   # for SaaS explain path when needed
```

Specialty inference until Ollama supports custom Qwen3.5 hybrid GGUFs: load adapter via Unsloth in WSL (`reports/export_report.md`).
