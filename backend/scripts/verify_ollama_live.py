"""Live Ollama verify for Phase 7 explain layer.

Run from backend/:
  ..\\.venv\\Scripts\\python scripts\\verify_ollama_live.py
"""

from __future__ import annotations

import json
import sys
import time
from pathlib import Path
from types import SimpleNamespace
from uuid import uuid4

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from config.settings import get_settings
from modules.ai.ollama_client import chat_json, ollama_ping
from modules.ai.prompts import SYSTEM_PROMPT, build_user_prompt
from modules.ai.validator import parse_recommendations


def main() -> int:
    get_settings.cache_clear()
    settings = get_settings()
    print("settings:", {
        "enabled": settings.ollama_enabled,
        "model": settings.ollama_model,
        "base_url": settings.ollama_base_url,
        "timeout": settings.ollama_timeout_seconds,
    })
    ping = ollama_ping(settings)
    print("ping:", json.dumps(ping, indent=2))
    if not settings.ollama_enabled:
        print("FAIL: OLLAMA_ENABLED is false")
        return 1
    if ping.get("status") != "ok":
        print("FAIL: ollama ping not ok")
        return 1
    if not ping.get("model_present"):
        print("FAIL: configured model not present in ollama list")
        return 1

    pack = {
        "domain": "demo.myshopify.com",
        "url": "https://demo.myshopify.com",
        "overall_score": 42.86,
        "formula_version": "0.5.0-shopify-checklist",
        "category_scores": {
            "urgency": 20.0,
            "trust": 50.0,
            "pdp": 40.0,
            "site_cart": 50.0,
        },
        "summary": "Several high-impact conversion checklist points are missing.",
        "strengths": ["Reviews section present"],
        "weaknesses": ["No sticky ATC", "No low-stock urgency", "No product FAQ"],
        "findings": [
            {
                "category": "urgency",
                "code": "missing_sticky_atc",
                "severity": "high",
                "title": "Missing sticky Add to Cart",
                "detail": "Product page scroll does not keep ATC visible.",
                "checklist_code": "sticky_atc",
                "score_impact": -4.76,
            },
            {
                "category": "urgency",
                "code": "missing_low_stock",
                "severity": "high",
                "title": "Missing low-stock urgency",
                "detail": "No inventory urgency near ATC.",
                "checklist_code": "low_stock",
                "score_impact": -4.76,
            },
            {
                "category": "pdp",
                "code": "missing_product_faq",
                "severity": "medium",
                "title": "Missing product FAQ",
                "detail": "No FAQ accordion on PDP.",
                "checklist_code": "product_faq",
                "score_impact": -4.76,
            },
            {
                "category": "site_cart",
                "code": "missing_wishlist",
                "severity": "medium",
                "title": "Missing wishlist",
                "detail": "No save-to-wishlist control.",
                "checklist_code": "wishlist",
                "score_impact": -4.76,
            },
        ],
    }

    t0 = time.perf_counter()
    raw = chat_json(
        system=SYSTEM_PROMPT,
        user=build_user_prompt(pack),
        settings=settings,
    )
    elapsed = time.perf_counter() - t0
    print(f"latency_s={elapsed:.1f}")
    print("raw_preview:", (raw or "")[:500])

    items = parse_recommendations(raw)
    print(f"parsed_items={len(items)}")
    for i, item in enumerate(items, 1):
        print(f"  {i}. [{item.priority}] {item.checklist_code or '-'} | {item.title}")

    # Quality gates for "good enough" explain performance
    known = {"sticky_atc", "low_stock", "product_faq", "wishlist"}
    codes = {i.checklist_code for i in items if i.checklist_code}
    overlap = known & codes
    score_claims = [
        i for i in items
        if "score" in (i.detail + i.title).lower()
        and any(x in (i.detail + i.title).lower() for x in ("change", "increase", "boost", "raise", "+"))
    ]

    ok = True
    if len(items) < 2:
        print("FAIL: fewer than 2 tips")
        ok = False
    if len(overlap) < 2:
        print(f"FAIL: weak checklist grounding (overlap={overlap})")
        ok = False
    else:
        print(f"PASS: grounded codes={sorted(overlap)}")
    if score_claims:
        print("WARN: possible score-change wording:", [s.title for s in score_claims])
    if elapsed > settings.ollama_timeout_seconds:
        print("FAIL: slower than configured timeout")
        ok = False
    elif elapsed > 45:
        print("WARN: slow response (>45s)")

    print("RESULT:", "PASS" if ok else "FAIL")
    return 0 if ok else 2


if __name__ == "__main__":
    raise SystemExit(main())
