"""Day 14: run Shopify analyzer regression suite (Days 1–12 unit checks)."""

from __future__ import annotations

import runpy
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCRIPTS = [
    "day1_shopify_checklist_check.py",
    "day2_shopify_engines_check.py",
    "day3_shopify_crawl_check.py",
    "day4_5_detectors_check.py",
    "day6_7_detectors_check.py",
    "day8_api_contract_check.py",
    "day12_edge_cases_check.py",
]


def main() -> None:
    # Sanity: legacy engines must not exist
    engines = ROOT / "src" / "modules" / "engines"
    for name in (
        "seo.py",
        "performance.py",
        "accessibility.py",
        "security.py",
        "mobile.py",
        "content.py",
    ):
        path = engines / name
        if path.exists():
            raise SystemExit(f"legacy engine still present: {path}")

    for script in SCRIPTS:
        path = ROOT / "scripts" / script
        if not path.exists():
            raise SystemExit(f"missing script: {script}")
        print(f"--- {script} ---")
        runpy.run_path(str(path), run_name="__main__")

    print("day14 final verify OK", len(SCRIPTS), "scripts")


if __name__ == "__main__":
    main()
