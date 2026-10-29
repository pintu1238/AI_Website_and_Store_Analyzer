from fastapi import APIRouter, Query

from modules.health.service import build_health_payload

router = APIRouter(tags=["health"])


@router.get("/health")
def health_check(deep: bool = Query(default=False)) -> dict:
    """Liveness/readiness. Use ?deep=1 to include Ollama probe."""
    return build_health_payload(deep=deep)


@router.get("/health/live")
def health_live() -> dict:
    """Ultra-light probe — no DB / Ollama (for UI badges)."""
    return {"status": "ok", "service": "backend"}
