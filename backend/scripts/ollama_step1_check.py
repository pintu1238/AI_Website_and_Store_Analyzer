"""Step 1 smoke: settings + Ollama ping + JSON chat."""

from __future__ import annotations

import sys
from pathlib import Path

BACKEND_SRC = Path(__file__).resolve().parents[1] / "src"
sys.path.insert(0, str(BACKEND_SRC))

from config.settings import get_settings  # noqa: E402
from modules.ai.ollama_client import chat_json, ollama_ping  # noqa: E402
from modules.ai.validator import parse_recommendations  # noqa: E402


def main() -> None:
    get_settings.cache_clear()
    s = get_settings()
    print("enabled", s.ollama_enabled)
    print("model", s.ollama_model)
    print("timeout", s.ollama_timeout_seconds)
    assert s.ollama_enabled, "Set OLLAMA_ENABLED=true in backend/.env"
    assert s.ollama_model, "Set OLLAMA_MODEL"

    ping = ollama_ping(s)
    print("ping", ping)
    assert ping.get("status") == "ok", ping
    assert ping.get("model_present"), ping

    raw = chat_json(
        system=(
            "You are a Shopify conversion coach. Reply with JSON only matching "
            '{"items":[{"title":"...","detail":"...","priority":"high|medium|low",'
            '"checklist_code":"sticky_atc"}]}'
        ),
        user=(
            "Store missing sticky_atc. Return exactly 1 recommendation item "
            "for checklist_code sticky_atc."
        ),
        settings=s,
    )
    items = parse_recommendations(raw)
    print("items", len(items), items[0].title if items else None)
    assert items, f"parse failed raw={raw[:500]}"
    print("ollama_step1_ok")


if __name__ == "__main__":
    main()
