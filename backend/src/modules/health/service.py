from datetime import datetime, timezone

from config.settings import get_settings
from db.session import check_database_connection
from modules.ai.ollama_client import ollama_ping


def build_health_payload(*, deep: bool = False) -> dict:
    """Fast by default. Pass deep=True to also probe Ollama (can take seconds)."""
    settings = get_settings()
    database_status = "ok"
    database_error: str | None = None

    try:
        check_database_connection()
    except Exception as exc:  # noqa: BLE001 - expose connection failures in health
        database_status = "error"
        database_error = str(exc)

    ollama = (
        ollama_ping(settings)
        if deep
        else {
            "status": "skipped",
            "enabled": bool(getattr(settings, "ollama_enabled", False)),
            "base_url": getattr(settings, "ollama_base_url", None),
            "configured_model": getattr(settings, "ollama_model", None),
            "models": [],
            "model_present": None,
        }
    )
    overall_status = "ok" if database_status == "ok" else "degraded"

    return {
        "status": overall_status,
        "service": "backend",
        "message": (
            "Frontend, backend, and database are connected successfully"
            if overall_status == "ok"
            else "Backend is up but database connection failed"
        ),
        "app_name": settings.app_name,
        "environment": settings.app_env,
        "database": {
            "status": database_status,
            "error": database_error,
        },
        "ollama": ollama,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
