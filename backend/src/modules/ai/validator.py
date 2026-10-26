"""Parse and validate Ollama recommendation JSON."""

from __future__ import annotations

import json
import re
from typing import Any

from modules.ai.schemas import OllamaRecommendationsPayload, RecommendationItem

_FENCE_RE = re.compile(r"```(?:json)?\s*([\s\S]*?)```", re.IGNORECASE)


def extract_json_object(text: str) -> dict[str, Any]:
    raw = (text or "").strip()
    if not raw:
        raise ValueError("empty_model_response")
    fence = _FENCE_RE.search(raw)
    if fence:
        raw = fence.group(1).strip()
    start = raw.find("{")
    end = raw.rfind("}")
    if start < 0 or end <= start:
        raise ValueError("no_json_object")
    return json.loads(raw[start : end + 1])


def parse_recommendations(text: str) -> list[RecommendationItem]:
    data = extract_json_object(text)
    payload = OllamaRecommendationsPayload.model_validate(data)
    # Drop empty titles defensively
    return [item for item in payload.items if item.title.strip() and item.detail.strip()]
