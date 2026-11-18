"""Day 1: Shopify checklist constants + checklist scoring contract (unit)."""

from __future__ import annotations

import sys
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from constants.report import (  # noqa: E402
    AUDIT_CATEGORY_KEYS,
    AUDIT_CATEGORY_LABELS,
)
from constants.shopify_checklist import (  # noqa: E402
    CHECKLIST_GROUPS,
    CHECKLIST_POINT_BY_CODE,
    CHECKLIST_POINTS,
    CHECKLIST_TOTAL_POINTS,
    POINTS_PER_ITEM,
    group_point_codes,
)
from modules.engines.scoring import (  # noqa: E402
    CATEGORY_WEIGHTS,
    FORMULA_VERSION,
    compute_checklist_score,
    compute_group_scores,
    compute_overall_score,
)


def main() -> None:
    n = CHECKLIST_TOTAL_POINTS
    assert n == 23, n
    assert len(CHECKLIST_POINTS) == n, len(CHECKLIST_POINTS)
    assert abs(POINTS_PER_ITEM - (100 / n)) < 1e-9
    assert "express_pay" in CHECKLIST_POINT_BY_CODE
    assert "photo_reviews" in CHECKLIST_POINT_BY_CODE

    codes = [p.code for p in CHECKLIST_POINTS]
    assert len(codes) == len(set(codes)), "duplicate checklist codes"

    for point in CHECKLIST_POINTS:
        assert point.code in CHECKLIST_POINT_BY_CODE
        assert point.group in CHECKLIST_GROUPS
        assert point.marks == POINTS_PER_ITEM

    assert AUDIT_CATEGORY_KEYS == (
        "sale_urgency",
        "stock_pressure",
        "buy_bar",
        "social_proof",
        "brand_trust",
        "product_clarity",
        "product_education",
        "discovery",
        "checkout_ease",
    )
    for key in AUDIT_CATEGORY_KEYS:
        assert key in AUDIT_CATEGORY_LABELS
        assert key in CATEGORY_WEIGHTS

    weight_sum = sum(CATEGORY_WEIGHTS[k] for k in AUDIT_CATEGORY_KEYS)
    assert abs(weight_sum - 1.0) < 1e-9, weight_sum

    # Point counts drive category weights: 2, 2, 1, 4, 3, 3, 3, 2, 3
    assert len(group_point_codes("sale_urgency")) == 2
    assert len(group_point_codes("stock_pressure")) == 2
    assert len(group_point_codes("buy_bar")) == 1
    assert len(group_point_codes("social_proof")) == 4
    assert len(group_point_codes("brand_trust")) == 3
    assert len(group_point_codes("product_clarity")) == 3
    assert len(group_point_codes("product_education")) == 3
    assert len(group_point_codes("discovery")) == 2
    assert len(group_point_codes("checkout_ease")) == 3
    assert abs(CATEGORY_WEIGHTS["sale_urgency"] - 2 / n) < 1e-9
    assert abs(CATEGORY_WEIGHTS["social_proof"] - 4 / n) < 1e-9
    assert abs(CATEGORY_WEIGHTS["checkout_ease"] - 3 / n) < 1e-9

    none_score = compute_checklist_score([])
    assert none_score == Decimal("0.00"), none_score

    all_codes = [p.code for p in CHECKLIST_POINTS]
    full = compute_checklist_score(all_codes)
    assert full == Decimal("100.00"), full

    fifteen = compute_checklist_score(all_codes[:15])
    expected_fifteen = Decimal(str(round(15 * 100 / n, 2)))
    assert fifteen == expected_fifteen, (fifteen, expected_fifteen)

    groups = compute_group_scores(all_codes[:5])  # first 5 points by list order
    assert set(groups.keys()) == set(AUDIT_CATEGORY_KEYS)
    for key, value in groups.items():
        assert 0.0 <= value <= 100.0, (key, value)

    overall_from_groups = compute_overall_score(groups)
    overall_direct = compute_checklist_score(all_codes[:5])
    assert overall_from_groups is not None
    # Weighted group overall vs direct present/23 can differ slightly by group fill.
    assert abs(float(overall_from_groups) - float(overall_direct)) < 25.0, (
        overall_from_groups,
        overall_direct,
    )

    assert FORMULA_VERSION.startswith("0.6."), FORMULA_VERSION
    print(
        "day1 shopify checklist OK",
        "points",
        CHECKLIST_TOTAL_POINTS,
        "15/" + str(n),
        float(fifteen),
        "formula",
        FORMULA_VERSION,
    )


if __name__ == "__main__":
    main()
