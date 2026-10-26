"""Day 11: start audit via API path helpers and assert stub audit_pages row."""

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
from modules.websites import models as website_models  # noqa: F401

base = "http://127.0.0.1:8000"
email = f"day11+{uuid.uuid4().hex[:8]}@example.com"


def call(method: str, path: str, body=None, token=None):
    data = None if body is None else json.dumps(body).encode()
    req = urllib.request.Request(base + path, data=data, method=method)
    req.add_header("Content-Type", "application/json")
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            raw = resp.read().decode()
            return json.loads(raw) if raw else None
    except urllib.error.HTTPError as exc:
        raise SystemExit(f"{method} {path} -> {exc.code}: {exc.read().decode()}") from exc


reg = call(
    "POST",
    "/auth/register",
    {"email": email, "password": "SecurePass123!", "full_name": "Day11"},
)
token = reg["access_token"]
site = call("POST", "/websites", {"url": "https://example.com", "display_name": "Example"}, token)
audit = call("POST", f"/websites/{site['id']}/audits", token=token)
print("audit", audit["id"], audit["status"])

final = audit
for i in range(25):
    time.sleep(1)
    final = call("GET", f"/audits/{audit['id']}", token=token)
    print(f"poll {i}", final["status"], final["progress"])
    if final["status"] in ("completed", "failed"):
        break

db = get_session_factory()()
try:
    count = db.scalar(
        select(func.count()).select_from(AuditPage).where(AuditPage.audit_id == uuid.UUID(audit["id"]))
    )
    page = db.scalar(select(AuditPage).where(AuditPage.audit_id == uuid.UUID(audit["id"])))
    print("pages", int(count or 0))
    if page:
        print("page", page.status, page.title, page.normalized_url)
finally:
    db.close()

if final["status"] != "completed":
    raise SystemExit(f"audit not completed: {final}")
if not count:
    raise SystemExit("expected at least 1 audit_pages row")
print("DAY 11 CHECK PASSED")
