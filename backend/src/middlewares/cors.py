from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config.settings import Settings

_DEFAULT_DEV_ORIGINS = (
    "http://localhost:3000",
    "http://127.0.0.1:3000",
)


def _cors_origins(settings: Settings) -> list[str]:
    origins = {_normalize_origin(settings.frontend_origin), *_DEFAULT_DEV_ORIGINS}
    return sorted(origin for origin in origins if origin)


def _normalize_origin(value: str) -> str:
    return value.rstrip("/")


def add_cors_middleware(app: FastAPI, settings: Settings) -> None:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=_cors_origins(settings),
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
        expose_headers=["*"],
    )
