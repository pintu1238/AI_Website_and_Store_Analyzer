"""Prompts for Shopify checklist recommendations (explain only — no score changes)."""

from __future__ import annotations

import json
from typing import Any

SYSTEM_PROMPT = (
    "You are the Shopify Store Analyzer assistant. "
    "Official scores come only from the deterministic 21-point conversion checklist "
    "(sale urgency, stock pressure, buy bar, social proof, brand trust, "
    "product clarity, product education, discovery, checkout ease). "
    "Explain findings using provided evidence. Recommend practical Shopify theme/app fixes. "
    "Never invent SEO, Lighthouse, or Core Web Vitals numbers. "
    "Never change or override the official score. "
    "Respond with JSON only."
)


def build_user_prompt(pack: dict[str, Any]) -> str:
    return (
        "Given this store audit evidence pack, return JSON of the form:\n"
        '{"items":[{"title":"...","detail":"...","checklist_code":"low_stock|null",'
        '"priority":"high|medium|low"}]}\n'
        "Rules:\n"
        "- At most 8 items, prioritized by conversion impact.\n"
        "- Only reference checklist codes present in the pack findings when possible.\n"
        "- Do not invent metrics or claim the score changed.\n"
        "- detail must be actionable Shopify theme/app guidance.\n"
        "- title and detail use title case: capitalize major words; keep short words "
        "(a, an, the, of, on, in, or, for) lowercase except at the start.\n\n"
        f"AUDIT_PACK:\n{json.dumps(pack, ensure_ascii=False, indent=2)}"
    )
