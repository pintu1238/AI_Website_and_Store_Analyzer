# AI training setup status

**Updated:** 2026-11-26

This tracks the **optional WSL training pipeline**, not the live SaaS on `master`.

| Component | Status | Note |
|-----------|--------|------|
| LoRA adapter | Ready | `outputs/adapters/qwen35_2b` |
| Merged 16-bit | Ready | `outputs/exports/shopify-analyzer-qwen35-2b/merged_16bit` |
| GGUF F16 / Q8 | Ready | under `outputs/exports/shopify-analyzer-qwen35-2b/` |
| Ollama specialty tag | **Not runnable** | import may succeed; run fails (`ssm_beta` on some versions) |
| Official `qwen3.5:9b` | **Use for SaaS** | configured via `OLLAMA_*` in `backend/.env` |
| Evaluation (n=14 heuristic) | Done | LoRA did not beat base in prior run |
| FastAPI AI module | **Done on master** | `modules/ai/` + worker stage when Ollama enabled |

---

## Phase gate (training workspace)

- [x] Phase 1 — Inspection  
- [x] Phase 2 — Env + Unsloth  
- [x] Phase 3 — Dataset  
- [x] Phase 4 — Train 2B LoRA  
- [x] Phase 5 — Eval  
- [x] Phase 6 — Export artifacts (Ollama custom runtime blocked)  
- [x] Phase 7 — SaaS Ollama integration (official tag)  
- [ ] Phase 8 — Production specialty model via Ollama (blocked on runtime support)

---

## Local smoke (Windows host)

```powershell
ollama list
ollama pull qwen3.5:9b   # if missing — required for SaaS recommendations
```

Enable in `backend/.env`, restart API + worker, complete an audit, open recommendations on the overview.

For adapter-based inference in WSL, load the adapter from `outputs/adapters/qwen35_2b` per Unsloth docs (GGUF under `outputs/exports/`).