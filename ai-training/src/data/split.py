"""Deterministic train/val/test split with leakage checks."""

from __future__ import annotations

import hashlib
from collections import defaultdict
from typing import Any


def _bucket(example_id: str, seed: str = "shopify-sft-v0.3") -> float:
    digest = hashlib.sha256(f"{seed}:{example_id}".encode()).hexdigest()
    return int(digest[:8], 16) / 0xFFFFFFFF


def assign_split(example_id: str) -> str:
    """~80% train, ~10% val, ~10% test — stable by id."""
    x = _bucket(example_id)
    if x < 0.80:
        return "train"
    if x < 0.90:
        return "val"
    return "test"


def split_rows(rows: list[dict[str, Any]]) -> dict[str, list[dict[str, Any]]]:
    out: dict[str, list[dict[str, Any]]] = {"train": [], "val": [], "test": []}
    for row in rows:
        out[assign_split(row["id"])].append(row)
    return out


def leakage_report(splits: dict[str, list[dict[str, Any]]]) -> list[str]:
    """Detect identical inputs / ids across splits."""
    issues: list[str] = []
    ids_by_split: dict[str, set[str]] = {}
    inputs_by_split: dict[str, set[str]] = {}
    for name, rows in splits.items():
        ids = {r["id"] for r in rows}
        inputs = {r["input"].strip() for r in rows}
        ids_by_split[name] = ids
        inputs_by_split[name] = inputs
        if len(ids) != len(rows):
            issues.append(f"{name}: duplicate ids inside split")
        if len(inputs) != len(rows):
            issues.append(f"{name}: duplicate inputs inside split")

    for a, b in (("train", "val"), ("train", "test"), ("val", "test")):
        id_overlap = ids_by_split[a] & ids_by_split[b]
        in_overlap = inputs_by_split[a] & inputs_by_split[b]
        if id_overlap:
            issues.append(f"id leakage {a}/{b}: {sorted(id_overlap)[:5]}")
        if in_overlap:
            issues.append(f"input leakage {a}/{b}: {len(in_overlap)} shared inputs")
    return issues


def coverage_counts(rows: list[dict[str, Any]]) -> dict[str, Any]:
    by_task: dict[str, int] = defaultdict(int)
    by_cat: dict[str, int] = defaultdict(int)
    codes: set[str] = set()
    for r in rows:
        by_task[r["task"]] += 1
        by_cat[r["category"]] += 1
        for c in r.get("meta", {}).get("checklist_codes", []) or []:
            codes.add(c)
    return {
        "n": len(rows),
        "by_task": dict(by_task),
        "by_category": dict(by_cat),
        "checklist_codes_covered": sorted(codes),
        "n_codes": len(codes),
    }
