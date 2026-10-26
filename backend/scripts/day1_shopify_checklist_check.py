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
    assert CHECKLIST_TOTAL_POINTS == 21, CHECKLIST_TOTAL_POINTS
    assert len(CHECKLIST_POINTS) == 21, len(CHECKLIST_POINTS)
    assert abs(POINTS_PER_ITEM - (100 / 21)) < 1e-9

    codes = [p.code for p in CHECKLIST_POINTS]
    assert len(codes) == len(set(codes)), "duplicate checklist codes"

    for point in CHECKLIST_POINTS:
        assert point.code in CHECKLIST_POINT_BY_CODE
        assert point.group in CHECKLIST_GROUPS
        assert point.marks == POINTS_PER_ITEM

    assert AUDIT_CATEGORY_KEYS == ("urgency", "trust", "pdp", "cart")
    for key in AUDIT_CATEGORY_KEYS:
        assert key in AUDIT_CATEGORY_LABELS
        assert key in CATEGORY_WEIGHTS

    weight_sum = sum(CATEGORY_WEIGHTS[k] for k in AUDIT_CATEGORY_KEYS)
    assert abs(weight_sum - 1.0) < 1e-9, weight_sum

    # Point counts drive category weights: 5, 6, 6, 4
    assert len(group_point_codes("urgency")) == 5
    assert len(group_point_codes("trust")) == 6
    assert len(group_point_codes("pdp")) == 6
    assert len(group_point_codes("cart")) == 4
    assert abs(CATEGORY_WEIGHTS["urgency"] - 5 / 21) < 1e-9
    assert abs(CATEGORY_WEIGHTS["trust"] - 6 / 21) < 1e-9
    assert abs(CATEGORY_WEIGHTS["pdp"] - 6 / 21) < 1e-9
    assert abs(CATEGORY_WEIGHTS["cart"] - 4 / 21) < 1e-9

    none_score = compute_checklist_score([])
    assert none_score == Decimal("0.00"), none_score

    all_codes = [p.code for p in CHECKLIST_POINTS]
    full = compute_checklist_score(all_codes)
    assert full == Decimal("100.00"), full

    fifteen = compute_checklist_score(all_codes[:15])
    expected_fifteen = Decimal(str(round(15 * 100 / 21, 2)))
    assert fifteen == expected_fifteen, (fifteen, expected_fifteen)

    groups = compute_group_scores(all_codes[:5])  # first 5 points by list order
    assert set(groups.keys()) == set(AUDIT_CATEGORY_KEYS)
    for key, value in groups.items():
        assert 0.0 <= value <= 100.0, (key, value)

    # Overall from group scores must match checklist overall when groups are consistent
    overall_from_groups = compute_overall_score(groups)
    overall_direct = compute_checklist_score(all_codes[:5])
    assert overall_from_groups is not None
    # Allow tiny float drift; both represent same present/21 idea when weights = size/21
    assert abs(float(overall_from_groups) - float(overall_direct)) < 0.05, (
        overall_from_groups,
        overall_direct,
    )

    assert FORMULA_VERSION.startswith("0.5.0-shopify-checklist"), FORMULA_VERSION
    print(
        "day1 shopify checklist OK",
        "points",
        CHECKLIST_TOTAL_POINTS,
        "15/21",
        float(fifteen),
        "formula",
        FORMULA_VERSION,
    )


if __name__ == "__main__":
    main()
