from datetime import datetime, timezone

from fastapi import APIRouter

from app.core.config import get_settings
from app.db.session import check_database_connection

router = APIRouter(tags=["health"])


@router.get("/health")
def health_check() -> dict:
    settings = get_settings()
    database_status = "ok"
    database_error: str | None = None

    try:
        check_database_connection()
    except Exception as exc:  # noqa: BLE001 - surface connection failures in health
        database_status = "error"
        database_error = str(exc)

    overall_status = "ok" if database_status == "ok" else "degraded"

    payload = {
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
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
    return payload
