"""Day 8: Shopify category API contract + engine→checklist wiring (unit/smoke)."""

from __future__ import annotations

import json
import sys
import uuid
import urllib.error
import urllib.request
from pathlib import Path
from types import SimpleNamespace

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from constants.report import AUDIT_CATEGORY_KEYS, AUDIT_CATEGORY_LABELS  # noqa: E402
from constants.shopify_checklist import group_point_codes  # noqa: E402
from modules.audits.checklist import build_category_checklist  # noqa: E402
from modules.engines.runner import default_engines  # noqa: E402
from modules.engines.scoring import (  # noqa: E402
    CATEGORY_WEIGHTS,
    FORMULA_VERSION,
    compute_overall_score,
)

# Minimal rich fixture (subset) — empty path still validates missing_* codes
EMPTY = "<html><body><h1>Plain</h1></body></html>"
API = "http://127.0.0.1:8000"


def _page(url: str, page_type: str, html: str, depth: int = 0) -> SimpleNamespace:
    return SimpleNamespace(
        id=uuid.uuid4(),
        url=url,
        normalized_url=url,
        title="Demo",
        status="fetched",
        depth=depth,
        page_type=page_type,
        html_storage_key=None,
        html_excerpt=html,
    )


def _unit() -> None:
    assert list(AUDIT_CATEGORY_KEYS) == [
        "sale_urgency",
        "stock_pressure",
        "buy_bar",
        "social_proof",
        "brand_trust",
        "product_clarity",
        "product_education",
        "discovery",
        "checkout_ease",
    ]
    assert set(CATEGORY_WEIGHTS) == set(AUDIT_CATEGORY_KEYS)
    assert abs(sum(CATEGORY_WEIGHTS[k] for k in AUDIT_CATEGORY_KEYS) - 1.0) < 1e-9
    assert FORMULA_VERSION.startswith("0.6.0-shopify-9groups")

    audit = SimpleNamespace(id=uuid.uuid4())
    pages = [
        _page("https://shop.example.com/", "home", EMPTY),
        _page("https://shop.example.com/products/x", "product", EMPTY, 1),
        _page("https://shop.example.com/cart", "cart", EMPTY, 1),
    ]

    scores: dict[str, float | None] = {}
    all_findings = []
    for engine in default_engines():
        result = engine.run(audit, pages)  # type: ignore[arg-type]
        scores[result.category] = result.score
        all_findings.extend(result.findings)
        codes = group_point_codes(result.category)
        checklist = build_category_checklist(result.category, result.findings)
        assert len(checklist) == len(codes), (result.category, len(checklist))
        assert all(row["present"] is False for row in checklist)
        assert all(
            (row["finding_code"] or "").startswith("missing_") for row in checklist
        )
        assert {row["code"] for row in checklist} == set(codes)

    assert len(all_findings) == 23
    assert all(float(scores[k] or 0) == 0 for k in AUDIT_CATEGORY_KEYS)
    overall = compute_overall_score(scores)
    assert overall is not None and float(overall) == 0.0

    # Labels used by API
    for key in AUDIT_CATEGORY_KEYS:
        assert key in AUDIT_CATEGORY_LABELS

    print(
        "day8 unit OK",
        "categories",
        list(AUDIT_CATEGORY_KEYS),
        "findings",
        len(all_findings),
        "formula",
        FORMULA_VERSION,
    )


def _try_live_api() -> None:
    try:
        with urllib.request.urlopen(API + "/health", timeout=2) as resp:
            raw = resp.read().decode()
            data = json.loads(raw) if raw else {}
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError):
        print("day8 live API skipped (server not reachable)")
        return
    status = data.get("status") or data.get("ok")
    print("day8 live API health OK", status)


def main() -> None:
    _unit()
    _try_live_api()


if __name__ == "__main__":
    main()
