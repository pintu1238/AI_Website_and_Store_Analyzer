"""Day 14 storage + Day 15 sitemap parser / crawl wiring checks."""

from __future__ import annotations

import json
import sys
import time
import uuid
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
sys.path.insert(0, str(SRC))

from sqlalchemy import select

from db.session import get_session_factory
from modules.audits.models import AuditPage
from modules.auth import models as auth_models  # noqa: F401
from modules.crawl.sitemap import _parse_sitemap_xml, parse_robots_sitemaps
from modules.crawl.storage import read_page_html, storage_root
from modules.websites import models as website_models  # noqa: F401

base = "http://127.0.0.1:8000"
email = f"day1415+{uuid.uuid4().hex[:8]}@example.com"
TARGET = "https://books.toscrape.com/"

# --- unit: sitemap XML + robots ---
pages, children = _parse_sitemap_xml(
    """<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
      <url><loc>https://books.toscrape.com/catalogue/a_1/index.html</loc></url>
      <url><loc>https://books.toscrape.com/catalogue/b_2/index.html</loc></url>
    </urlset>
    """
)
assert len(pages) == 2 and not children, (pages, children)
print("sitemap urlset OK", pages)

_, nested = _parse_sitemap_xml(
    """<?xml version="1.0"?>
    <sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
      <sitemap><loc>https://books.toscrape.com/sitemap-books.xml</loc></sitemap>
    </sitemapindex>
    """
)
assert nested == ["https://books.toscrape.com/sitemap-books.xml"], nested
print("sitemap index OK", nested)

assert parse_robots_sitemaps("User-agent: *\nSitemap: https://example.com/sitemap.xml\n") == [
    "https://example.com/sitemap.xml"
]
print("robots Sitemap: OK")


def call(method: str, path: str, body=None, token=None):
    data = None if body is None else json.dumps(body).encode()
    req = urllib.request.Request(base + path, data=data, method=method)
    req.add_header("Content-Type", "application/json")
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            raw = resp.read().decode()
            return json.loads(raw) if raw else None
    except urllib.error.HTTPError as exc:
        raise SystemExit(f"{method} {path} -> {exc.code}: {exc.read().decode()}") from exc


reg = call(
    "POST",
    "/auth/register",
    {"email": email, "password": "SecurePass123!", "full_name": "Day1415"},
)
token = reg["access_token"]
site = call("POST", "/websites", {"url": TARGET, "display_name": "Books"}, token)
audit = call("POST", f"/websites/{site['id']}/audits", token=token)
print("audit", audit["id"])

final = audit
for i in range(45):
    time.sleep(2)
    final = call("GET", f"/audits/{audit['id']}", token=token)
    print(f"poll {i}", final["status"], final["progress"])
    if final["status"] in ("completed", "failed"):
        break

if final["status"] != "completed":
    raise SystemExit(f"audit not completed: {final.get('error_message') or final}")

db = get_session_factory()()
try:
    pages_db = list(
        db.scalars(select(AuditPage).where(AuditPage.audit_id == uuid.UUID(audit["id"]))).all()
    )
    with_storage = [p for p in pages_db if p.html_storage_key]
    print("pages", len(pages_db), "with_storage", len(with_storage))
    if not with_storage:
        raise SystemExit("expected html_storage_key on fetched pages")
    sample = with_storage[0]
    disk = read_page_html(sample.html_storage_key)
    if not disk:
        raise SystemExit(f"missing file for {sample.html_storage_key}")
    print("storage_root", storage_root())
    print("read_back_chars", len(disk), "hash", sample.content_hash)
    assert sample.content_hash
finally:
    db.close()

print("DAY 14+15 CHECK PASSED")
