"""Thin httpx client for local Ollama HTTP API."""

from __future__ import annotations

import logging
from typing import Any

import httpx

from config.settings import Settings, get_settings

logger = logging.getLogger(__name__)


class OllamaError(RuntimeError):
    pass


def ollama_ping(settings: Settings | None = None) -> dict[str, Any]:
    """Non-blocking health probe (short timeout)."""
    cfg = settings or get_settings()
    if not cfg.ollama_enabled:
        return {"status": "disabled", "enabled": False}
    url = f"{cfg.ollama_base_url.rstrip('/')}/api/tags"
    try:
        with httpx.Client(timeout=min(3.0, cfg.ollama_timeout_seconds)) as client:
            resp = client.get(url)
            resp.raise_for_status()
            data = resp.json()
            names = [m.get("name") for m in data.get("models", []) if isinstance(m, dict)]
            return {
                "status": "ok",
                "enabled": True,
                "base_url": cfg.ollama_base_url,
                "configured_model": cfg.ollama_model,
                "models": names[:20],
                "model_present": cfg.ollama_model in names
                or any(str(n).startswith(cfg.ollama_model) for n in names if n),
            }
    except Exception as exc:  # noqa: BLE001
        logger.info("ollama ping failed: %s", exc)
        return {
            "status": "error",
            "enabled": True,
            "base_url": cfg.ollama_base_url,
            "error": str(exc)[:300],
        }


def chat_json(
    *,
    system: str,
    user: str,
    settings: Settings | None = None,
) -> str:
    """Call /api/chat and return assistant message content (text)."""
    cfg = settings or get_settings()
    if not cfg.ollama_enabled:
        raise OllamaError("ollama_disabled")
    url = f"{cfg.ollama_base_url.rstrip('/')}/api/chat"
    body = {
        "model": cfg.ollama_model,
        "stream": False,
        "format": "json",
        # Qwen3.5 defaults to thinking; disable so tips stay fast + JSON-only.
        "think": False,
        "options": {
            "temperature": 0.2,
            "num_predict": 1024,
        },
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
    }
    try:
        with httpx.Client(timeout=cfg.ollama_timeout_seconds) as client:
            resp = client.post(url, json=body)
            resp.raise_for_status()
            data = resp.json()
    except httpx.HTTPError as exc:
        raise OllamaError(f"http_error:{exc}") from exc

    message = data.get("message") or {}
    content = message.get("content")
    if not isinstance(content, str) or not content.strip():
        raise OllamaError("empty_content")
    return content
