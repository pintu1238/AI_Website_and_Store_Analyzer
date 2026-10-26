"""Build Shopify checklist rows for category reports (Day 8+)."""

from __future__ import annotations

from typing import Any

from constants.findings import SHOPIFY_MISSING_PREFIX
from constants.shopify_checklist import CHECKLIST_POINTS, ChecklistPoint


def _checklist_code_from_finding(finding: Any) -> str | None:
    evidence = getattr(finding, "evidence", None)
    if isinstance(evidence, dict):
        code = evidence.get("checklist_code")
        if isinstance(code, str) and code:
            return code
    raw = getattr(finding, "code", None)
    if isinstance(raw, str) and raw.startswith(SHOPIFY_MISSING_PREFIX):
        return raw[len(SHOPIFY_MISSING_PREFIX) :]
    return None


def build_category_checklist(
    category: str,
    findings: list[Any],
) -> list[dict[str, Any]]:
    """Return present/absent rows for one Shopify group."""
    missing: dict[str, Any] = {}
    for finding in findings:
        code = _checklist_code_from_finding(finding)
        if code and code not in missing:
            missing[code] = finding

    rows: list[dict[str, Any]] = []
    for point in CHECKLIST_POINTS:
        if point.group != category:
            continue
        finding = missing.get(point.code)
        rows.append(_row_from_point(point, finding))
    return rows


def _row_from_point(point: ChecklistPoint, finding: Any | None) -> dict[str, Any]:
    if finding is None:
        return {
            "code": point.code,
            "label": point.label,
            "present": True,
            "description": point.description,
            "marks": float(point.marks),
            "finding_code": None,
            "detail": None,
        }
    return {
        "code": point.code,
        "label": point.label,
        "present": False,
        "description": point.description,
        "marks": float(point.marks),
        "finding_code": getattr(finding, "code", None),
        "detail": getattr(finding, "detail", None) or point.description,
    }
