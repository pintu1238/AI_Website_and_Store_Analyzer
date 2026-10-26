"""Day 12/13: real fetch + multi-page same-host crawl check."""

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

from sqlalchemy import func, select

from db.session import get_session_factory
from modules.audits.models import AuditPage
from modules.auth import models as auth_models  # noqa: F401
from modules.crawl.links import extract_same_host_links
from modules.websites import models as website_models  # noqa: F401

base = "http://127.0.0.1:8000"
email = f"day1213+{uuid.uuid4().hex[:8]}@example.com"

# Has many same-host links for Day 13 BFS.
TARGET = "https://books.toscrape.com/"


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


# Local link extraction unit check
sample_html = """
<html><head><title>T</title></head><body>
<a href="/catalogue/page-1.html">p1</a>
<a href="https://evil.example/x">external</a>
<a href="mailto:a@b.c">mail</a>
</body></html>
"""
links = extract_same_host_links(sample_html, "https://books.toscrape.com/", seed_host="books.toscrape.com")
assert any("catalogue/page-1.html" in link for link in links), links
assert all("evil.example" not in link for link in links)
print("link extraction OK", links)

reg = call(
    "POST",
    "/auth/register",
    {"email": email, "password": "SecurePass123!", "full_name": "Day1213"},
)
token = reg["access_token"]
site = call("POST", "/websites", {"url": TARGET, "display_name": "Books"}, token)
audit = call("POST", f"/websites/{site['id']}/audits", token=token)
print("audit", audit["id"], audit["status"])

final = audit
for i in range(40):
    time.sleep(2)
    final = call("GET", f"/audits/{audit['id']}", token=token)
    print(f"poll {i}", final["status"], final["progress"])
    if final["status"] in ("completed", "failed"):
        break

db = get_session_factory()()
try:
    pages = list(
        db.scalars(select(AuditPage).where(AuditPage.audit_id == uuid.UUID(audit["id"]))).all()
    )
    fetched = [p for p in pages if p.status == "fetched"]
    print("total_pages", len(pages), "fetched", len(fetched))
    for p in fetched[:5]:
        print(" ", p.status_code, p.depth, p.title, p.normalized_url)
finally:
    db.close()

if final["status"] != "completed":
    raise SystemExit(f"audit failed: {final.get('error_message') or final}")
if len(fetched) < 2:
    raise SystemExit(f"expected multi-page crawl, got fetched={len(fetched)}")
print("DAY 12+13 CHECK PASSED")
