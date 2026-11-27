from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_ROOT = Path(__file__).resolve().parents[2]
ENV_FILE = BACKEND_ROOT / ".env"


def resolve_supabase_database_url(database_url: str) -> str:
    """
    Supabase session pooler (:5432) caps concurrent clients (~15). Dev + NullPool
    opens a connection per request and quickly hits EMAXCONNSESSION. Prefer the
    transaction pooler (:6543) for API workloads.
    """
    if "pooler.supabase.com" not in database_url.lower():
        return database_url
    if ":6543" in database_url:
        return database_url
    if ":5432" in database_url:
        return database_url.replace(":5432", ":6543", 1)
    return database_url


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(ENV_FILE),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "Shopify Store Analyzer API"
    app_env: str = "development"
    api_host: str = "0.0.0.0"
    api_port: int = 8000
    # Railway/Render inject PORT; prefer it in production start scripts.
    port: int | None = None
    frontend_origin: str = "http://localhost:3000"
    database_url: str
    # True = new DB connection every request (serverless). False = keep a small pool
    # so FastAPI refresh/navigation stays fast against Supabase transaction pooler.
    database_null_pool: bool = False
    database_pool_size: int = 5
    database_max_overflow: int = 5
    # Supabase: session pooler :5432 caps clients; transaction :6543 is safer for APIs.
    database_transaction_pooler: bool = True
    jwt_secret: str = "change-me-in-production"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60
    refresh_token_expire_days: int = 14
    # Day 1 auth — Google OAuth (optional until credentials are configured).
    google_client_id: str | None = None
    google_client_secret: str | None = None
    google_redirect_uri: str | None = None
    # Day 1 auth — SMTP for password reset / transactional email.
    smtp_host: str | None = None
    smtp_port: int = 465
    smtp_secure: bool = True
    smtp_user: str | None = None
    smtp_pass: str | None = None
    smtp_from: str | None = None
    # Default 6380: local tporadowski Redis 5 (winget Redis 3 service often owns 6379).
    redis_url: str = "redis://localhost:6380/0"
    celery_broker_url: str | None = None
    celery_result_backend: str | None = None
    # Day 9 SSRF / fetch safety (also used by future crawl).
    url_dns_timeout_seconds: float = 3.0
    url_request_timeout_seconds: float = 20.0
    url_max_redirects: int = 5
    # Day 11 crawl limits (real fetch arrives Day 12+).
    crawl_max_pages: int = 40
    crawl_max_depth: int = 12
    crawl_concurrency: int = 2
    # Day 11 stub; Day 12+ should keep false for real HTTP crawl.
    crawl_stub_mode: bool = False
    # Day 14 local HTML storage (relative to backend/ unless absolute).
    crawl_storage_dir: str = "storage"
    crawl_html_max_bytes: int = 1_500_000
    crawl_excerpt_max_chars: int = 50_000
    # Day 15 sitemap candidate cap (crawl still limited by crawl_max_pages).
    crawl_sitemap_max_urls: int = 8
    # How many successful product pages to fetch (candidates may be higher).
    crawl_max_product_pages: int = 1
    # Soft crawl: short gap between requests (long delays freeze UI at ~28%).
    crawl_request_delay_seconds: float = 0.25
    # Hard wall-clock budget for the HTTP crawl loop (excludes engines).
    # Shopify storefronts often need 15–25s for homepage alone — keep headroom
    # for ≥1 PDP + cart after home (see coverage extension in crawl service).
    crawl_max_seconds: float = 180.0
    # Extra seconds reserved for PDP + cart after homepage succeeds.
    crawl_coverage_seconds: float = 45.0

    # Day 16 Playwright screenshots — enabled for visual evidence in audits.
    crawl_screenshots_enabled: bool = True
    crawl_screenshot_width: int = 1440
    crawl_screenshot_height: int = 900
    # Layer 2 — Playwright behavior probes (sticky/FAQ/wallets/reviews). Non-fatal.
    crawl_behavioral_probes_enabled: bool = True
    crawl_behavioral_timeout_ms: int = 20000
    crawl_behavioral_max_pages: int = 3
    crawl_behavioral_settle_ms: int = 1200
    # When httpx PDP fetches get 429, try one Playwright rescue before engines.
    crawl_playwright_rescue_enabled: bool = True
    # Day 20: per-user audit start rate limit
    audit_rate_limit_max: int = 10
    audit_rate_limit_window_seconds: int = 60
    # None = auto: inline thread in development, Celery queue in production.
    audit_use_celery: bool | None = None

    # Day 31 / Phase 7 — Ollama explain layer (never changes official scores)
    ollama_enabled: bool = False
    ollama_base_url: str = "http://127.0.0.1:11434"
    ollama_model: str = "qwen3.5:9b"
    ollama_timeout_seconds: float = 180.0

    @property
    def broker_url(self) -> str:
        return self.celery_broker_url or self.redis_url

    @property
    def result_backend_url(self) -> str:
        return self.celery_result_backend or self.redis_url

    @property
    def effective_database_url(self) -> str:
        url = self.database_url
        if self.database_transaction_pooler:
            url = resolve_supabase_database_url(url)
        return url


def audit_runs_on_celery(settings: Settings | None = None) -> bool:
    """Whether audits are queued to Celery (requires Redis + run_worker.py)."""
    s = settings or get_settings()
    if s.audit_use_celery is not None:
        return s.audit_use_celery
    return s.app_env.lower() not in {"development", "dev", "local", "test"}


@lru_cache
def get_settings() -> Settings:
    return Settings()
