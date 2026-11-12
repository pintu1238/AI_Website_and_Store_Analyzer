"""Shopify checklist scoring: equal-weight points → group + overall (Day 1+)."""

from __future__ import annotations

from decimal import Decimal

from constants.findings import SEVERITY_HIGH, SEVERITY_MEDIUM
from constants.report import AUDIT_CATEGORY_KEYS, AUDIT_CATEGORY_LABELS
from constants.shopify_checklist import (
    CHECKLIST_POINT_BY_CODE,
    CHECKLIST_TOTAL_POINTS,
    group_point_codes,
)
from modules.engines.base import EngineFinding

# Weights match checklist group sizes (23 equal-weight points → 9 overview groups).
CATEGORY_WEIGHTS: dict[str, float] = {
    "sale_urgency": 2 / CHECKLIST_TOTAL_POINTS,
    "stock_pressure": 2 / CHECKLIST_TOTAL_POINTS,
    "buy_bar": 1 / CHECKLIST_TOTAL_POINTS,
    "social_proof": 4 / CHECKLIST_TOTAL_POINTS,
    "brand_trust": 3 / CHECKLIST_TOTAL_POINTS,
    "product_clarity": 3 / CHECKLIST_TOTAL_POINTS,
    "product_education": 3 / CHECKLIST_TOTAL_POINTS,
    "discovery": 2 / CHECKLIST_TOTAL_POINTS,
    "checkout_ease": 3 / CHECKLIST_TOTAL_POINTS,
}

FORMULA_VERSION = "0.6.0-shopify-9groups"


def _normalize_present_codes(present_codes: list[str] | set[str] | tuple[str, ...]) -> set[str]:
    known = set(CHECKLIST_POINT_BY_CODE)
    return {code for code in present_codes if code in known}


def compute_checklist_score(
    present_codes: list[str] | set[str] | tuple[str, ...],
) -> Decimal:
    """Overall score = (present / N) × 100, equal marks per checklist point."""
    present = _normalize_present_codes(present_codes)
    raw = len(present) * 100 / CHECKLIST_TOTAL_POINTS
    return Decimal(str(round(raw, 2)))


def compute_group_scores(
    present_codes: list[str] | set[str] | tuple[str, ...],
) -> dict[str, float]:
    """Per-group score = (present_in_group / group_size) × 100."""
    present = _normalize_present_codes(present_codes)
    scores: dict[str, float] = {}
    for key in AUDIT_CATEGORY_KEYS:
        codes = group_point_codes(key)
        if not codes:
            scores[key] = 0.0
            continue
        hit = sum(1 for code in codes if code in present)
        scores[key] = round(hit * 100 / len(codes), 2)
    return scores


def compute_overall_score(category_scores: dict[str, float | None]) -> Decimal | None:
    present = {
        key: float(category_scores[key])
        for key in AUDIT_CATEGORY_KEYS
        if category_scores.get(key) is not None
    }
    if not present:
        return None

    weight_sum = sum(CATEGORY_WEIGHTS.get(key, 0.0) for key in present)
    if weight_sum <= 0:
        avg = sum(present.values()) / len(present)
        return Decimal(str(round(avg, 2)))

    weighted = sum(
        present[key] * (CATEGORY_WEIGHTS.get(key, 0.0) / weight_sum) for key in present
    )
    return Decimal(str(round(weighted, 2)))


def build_summary(
    category_scores: dict[str, float | None],
    findings: list[EngineFinding],
) -> tuple[str, list[str], list[str]]:
    scored = [
        (key, float(category_scores[key]))
        for key in AUDIT_CATEGORY_KEYS
        if category_scores.get(key) is not None
    ]
    if not scored:
        return ("No Shopify checklist groups produced scores for this scan.", [], [])

    overall = compute_overall_score(category_scores)
    parts = [
        f"{AUDIT_CATEGORY_LABELS.get(key, key)} {score:.0f}"
        for key, score in scored
    ]
    overall_txt = f"{float(overall):.0f}" if overall is not None else "—"
    summary = (
        f"Store scored {overall_txt}/100 on the Shopify conversion checklist "
        f"across {len(scored)} group{'s' if len(scored) != 1 else ''} "
        f"({', '.join(parts)}; {CHECKLIST_TOTAL_POINTS} equal-weight points)."
    )

    strengths: list[str] = []
    for key, score in scored:
        label = AUDIT_CATEGORY_LABELS.get(key, key)
        if score >= 80:
            strengths.append(f"{label} looks solid ({score:.0f}/100).")
        elif score >= 65 and len(strengths) < 3:
            strengths.append(f"{label} is acceptable ({score:.0f}/100).")

    weaknesses: list[str] = []
    for finding in findings:
        if finding.severity in {SEVERITY_HIGH, SEVERITY_MEDIUM}:
            weaknesses.append(finding.title)
        if len(weaknesses) >= 5:
            break
    if len(weaknesses) < 3:
        for key, score in sorted(scored, key=lambda item: item[1]):
            if score < 70:
                label = AUDIT_CATEGORY_LABELS.get(key, key)
                msg = f"{label} needs work ({score:.0f}/100)."
                if msg not in weaknesses:
                    weaknesses.append(msg)
            if len(weaknesses) >= 5:
                break

    return summary, strengths[:5], weaknesses[:5]
