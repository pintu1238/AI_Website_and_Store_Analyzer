"""Dataset row schema helpers."""

from __future__ import annotations

from typing import Any

ALLOWED_TASKS = frozenset({"explain", "recommend", "refuse_unsupported", "false_positive"})
ALLOWED_CATEGORIES = frozenset({"urgency", "trust", "pdp", "cart", "meta"})
REQUIRED_SOURCE = ("id", "task", "category", "input", "expected_output", "meta")


def validate_source_row(row: dict[str, Any]) -> list[str]:
    errors: list[str] = []
    for key in REQUIRED_SOURCE:
        if key not in row:
            errors.append(f"missing field: {key}")
    if errors:
        return errors

    if not isinstance(row["id"], str) or not row["id"].strip():
        errors.append("id must be non-empty string")
    if row["task"] not in ALLOWED_TASKS:
        errors.append(f"invalid task: {row['task']}")
    if row["category"] not in ALLOWED_CATEGORIES:
        errors.append(f"invalid category: {row['category']}")
    if not isinstance(row["input"], str) or not row["input"].strip():
        errors.append("input must be non-empty string")
    if not isinstance(row["expected_output"], str) or not row["expected_output"].strip():
        errors.append("expected_output must be non-empty string")

    meta = row.get("meta")
    if not isinstance(meta, dict):
        errors.append("meta must be object")
    else:
        if meta.get("synthetic") is not True:
            errors.append("meta.synthetic must be true for Phase 3 seed set")
        codes = meta.get("checklist_codes", [])
        if not isinstance(codes, list):
            errors.append("meta.checklist_codes must be a list")
        # Ban invented numeric CWV/lab claims in assistant targets (refuse task exempt).
        if row["task"] != "refuse_unsupported":
            out = row["expected_output"].lower()
            for phrase in (
                "lighthouse score",
                "lcp is",
                "cls is",
                "fid is",
                "inp is",
                "ttfb is",
            ):
                if phrase in out:
                    errors.append(f"banned metric phrasing in expected_output: {phrase}")
    return errors


def to_chat_row(row: dict[str, Any], system_prompt: str) -> dict[str, Any]:
    """Convert source schema → Unsloth/TRL chat messages row."""
    return {
        "id": row["id"],
        "task": row["task"],
        "category": row["category"],
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": row["input"]},
            {"role": "assistant", "content": row["expected_output"]},
        ],
        "meta": row["meta"],
    }
