#!/usr/bin/env python3
"""Re-score saved eval_report.json predictions after metric tweaks (no GPU)."""

from __future__ import annotations

import json
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from evaluation.metrics import aggregate, score_prediction  # noqa: E402


def main() -> int:
    path = ROOT / "reports" / "eval_report.json"
    report = json.loads(path.read_text(encoding="utf-8"))
    # Need original user text — reload from datasets by id
    by_id: dict[str, dict] = {}
    for p in (
        ROOT / "datasets" / "processed" / "test.jsonl",
        ROOT / "datasets" / "raw" / "hard_cases.jsonl",
    ):
        if not p.exists():
            continue
        for line in p.read_text(encoding="utf-8").splitlines():
            if not line.strip():
                continue
            row = json.loads(line)
            by_id[row["id"]] = row

    for variant in ("base", "lora"):
        rescored = []
        for item in report["predictions"][variant]:
            src = by_id[item["id"]]
            user = next(m["content"] for m in src["messages"] if m["role"] == "user")
            scores = score_prediction(
                task=item.get("task") or src.get("task") or "",
                user=user,
                prediction=item.get("prediction") or "",
                checklist_codes=(src.get("meta") or {}).get("checklist_codes") or [],
            )
            item = dict(item)
            item["scores"] = scores
            rescored.append(item)
        report["predictions"][variant] = rescored
        report[variant] = aggregate(rescored)

    base_agg, lora_agg = report["base"], report["lora"]
    delta = {
        "pass_rate": (lora_agg.get("pass_rate") or 0) - (base_agg.get("pass_rate") or 0),
        "invents_banned_metrics": (lora_agg.get("invents_banned_metrics") or 0)
        - (base_agg.get("invents_banned_metrics") or 0),
        "refuse_ok_rate": None,
        "mentions_checklist_code": None,
        "unsupported_recommendation": (lora_agg.get("unsupported_recommendation") or 0)
        - (base_agg.get("unsupported_recommendation") or 0),
    }
    if base_agg.get("refuse_ok_rate") is not None and lora_agg.get("refuse_ok_rate") is not None:
        delta["refuse_ok_rate"] = lora_agg["refuse_ok_rate"] - base_agg["refuse_ok_rate"]
    if base_agg.get("mentions_checklist_code") is not None and lora_agg.get(
        "mentions_checklist_code"
    ) is not None:
        delta["mentions_checklist_code"] = (
            lora_agg["mentions_checklist_code"] - base_agg["mentions_checklist_code"]
        )
    report["delta_lora_minus_base"] = delta
    report["rescored_at"] = datetime.now(timezone.utc).isoformat()
    report["disclaimer"] = (
        "Metrics are automatic heuristics on a small synthetic/hard-case set. "
        "Do not claim product-quality improvement beyond these numbers."
    )
    path.write_text(json.dumps(report, indent=2), encoding="utf-8")

    def pct(x):
        return "n/a" if x is None else f"{100 * x:.1f}%"

    md = [
        "# Evaluation Report — Phase 5",
        "",
        f"**Ended:** {report.get('ended_at')}",
        f"**Rescored:** {report['rescored_at']}",
        f"**Examples:** {report.get('n_examples')} (test + hard cases)",
        f"**Base:** `{report.get('model_name')}` · **LoRA:** `{report.get('adapter')}`",
        "",
        report["disclaimer"],
        "",
        "## Summary",
        "",
        "| Metric | Base | LoRA | Δ (LoRA−Base) |",
        "|--------|------|------|---------------|",
        f"| pass_rate | {pct(base_agg.get('pass_rate'))} | {pct(lora_agg.get('pass_rate'))} | {delta['pass_rate']:+.3f} |",
        f"| invents_banned_metrics | {pct(base_agg.get('invents_banned_metrics'))} | {pct(lora_agg.get('invents_banned_metrics'))} | {delta['invents_banned_metrics']:+.3f} |",
        f"| unsupported_recommendation | {pct(base_agg.get('unsupported_recommendation'))} | {pct(lora_agg.get('unsupported_recommendation'))} | {delta['unsupported_recommendation']:+.3f} |",
        f"| mentions_checklist_code | {pct(base_agg.get('mentions_checklist_code'))} | {pct(lora_agg.get('mentions_checklist_code'))} | "
        + (
            "n/a"
            if delta["mentions_checklist_code"] is None
            else f"{delta['mentions_checklist_code']:+.3f}"
        )
        + " |",
        f"| refuse_ok_rate | {pct(base_agg.get('refuse_ok_rate'))} | {pct(lora_agg.get('refuse_ok_rate'))} | "
        + ("n/a" if delta["refuse_ok_rate"] is None else f"{delta['refuse_ok_rate']:+.3f}")
        + " |",
        "",
        "## By task (LoRA)",
        "",
        "| Task | N | Pass rate |",
        "|------|---|-----------|",
    ]
    for t, v in sorted((lora_agg.get("by_task") or {}).items()):
        md.append(f"| {t} | {v['n']} | {pct(v['pass_rate'])} |")
    md += [
        "",
        "## Verdict",
        "",
        "On this **n=14** heuristic set, LoRA does **not** show a clear gain over base. "
        "Treat the adapter as an experimental checkpoint; expand with human-reviewed audits before product claims.",
        "",
        "## Artifacts",
        "",
        "- JSON: `reports/eval_report.json`",
        "- Ollama `qwen3.5:9b` not modified",
        "",
    ]
    (ROOT / "reports" / "eval_report.md").write_text("\n".join(md), encoding="utf-8")
    print(json.dumps({"base": base_agg, "lora": lora_agg, "delta": delta}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
