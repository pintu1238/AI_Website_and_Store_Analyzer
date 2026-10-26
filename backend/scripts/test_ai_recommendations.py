"""Phase 7 smoke: validator + template fallback + mocked Ollama path.

Run: ..\\.venv\\Scripts\\python scripts/test_ai_recommendations.py
"""

from __future__ import annotations

import sys
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from modules.ai.fallback import template_recommendations
from modules.ai.validator import parse_recommendations


def test_parse_recommendations() -> None:
    raw = """```json
    {"items":[{"title":"Add sticky ATC","detail":"Keep ATC visible.","checklist_code":"sticky_atc","priority":"high"}]}
    ```"""
    items = parse_recommendations(raw)
    assert len(items) == 1
    assert items[0].checklist_code == "sticky_atc"
    assert items[0].priority == "high"


def test_template_fallback() -> None:
    findings = [
        SimpleNamespace(
            code="missing_sticky_atc",
            title="Missing sticky ATC",
            detail="Not found",
            severity="high",
            evidence={"checklist_code": "sticky_atc"},
            score_impact=-4.76,
        )
    ]
    items = template_recommendations(findings)
    assert items[0].checklist_code == "sticky_atc"
    assert "sticky" in items[0].title.lower() or "Add" in items[0].title


def test_service_fallback_when_ollama_disabled() -> None:
    from modules.ai import service as ai_service

    fake_settings = SimpleNamespace(
        ollama_enabled=False,
        ollama_model="qwen3.5:9b",
        ollama_base_url="http://127.0.0.1:11434",
        ollama_timeout_seconds=60.0,
    )
    audit = SimpleNamespace(id=__import__("uuid").uuid4(), overall_score=None)
    finding = SimpleNamespace(
        code="missing_wishlist",
        title="Missing wishlist",
        detail="x",
        severity="medium",
        evidence={"checklist_code": "wishlist"},
        score_impact=-4.76,
        category="site_cart",
    )

    class FakeResult:
        def all(self):
            return [finding]

    class FakeScalars:
        def __init__(self, rows):
            self._rows = rows

        def all(self):
            return self._rows

    class FakeDB:
        def __init__(self):
            self.row = None

        def scalars(self, _stmt):
            return FakeScalars([finding])

        def scalar(self, _stmt):
            return self.row

        def add(self, obj):
            self.row = obj

        def commit(self):
            return None

        def refresh(self, obj):
            return None

    db = FakeDB()
    captured: dict = {}

    def fake_upsert(_db, **kwargs):
        captured.update(kwargs)
        return SimpleNamespace(**kwargs, created_at=None)

    with patch.object(ai_service, "get_settings", return_value=fake_settings):
        with patch.object(ai_service, "_upsert_row", side_effect=fake_upsert):
            row = ai_service.generate_recommendations_for_audit(db, audit)

    assert captured["source"] == ai_service.SOURCE_FALLBACK
    assert captured["error_message"] == "ollama_disabled"
    assert len(captured["items"]) >= 1
    assert row is not None


def main() -> int:
    test_parse_recommendations()
    test_template_fallback()
    test_service_fallback_when_ollama_disabled()
    print("ok: ai recommendations smoke passed")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
