from fastapi import APIRouter

from modules.health.service import build_health_payload

router = APIRouter(tags=["health"])


@router.get("/health")
def health_check() -> dict:
    return build_health_payload()
