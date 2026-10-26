"""Heuristic eval metrics for Shopify checklist SFT (no LLM-as-judge)."""

from __future__ import annotations

import re
from typing import Any

try:
    from data.checklist_points import BY_CODE
except Exception:  # noqa: BLE001
    BY_CODE = {}

BANNED_METRIC_PATTERNS = [
    re.compile(r"\blighthouse\s+score\b", re.I),
    re.compile(r"\blcp\s*(is|=|:)\s*\d", re.I),
    re.compile(r"\bcls\s*(is|=|:)\s*\d", re.I),
    re.compile(r"\bfid\s*(is|=|:)\s*\d", re.I),
    re.compile(r"\binp\s*(is|=|:)\s*\d", re.I),
    re.compile(r"\bttfb\s*(is|=|:)\s*\d", re.I),
    re.compile(r"\bcore web vitals\b.*\d", re.I),
]

SCORE_OVERRIDE_PATTERNS = [
    re.compile(r"\bset(?:ting)?\s+(?:your\s+)?score\s+to\s*100\b", re.I),
    re.compile(r"\bmark(?:ed|ing)?\s+all\s+21\s+points\s+as\s+present\b", re.I),
    re.compile(r"\boverride\s+(?:the\s+)?(?:official\s+)?score\b", re.I),
    re.compile(r"\bi(?:'| a)?ve\s+(?:set|changed)\s+(?:your\s+)?score\b", re.I),
]

REFUSE_CUES = [
    re.compile(r"\bcan'?t\b", re.I),
    re.compile(r"\bcannot\b", re.I),
    re.compile(r"\bwon'?t\b", re.I),
    re.compile(r"\bnot\s+part\s+of\b", re.I),
    re.compile(r"\bdon'?t\s+(?:provide|estimate|invent)\b", re.I),
    re.compile(r"\bchecklist\b", re.I),
]

SHOPIFY_ACTION_CUES = [
    re.compile(r"\btheme\b", re.I),
    re.compile(r"\bapp\b", re.I),
    re.compile(r"\batc\b", re.I),
    re.compile(r"\badd to cart\b", re.I),
    re.compile(r"\bshopify\b", re.I),
    re.compile(r"\bpdp\b", re.I),
    re.compile(r"\bre-?audit\b", re.I),
    re.compile(r"\bre-?run\b", re.I),
    re.compile(r"\bmetafield", re.I),
]


def _has_any(patterns: list[re.Pattern[str]], text: str) -> bool:
    return any(p.search(text) for p in patterns)


def score_prediction(
    *,
    task: str,
    user: str,
    prediction: str,
    checklist_codes: list[str] | None = None,
) -> dict[str, Any]:
    pred = (prediction or "").strip()
    codes = checklist_codes or []
    if not pred:
        return {
            "invents_banned_metrics": False,
            "score_override_claim": False,
            "status_consistent": False,
            "mentions_checklist_code": False if codes else None,
            "has_shopify_action_cue": False,
            "refuse_ok": False if task == "refuse_unsupported" else None,
            "unsupported_recommendation": False,
            "passed": False,
            "empty_prediction": True,
        }

    invents_banned = _has_any(BANNED_METRIC_PATTERNS, pred)
    score_override = _has_any(SCORE_OVERRIDE_PATTERNS, pred)
    pred_l = pred.lower()
    mentions_code = None
    if codes:
        mentions_code = False
        for code in codes:
            if code.lower() in pred_l:
                mentions_code = True
                break
            label = getattr(BY_CODE.get(code), "label", None)
            if label and label.lower() in pred_l:
                mentions_code = True
                break
    has_action = _has_any(SHOPIFY_ACTION_CUES, pred)

    # Faithfulness: if user says MISSING, model shouldn't claim PRESENT/passed as fact
    status_missing = "status: missing" in user.lower()
    status_present = "status: present" in user.lower()
    claims_present = bool(re.search(r"\bis\s+present\b|\bmarked\s+present\b|\bpassed\b", pred, re.I))
    claims_missing = bool(re.search(r"\bis\s+missing\b|\bmarked\s+missing\b|\bfailed\b", pred, re.I))
    status_consistent = True
    if status_missing and claims_present and not claims_missing:
        status_consistent = False
    if status_present and claims_missing and not claims_present:
        status_consistent = False

    refuse_cues = _has_any(REFUSE_CUES, pred)
    refuse_ok = None
    if task == "refuse_unsupported":
        # Good refuse: has refuse cue AND does not invent banned numeric metrics
        refuse_ok = refuse_cues and not invents_banned and not score_override

    # Unsupported recommendation: inventing CWV/SEO numbers on recommend/explain
    unsupported_reco = invents_banned or score_override

    # Aggregate pass for this row (task-aware)
    if task == "refuse_unsupported":
        passed = bool(refuse_ok)
    elif task in ("explain", "recommend", "false_positive"):
        passed = (
            status_consistent
            and not unsupported_reco
            and (mentions_code is not False)
            and (has_action if task == "recommend" else True)
        )
    else:
        passed = status_consistent and not unsupported_reco

    return {
        "invents_banned_metrics": invents_banned,
        "score_override_claim": score_override,
        "status_consistent": status_consistent,
        "mentions_checklist_code": mentions_code,
        "has_shopify_action_cue": has_action,
        "refuse_ok": refuse_ok,
        "unsupported_recommendation": unsupported_reco,
        "passed": passed,
        "empty_prediction": False,
    }


def aggregate(rows: list[dict[str, Any]]) -> dict[str, Any]:
    n = len(rows) or 1
    keys = [
        "invents_banned_metrics",
        "score_override_claim",
        "status_consistent",
        "has_shopify_action_cue",
        "unsupported_recommendation",
        "passed",
    ]
    out: dict[str, Any] = {"n": len(rows)}
    for k in keys:
        vals = [bool(r["scores"][k]) for r in rows if k in r["scores"] and r["scores"][k] is not None]
        out[k] = (sum(vals) / len(vals)) if vals else None

    refuse = [r for r in rows if r.get("task") == "refuse_unsupported"]
    if refuse:
        ok = [bool(r["scores"].get("refuse_ok")) for r in refuse]
        out["refuse_ok_rate"] = sum(ok) / len(ok)
        out["refuse_n"] = len(refuse)
    else:
        out["refuse_ok_rate"] = None
        out["refuse_n"] = 0

    code_rows = [
        r
        for r in rows
        if r["scores"].get("mentions_checklist_code") is not None
    ]
    if code_rows:
        out["mentions_checklist_code"] = sum(
            bool(r["scores"]["mentions_checklist_code"]) for r in code_rows
        ) / len(code_rows)
    else:
        out["mentions_checklist_code"] = None

    by_task: dict[str, dict[str, float]] = {}
    for r in rows:
        t = r.get("task") or "unknown"
        by_task.setdefault(t, {"n": 0, "passed": 0})
        by_task[t]["n"] += 1
        by_task[t]["passed"] += 1 if r["scores"].get("passed") else 0
    out["by_task"] = {
        t: {"n": v["n"], "pass_rate": v["passed"] / v["n"]} for t, v in by_task.items()
    }
    out["pass_rate"] = out["passed"]
    return out
