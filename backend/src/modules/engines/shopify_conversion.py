"""Shopify conversion checklist engines (Day 2+).

Day 2: stub detectors always return False (missing).
Day 4–7+: checklist points use real HTML detectors (incl. express_pay).
"""

from __future__ import annotations

from typing import Callable

from constants.findings import SEVERITY_MEDIUM
from constants.report import AUDIT_CATEGORY_KEYS
from constants.shopify_checklist import (
    CHECKLIST_POINT_BY_CODE,
    CHECKLIST_POINTS,
    group_point_codes,
)
from modules.audits.models import Audit, AuditPage
from modules.engines.base import EngineFinding, EngineResult
from modules.engines.detectors import ACTIVE_DETECTORS

DetectorFn = Callable[[Audit, list[AuditPage]], bool]


def missing_finding_code(checklist_code: str) -> str:
    return f"missing_{checklist_code}"


def _stub_missing(_audit: Audit, _pages: list[AuditPage]) -> bool:
    """Placeholder for checklist points without a real detector yet."""
    return False


# Start from stubs, overlay real detectors (Day 4–5 urgency + trust).
DETECTORS: dict[str, DetectorFn] = {
    point.code: _stub_missing for point in CHECKLIST_POINTS
}
DETECTORS.update(ACTIVE_DETECTORS)


def detect_present_codes(audit: Audit, pages: list[AuditPage]) -> set[str]:
    present: set[str] = set()
    for code, detector in DETECTORS.items():
        if detector(audit, pages):
            present.add(code)
    # Layer 2 — OR-merge Playwright behavior probes (attached once in run_engines).
    extra = getattr(audit, "_behavioral_present", None)
    if extra:
        present |= set(extra)
    return present


def _findings_for_group(
    category: str,
    present: set[str],
) -> list[EngineFinding]:
    findings: list[EngineFinding] = []
    for code in group_point_codes(category):
        if code in present:
            continue
        point = CHECKLIST_POINT_BY_CODE[code]
        findings.append(
            EngineFinding(
                category=category,
                code=missing_finding_code(code),
                severity=SEVERITY_MEDIUM,
                title=f"Missing: {point.label}",
                detail=point.description,
                evidence={
                    "checklist_code": code,
                    "present": False,
                    "group": category,
                },
                score_impact=float(point.marks),
            )
        )
    return findings


def score_group(category: str, present: set[str]) -> float:
    codes = group_point_codes(category)
    if not codes:
        return 0.0
    hit = sum(1 for code in codes if code in present)
    return round(hit * 100 / len(codes), 2)


class ShopifyGroupEngine:
    """One engine instance per checklist group (urgency / trust / pdp / cart)."""

    def __init__(self, category: str) -> None:
        if category not in AUDIT_CATEGORY_KEYS:
            raise ValueError(f"Unknown Shopify checklist group: {category}")
        self.category = category

    def run(self, audit: Audit, pages: list[AuditPage]) -> EngineResult:
        present = detect_present_codes(audit, pages)
        return EngineResult(
            category=self.category,
            score=score_group(self.category, present),
            findings=_findings_for_group(self.category, present),
        )


def shopify_engines() -> list[ShopifyGroupEngine]:
    return [ShopifyGroupEngine(key) for key in AUDIT_CATEGORY_KEYS]
