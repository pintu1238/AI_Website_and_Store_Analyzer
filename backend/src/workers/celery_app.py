from celery import Celery

from config.settings import get_settings

settings = get_settings()

# Redis < 6 rejects HELLO (RESP3). Force RESP2 for local Redis 5 / older brokers.
try:
    from kombu.transport import redis as kombu_redis

    _orig_connparams = kombu_redis.Channel._connparams

    def _connparams_resp2(self, asynchronous=False):  # type: ignore[no-untyped-def]
        params = _orig_connparams(self, asynchronous=asynchronous)
        params["protocol"] = 2
        return params

    kombu_redis.Channel._connparams = _connparams_resp2  # type: ignore[method-assign]
except Exception:  # noqa: BLE001 — broker still usable if patch unavailable
    pass

celery_app = Celery(
    "ai_website_analyzer",
    broker=settings.broker_url,
    backend=settings.result_backend_url,
    include=["tasks.audit_jobs"],
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_acks_late=True,
    worker_prefetch_multiplier=1,
    broker_transport_options={
        "socket_timeout": 3,
        "socket_connect_timeout": 3,
        "retry_on_timeout": True,
        "max_retries": 1,
    },
    redis_socket_timeout=3,
    redis_socket_connect_timeout=3,
)
