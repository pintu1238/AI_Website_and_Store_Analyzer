"""Day 2: Shopify engines in runner + 21 stub detectors (all missing → score 0)."""

from __future__ import annotations

import sys
import uuid
from pathlib import Path
from types import SimpleNamespace

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from constants.report import AUDIT_CATEGORY_KEYS  # noqa: E402
from constants.shopify_checklist import (  # noqa: E402
    CHECKLIST_POINTS,
    CHECKLIST_TOTAL_POINTS,
    group_point_codes,
)
from modules.engines.runner import default_engines  # noqa: E402
from modules.engines.scoring import (  # noqa: E402
    FORMULA_VERSION,
    compute_checklist_score,
    compute_overall_score,
)
from modules.engines.shopify_conversion import (  # noqa: E402
    DETECTORS,
    detect_present_codes,
    missing_finding_code,
)


def main() -> None:
    engines = default_engines()
    cats = [e.category for e in engines]
    assert cats == list(AUDIT_CATEGORY_KEYS), cats
    assert set(cats) == {"urgency", "trust", "pdp", "cart"}
    assert len(engines) == 4

    # Old SEO stack must not be the default path anymore
    assert "seo" not in cats
    assert "performance" not in cats

    assert len(DETECTORS) == CHECKLIST_TOTAL_POINTS == 23
    assert set(DETECTORS) == {p.code for p in CHECKLIST_POINTS}

    audit = SimpleNamespace(id=uuid.uuid4())
    page = SimpleNamespace(
        id=uuid.uuid4(),
        url="https://example-store.myshopify.com/products/demo",
        title="Demo",
        status="fetched",
        depth=0,
        html_storage_key=None,
        html_excerpt="<html><body><h1>Demo product</h1></body></html>",
    )

    # Day 2 stubs: nothing detected yet
    present = detect_present_codes(audit, [page])  # type: ignore[arg-type]
    assert present == set(), present
    assert compute_checklist_score(present) == 0

    scores: dict[str, float | None] = {}
    all_findings = []
    for engine in engines:
        result = engine.run(audit, [page])  # type: ignore[arg-type]
        assert result.category == engine.category
        assert result.score == 0.0, (result.category, result.score)
        scores[result.category] = result.score
        all_findings.extend(result.findings)

        expected_codes = group_point_codes(result.category)
        got = {f.evidence.get("checklist_code") for f in result.findings if f.evidence}
        assert got == set(expected_codes), (result.category, got)
        for finding in result.findings:
            code = finding.evidence["checklist_code"]
            assert finding.code == missing_finding_code(code)
            assert finding.evidence.get("present") is False

    assert len(all_findings) == CHECKLIST_TOTAL_POINTS, len(all_findings)
    overall = compute_overall_score(scores)
    assert overall is not None and float(overall) == 0.0, overall
    assert FORMULA_VERSION.startswith("0.5."), FORMULA_VERSION

    # Wiring check: flip one stub → group score moves off zero
    from modules.engines import shopify_conversion as sc

    original = sc.DETECTORS["sticky_atc"]
    sc.DETECTORS["sticky_atc"] = lambda _a, _p: True
    try:
        urgency = next(e for e in engines if e.category == "urgency")
        partial = urgency.run(audit, [page])  # type: ignore[arg-type]
        assert partial.score == round(100 / 5, 2), partial.score
        assert all(
            f.evidence.get("checklist_code") != "sticky_atc" for f in partial.findings
        )
        assert len(partial.findings) == 4
    finally:
        sc.DETECTORS["sticky_atc"] = original

    # Empty crawl still scores (all missing), never None
    empty = engines[0].run(audit, [])  # type: ignore[arg-type]
    assert empty.score == 0.0
    assert len(empty.findings) == len(group_point_codes(engines[0].category))

    print(
        "day2 shopify engines OK",
        "engines",
        cats,
        "findings",
        len(all_findings),
        "overall",
        float(overall),
        "formula",
        FORMULA_VERSION,
    )


if __name__ == "__main__":
    main()
