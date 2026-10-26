#!/usr/bin/env python3
"""Phase 3 — build synthetic Shopify checklist SFT JSONL (no training, no model download)."""

from __future__ import annotations

import json
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from data.checklist_points import CHECKLIST_POINTS, SYSTEM_PROMPT  # noqa: E402
from data.schema import to_chat_row, validate_source_row  # noqa: E402
from data.seed_examples import build_seed_examples  # noqa: E402
from data.split import coverage_counts, leakage_report, split_rows  # noqa: E402


def _write_jsonl(path: Path, rows: list[dict]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as fh:
        for row in rows:
            fh.write(json.dumps(row, ensure_ascii=False) + "\n")


def main() -> int:
    raw_dir = ROOT / "datasets" / "raw"
    out_dir = ROOT / "datasets" / "processed"
    reports = ROOT / "reports"
    raw_dir.mkdir(parents=True, exist_ok=True)
    out_dir.mkdir(parents=True, exist_ok=True)
    reports.mkdir(parents=True, exist_ok=True)

    source = build_seed_examples()
    errors: list[str] = []
    for row in source:
        for err in validate_source_row(row):
            errors.append(f"{row.get('id')}: {err}")
    if errors:
        print("VALIDATION FAILED:")
        for e in errors[:40]:
            print(" ", e)
        return 1

    # Persist raw source schema
    raw_path = raw_dir / "seed_examples.jsonl"
    _write_jsonl(raw_path, source)

    chat_rows = [to_chat_row(r, SYSTEM_PROMPT) for r in source]
    splits = split_rows(chat_rows)
    leak = leakage_report(
        {
            k: [{"id": r["id"], "input": r["messages"][1]["content"]} for r in v]
            for k, v in splits.items()
        }
    )
    if leak:
        print("LEAKAGE FAILED:")
        for e in leak:
            print(" ", e)
        return 1

    for name, rows in splits.items():
        _write_jsonl(out_dir / f"{name}.jsonl", rows)

    cov = coverage_counts(source)
    missing_codes = sorted({p.code for p in CHECKLIST_POINTS} - set(cov["checklist_codes_covered"]))
    # present-only codes still count via explain-missing + recommend
    if missing_codes:
        print("WARNING: checklist codes not covered:", missing_codes)

    manifest = {
        "version": "0.3.0",
        "built_at": datetime.now(timezone.utc).isoformat(),
        "synthetic": True,
        "system_prompt_chars": len(SYSTEM_PROMPT),
        "counts": {k: len(v) for k, v in splits.items()},
        "coverage": cov,
        "paths": {
            "raw": str(raw_path.relative_to(ROOT)),
            "train": "datasets/processed/train.jsonl",
            "val": "datasets/processed/val.jsonl",
            "test": "datasets/processed/test.jsonl",
        },
        "notes": [
            "Phase 3 only — no model download, no training.",
            "Prefer quality; expand with human-reviewed audit exports later.",
        ],
    }
    (out_dir / "dataset_manifest.json").write_text(
        json.dumps(manifest, indent=2), encoding="utf-8"
    )

    # Markdown report
    lines = [
        "# Dataset Report — Phase 3",
        "",
        f"**Built:** {manifest['built_at']}",
        f"**Version:** {manifest['version']}",
        "**All rows:** synthetic (`meta.synthetic=true`)",
        "",
        "## Counts",
        "",
        f"| Split | N |",
        f"|-------|---|",
        *[f"| {k} | {len(v)} |" for k, v in splits.items()],
        f"| **total** | **{cov['n']}** |",
        "",
        "## Tasks",
        "",
        "| Task | N |",
        "|------|---|",
        *[f"| {k} | {v} |" for k, v in sorted(cov["by_task"].items())],
        "",
        "## Categories",
        "",
        "| Category | N |",
        "|----------|---|",
        *[f"| {k} | {v} |" for k, v in sorted(cov["by_category"].items())],
        "",
        f"Checklist codes covered: **{cov['n_codes']}/21**",
        "",
        "## Format",
        "",
        "- Raw: `task`, `category`, `input`, `expected_output`, `meta`",
        "- Processed: Qwen-compatible `messages` [system, user, assistant]",
        "- Product-aligned: Shopify 21-point conversion checklist only",
        "",
        "## Gates",
        "",
        "- No HF model download",
        "- No LoRA training",
        "- Ollama `qwen3.5:9b` untouched",
        "",
    ]
    (reports / "dataset_report.md").write_text("\n".join(lines), encoding="utf-8")

    print(json.dumps(manifest["counts"], indent=2))
    print("wrote", out_dir)
    print("report", reports / "dataset_report.md")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
