from fastapi import FastAPI

from config.settings import get_settings
from modules.audits import models as audit_models  # noqa: F401
from modules.websites import models as website_models  # noqa: F401
from middlewares.cors import add_cors_middleware
from middlewares.login_rate_limit import LoginRateLimitMiddleware
from modules.auth.router import router as auth_router
from modules.health.router import router as health_router
from modules.websites.router import router as websites_router


def create_app() -> FastAPI:
    settings = get_settings()

    app = FastAPI(
        title=settings.app_name,
        version="0.1.0",
        docs_url="/docs",
        redoc_url="/redoc",
    )

    add_cors_middleware(app, settings)
    app.add_middleware(LoginRateLimitMiddleware)
    app.include_router(health_router)
    app.include_router(auth_router)
    app.include_router(websites_router)

    @app.get("/")
    def root() -> dict:
        return {
            "service": settings.app_name,
            "docs": "/docs",
            "health": "/health",
            "auth": {
                "register": "/auth/register",
                "login": "/auth/login",
                "refresh": "/auth/refresh",
                "logout": "/auth/logout",
                "me": "/auth/me",
            },
            "websites": {
                "create": "POST /websites",
                "list": "GET /websites",
                "detail": "GET /websites/{website_id}",
            },
        }

    return app


app = create_app()
