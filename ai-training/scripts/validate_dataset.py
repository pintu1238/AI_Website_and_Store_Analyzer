#!/usr/bin/env python3
"""Validate processed dataset splits (Phase 3)."""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from data.checklist_points import CHECKLIST_POINTS  # noqa: E402
from data.split import leakage_report  # noqa: E402


def _load_jsonl(path: Path) -> list[dict]:
    rows = []
    with path.open(encoding="utf-8") as fh:
        for line_no, line in enumerate(fh, 1):
            line = line.strip()
            if not line:
                continue
            try:
                rows.append(json.loads(line))
            except json.JSONDecodeError as exc:
                raise SystemExit(f"{path}:{line_no}: {exc}") from exc
    return rows


def main() -> int:
    processed = ROOT / "datasets" / "processed"
    splits: dict[str, list[dict]] = {}
    errors: list[str] = []

    for name in ("train", "val", "test"):
        path = processed / f"{name}.jsonl"
        if not path.exists():
            errors.append(f"missing {path}")
            continue
        rows = _load_jsonl(path)
        splits[name] = rows
        for row in rows:
            if "messages" not in row:
                errors.append(f"{name}/{row.get('id')}: missing messages")
                continue
            roles = [m.get("role") for m in row["messages"]]
            if roles != ["system", "user", "assistant"]:
                errors.append(f"{name}/{row.get('id')}: bad roles {roles}")
            meta = row.get("meta") or {}
            if meta.get("synthetic") is not True:
                errors.append(f"{name}/{row.get('id')}: synthetic flag missing")
            for msg in row["messages"]:
                text = (msg.get("content") or "").lower()
                if row.get("task") != "refuse_unsupported":
                    for bad in ("lighthouse score", "lcp is", "cls is"):
                        if bad in text and msg.get("role") == "assistant":
                            errors.append(f"{name}/{row.get('id')}: banned metric phrasing")

    if "train" in splits and "val" in splits and "test" in splits:
        leak_input = {
            k: [
                {
                    "id": r["id"],
                    "input": next(m["content"] for m in r["messages"] if m["role"] == "user"),
                }
                for r in v
            ]
            for k, v in splits.items()
        }
        errors.extend(leakage_report(leak_input))

    # Coverage across all splits
    codes: set[str] = set()
    for rows in splits.values():
        for r in rows:
            for c in (r.get("meta") or {}).get("checklist_codes", []) or []:
                codes.add(c)
    expected = {p.code for p in CHECKLIST_POINTS}
    missing = sorted(expected - codes)
    if missing:
        errors.append(f"checklist codes missing from dataset: {missing}")

    if errors:
        print("INVALID")
        for e in errors:
            print(" ", e)
        return 1

    print("OK")
    print({k: len(v) for k, v in splits.items()})
    print(f"codes={len(codes)}/21")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
