from fastapi import FastAPI

from config.settings import get_settings
from middlewares.cors import add_cors_middleware
from modules.auth.router import router as auth_router
from modules.health.router import router as health_router


def create_app() -> FastAPI:
    settings = get_settings()

    app = FastAPI(
        title=settings.app_name,
        version="0.1.0",
        docs_url="/docs",
        redoc_url="/redoc",
    )

    add_cors_middleware(app, settings)
    app.include_router(health_router)
    app.include_router(auth_router)

    @app.get("/")
    def root() -> dict:
        return {
            "service": settings.app_name,
            "docs": "/docs",
            "health": "/health",
            "auth": {
                "register": "/auth/register",
                "login": "/auth/login",
                "me": "/auth/me",
            },
        }

    return app


app = create_app()
