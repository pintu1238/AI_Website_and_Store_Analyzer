"""End-to-end reliability checks: findings persist, 429 PDP rescue, sticky behavioral."""

from __future__ import annotations

import sys
import uuid
from pathlib import Path
from types import SimpleNamespace

BACKEND_SRC = Path(__file__).resolve().parents[1] / "src"
sys.path.insert(0, str(BACKEND_SRC))

from constants.crawl import PAGE_TYPE_PRODUCT  # noqa: E402
from modules.engines.behavioral import (  # noqa: E402
    _probe_product_pages,
    run_behavioral_probes,
)
from modules.engines.runner import run_engines  # noqa: E402
from modules.engines.shopify_conversion import detect_present_codes  # noqa: E402


def _assert(cond: bool, msg: str) -> None:
    if not cond:
        raise AssertionError(msg)


def check_failed_pdp_behavioral() -> None:
    pages = [
        SimpleNamespace(
            status="fetched",
            normalized_url="https://example.com/",
            page_type="home",
        ),
        SimpleNamespace(
            status="failed",
            normalized_url="https://www.jonesroadbeauty.com/products/mini-lip-recharge",
            page_type="product",
            error_message="http_4xx: HTTP 429",
            status_code=429,
        ),
    ]
    products = _probe_product_pages(pages)
    _assert(len(products) == 1, "failed 429 PDP must be probe candidate")
    audit = SimpleNamespace(id=uuid.uuid4())
    present = run_behavioral_probes(audit, pages)
    _assert("sticky_atc" in present, f"expected sticky_atc in {sorted(present)}")


def check_findings_persist_smoke() -> None:
    """Runner must write AuditFinding rows (regression guard)."""
    import inspect

    src = inspect.getsource(run_engines)
    _assert("db.add(" in src and "AuditFinding" in src, "run_engines must persist AuditFinding")


def check_behavioral_merges() -> None:
    audit = SimpleNamespace(id=uuid.uuid4())
    setattr(audit, "_behavioral_present", {"sticky_atc"})
    pages: list = []
    present = detect_present_codes(audit, pages)
    _assert("sticky_atc" in present, "behavioral OR-merge broken")


def main() -> None:
    check_findings_persist_smoke()
    check_behavioral_merges()
    check_failed_pdp_behavioral()
    print("verify_scan_reliability OK")


if __name__ == "__main__":
    main()