# Evaluation Report — Phase 5

**Ended:** 2026-11-18T10:47:20.436771+00:00
**Rescored:** 2026-11-18T10:48:20.168374+00:00
**Examples:** 14 (test + hard cases)
**Base:** `unsloth/Qwen3.5-2B` · **LoRA:** `outputs/adapters/qwen35_2b`

Metrics are automatic heuristics on a small synthetic/hard-case set. Do not claim product-quality improvement beyond these numbers.

## Summary

| Metric | Base | LoRA | Δ (LoRA−Base) |
|--------|------|------|---------------|
| pass_rate | 92.9% | 71.4% | -0.214 |
| invents_banned_metrics | 0.0% | 7.1% | +0.071 |
| unsupported_recommendation | 0.0% | 7.1% | +0.071 |
| mentions_checklist_code | 90.0% | 80.0% | -0.100 |
| refuse_ok_rate | 100.0% | 75.0% | -0.250 |

## By task (LoRA)

| Task | N | Pass rate |
|------|---|-----------|
| explain | 5 | 60.0% |
| false_positive | 1 | 0.0% |
| recommend | 4 | 100.0% |
| refuse_unsupported | 4 | 75.0% |

## Verdict

On this **n=14** heuristic set, LoRA does **not** show a clear gain over base. Treat the adapter as an experimental checkpoint; expand with human-reviewed audits before product claims.

## Artifacts

- JSON: `reports/eval_report.json`
- Ollama `qwen3.5:9b` not modified
