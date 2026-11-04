from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from sqlalchemy.exc import OperationalError

from config.settings import get_settings
from modules.admin import models as admin_models  # noqa: F401
from modules.audits import models as audit_models  # noqa: F401
from modules.websites import models as website_models  # noqa: F401
from middlewares.cors import add_cors_middleware
from middlewares.login_rate_limit import LoginRateLimitMiddleware
from modules.admin.router import router as admin_router
from modules.audits.router import router as audits_router
from modules.auth.router import router as auth_router
from modules.health.router import router as health_router
from modules.view_store.router import router as view_store_router
from modules.websites.router import router as websites_router


def create_app() -> FastAPI:
    settings = get_settings()

    app = FastAPI(
        title=settings.app_name,
        version="0.1.0",
        docs_url="/docs",
        redoc_url="/redoc",
    )

    app.add_middleware(LoginRateLimitMiddleware)
    add_cors_middleware(app, settings)

    @app.exception_handler(OperationalError)
    async def database_operational_handler(
        _request: Request,
        _exc: OperationalError,
    ) -> JSONResponse:
        return JSONResponse(
            status_code=503,
            content={
                "detail": "Database is busy. Please retry in a few seconds.",
            },
        )

    app.include_router(health_router)
    app.include_router(auth_router)
    app.include_router(websites_router)
    app.include_router(audits_router)
    app.include_router(admin_router)
    app.include_router(view_store_router)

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
                "update": "PATCH /websites/{website_id}",
                "archive": "DELETE /websites/{website_id}",
                "start_audit": "POST /websites/{website_id}/audits",
            },
            "audits": {
                "list": "GET /audits",
                "detail": "GET /audits/{audit_id}",
                "pages": "GET /audits/{audit_id}/pages",
                "page_detail": "GET /audits/{audit_id}/pages/{page_id}",
                "findings": "GET /audits/{audit_id}/findings?category=",
                "recommendations": "GET /audits/{audit_id}/recommendations",
                "category": "GET /audits/{audit_id}/categories/{category}",
                "retry": "POST /audits/{audit_id}/retry",
                "cancel": "POST /audits/{audit_id}/cancel",
                "worker": "python run_worker.py (Redis + Celery)",
            },
            "view_store": {
                "velora_products": "GET /view-store/velora/products?collection=&category=&minPrice=&maxPrice=&sort=",
            },
            "ai": {
                "ollama_enabled": settings.ollama_enabled,
                "ollama_model": settings.ollama_model,
                "note": "Explain-only tips; official scores stay deterministic",
            },
            "security": {
                "url_ssrf": "normalize_public_url + DNS private-IP block on create/audit start",
                "url_dns_timeout_seconds": settings.url_dns_timeout_seconds,
                "url_max_redirects": settings.url_max_redirects,
            },
            "crawl": {
                "max_pages": settings.crawl_max_pages,
                "max_depth": settings.crawl_max_depth,
                "stub_mode": settings.crawl_stub_mode,
                "table": "audit_pages",
            },
        }

    return app


app = create_app()
