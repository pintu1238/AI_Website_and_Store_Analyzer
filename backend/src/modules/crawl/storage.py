"""Local HTML storage for crawled pages (Day 14)."""

from __future__ import annotations

import re
import shutil
from hashlib import sha256
from pathlib import Path
from uuid import UUID

from config.settings import BACKEND_ROOT, get_settings

_SAFE_KEY = re.compile(r"[^a-zA-Z0-9._-]+")


def storage_root() -> Path:
    settings = get_settings()
    raw = settings.crawl_storage_dir.strip()
    path = Path(raw)
    if not path.is_absolute():
        path = BACKEND_ROOT / path
    path.mkdir(parents=True, exist_ok=True)
    return path


def audit_storage_dir(audit_id: UUID) -> Path:
    path = storage_root() / "audits" / str(audit_id) / "pages"
    path.mkdir(parents=True, exist_ok=True)
    return path


def _page_filename(normalized_url: str) -> str:
    digest = sha256(normalized_url.encode("utf-8")).hexdigest()[:24]
    return f"{digest}.html"


def storage_key_for(audit_id: UUID, normalized_url: str) -> str:
    return f"audits/{audit_id}/pages/{_page_filename(normalized_url)}"


def write_page_html(audit_id: UUID, normalized_url: str, html: str) -> tuple[str, str]:
    """
    Persist HTML to disk (size-capped). Returns (storage_key, content_hash).
    """
    settings = get_settings()
    max_bytes = settings.crawl_html_max_bytes
    raw = html.encode("utf-8", errors="ignore")
    if len(raw) > max_bytes:
        raw = raw[:max_bytes]
    content_hash = sha256(raw).hexdigest()
    key = storage_key_for(audit_id, normalized_url)
    dest = storage_root() / key
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(raw)
    return key, content_hash


def read_page_html(storage_key: str) -> str | None:
    path = storage_root() / storage_key
    if not path.is_file():
        return None
    return path.read_text(encoding="utf-8", errors="ignore")


def cleanup_audit_storage(audit_id: UUID) -> bool:
    """Remove on-disk crawl artifacts for an audit (soft cleanup helper)."""
    path = storage_root() / "audits" / str(audit_id)
    if not path.exists():
        return False
    shutil.rmtree(path, ignore_errors=True)
    return True
