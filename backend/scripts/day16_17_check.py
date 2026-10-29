"""Day 16 screenshots + Day 17 real progress_stage E2E check."""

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

from constants.progress import progress_stage_label
from db.session import get_session_factory
from modules.audits.models import AuditPage
from modules.auth import models as auth_models  # noqa: F401
from modules.crawl.screenshots import screenshot_exists
from modules.websites import models as website_models  # noqa: F401

base = "http://127.0.0.1:8000"
email = f"day1617+{uuid.uuid4().hex[:8]}@example.com"
password = "SecurePass123!"
TARGET = "https://books.toscrape.com/"


def req(method: str, path: str, body: dict | None = None, token: str | None = None):
    data = None if body is None else json.dumps(body).encode()
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    request = urllib.request.Request(
        f"{base}{path}",
        data=data,
        headers=headers,
        method=method,
    )
    try:
        with urllib.request.urlopen(request, timeout=60) as resp:
            raw = resp.read().decode()
            return resp.status, json.loads(raw) if raw else {}
    except urllib.error.HTTPError as exc:
        raw = exc.read().decode()
        try:
            payload = json.loads(raw) if raw else {}
        except json.JSONDecodeError:
            payload = {"raw": raw}
        return exc.code, payload


# --- unit: stage map ---
assert progress_stage_label("queued", 0) == "queued"
assert progress_stage_label("running", 10) == "starting"
assert progress_stage_label("running", 20) == "sitemap"
assert progress_stage_label("running", 30) == "crawling"
assert progress_stage_label("running", 60) == "links_done"
assert progress_stage_label("running", 70) == "screenshots"
assert progress_stage_label("running", 85) == "extracting"
assert progress_stage_label("completed", 100) == "done"
print("progress_stage_label OK")

# --- unit: playwright screenshot helper ---
from modules.crawl.screenshots import capture_desktop_screenshot

captured = capture_desktop_screenshot(
    uuid.uuid4(),
    TARGET,
    name="unit-home",
)
assert captured and screenshot_exists(captured[0]), captured
key, _png = captured
print("playwright screenshot unit OK", key)

# --- E2E via API ---
status, payload = req(
    "POST",
    "/auth/register",
    {"email": email, "password": password, "full_name": "Day 16 17"},
)
assert status in {200, 201}, (status, payload)
token = payload["access_token"]

status, website = req("POST", "/websites", {"url": TARGET}, token=token)
assert status in {200, 201}, (status, website)
website_id = website["id"]

status, audit = req("POST", f"/websites/{website_id}/audits", {}, token=token)
assert status in {200, 201}, (status, audit)
audit_id = audit["id"]
print("queued audit", audit_id, "stage", audit.get("progress_stage"))

seen_stages: set[str] = set()
final = None
for _ in range(90):
    time.sleep(2)
    status, audit = req("GET", f"/audits/{audit_id}", token=token)
    assert status == 200, (status, audit)
    stage = audit.get("progress_stage")
    if stage:
        seen_stages.add(stage)
    print(
        f"  status={audit['status']} progress={audit['progress']} stage={stage}"
    )
    if audit["status"] in {"completed", "failed", "cancelled"}:
        final = audit
        break

assert final is not None, "audit did not finish"
assert final["status"] == "completed", final
assert final["progress"] == 100
assert final.get("progress_stage") == "done"
assert "crawling" in seen_stages or "screenshots" in seen_stages or "sitemap" in seen_stages, seen_stages
print("seen stages", sorted(seen_stages))

Session = get_session_factory()
with Session() as db:
    home = db.scalar(
        select(AuditPage).where(
            AuditPage.audit_id == uuid.UUID(audit_id),
            AuditPage.depth == 0,
        )
    )
    assert home is not None, "missing homepage row"
    assert home.screenshot_path, home.__dict__
    assert screenshot_exists(home.screenshot_path), home.screenshot_path
    print("DB screenshot_path OK", home.screenshot_path)

print("DAY 16+17 CHECK PASSED")
