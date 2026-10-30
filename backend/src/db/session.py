from collections.abc import Generator
from contextlib import contextmanager
from functools import lru_cache

from sqlalchemy import create_engine, text
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import NullPool

from config.settings import Settings, get_settings  # Settings used in _use_null_pool type hint

def _connect_args(database_url: str) -> dict[str, object]:
    args: dict[str, object] = {"connect_timeout": 10}
    # Transaction pooler (Supabase :6543) does not support prepared statements.
    if "pooler.supabase.com" in database_url.lower() or ":6543" in database_url:
        args["prepare_threshold"] = None
    return args


def _use_null_pool(database_url: str, settings: Settings) -> bool:
    if settings.database_null_pool:
        return True
    if "pooler.supabase.com" in database_url.lower():
        return True
    return False


@lru_cache
def get_engine() -> Engine:
    settings = get_settings()
    database_url = settings.effective_database_url
    connect_args = _connect_args(database_url)
    if _use_null_pool(database_url, settings):
        return create_engine(
            database_url,
            poolclass=NullPool,
            pool_pre_ping=True,
            connect_args=connect_args,
        )

    return create_engine(
        database_url,
        pool_pre_ping=True,
        pool_recycle=300,
        pool_size=settings.database_pool_size,
        max_overflow=settings.database_max_overflow,
        pool_timeout=30,
        connect_args=connect_args,
    )


@lru_cache
def get_session_factory() -> sessionmaker[Session]:
    return sessionmaker(
        bind=get_engine(),
        autoflush=False,
        autocommit=False,
        expire_on_commit=False,
    )


def get_db() -> Generator[Session, None, None]:
    session = get_session_factory()()
    try:
        yield session
    finally:
        session.close()


@contextmanager
def session_scope() -> Generator[Session, None, None]:
    session = get_session_factory()()
    try:
        yield session
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


def check_database_connection() -> bool:
    with get_engine().connect() as connection:
        connection.execute(text("SELECT 1"))
    return True