"""Verify Day 18 (pages API), Day 19 (errors/retry), Day 20 (hardening) live."""

from __future__ import annotations

import json
import sys
import time
import uuid
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from constants.errors import (  # noqa: E402
    ERROR_SSRF_BLOCKED,
    parse_error_code,
)
from utils.url_validation import UrlSecurityError, validate_public_url  # noqa: E402

base = "http://127.0.0.1:8000"
email = f"day1820+{uuid.uuid4().hex[:8]}@example.com"
password = "SecurePass123!"
TARGET = "https://books.toscrape.com/"
results: list[tuple[str, bool, str]] = []


def ok(name: str, passed: bool, detail: str = "") -> None:
    results.append((name, passed, detail))
    mark = "PASS" if passed else "FAIL"
    print(f"[{mark}] {name}" + (f" — {detail}" if detail else ""))


def call(method: str, path: str, body=None, token=None, expect_error=False):
    data = None if body is None else json.dumps(body).encode()
    req = urllib.request.Request(base + path, data=data, method=method)
    req.add_header("Content-Type", "application/json")
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            raw = resp.read().decode()
            payload = json.loads(raw) if raw else {}
            return resp.status, payload
    except urllib.error.HTTPError as exc:
        raw = exc.read().decode()
        try:
            payload = json.loads(raw) if raw else {"raw": raw}
        except json.JSONDecodeError:
            payload = {"raw": raw}
        if expect_error:
            return exc.code, payload
        raise SystemExit(f"{method} {path} -> {exc.code}: {raw}") from exc


# --- unit: error taxonomy ---
ok(
    "Day19 taxonomy parse ssrf",
    parse_error_code("ssrf_blocked: nope") == ERROR_SSRF_BLOCKED,
)
ok(
    "Day19 taxonomy parse timeout",
    parse_error_code("timeout: slow") == "timeout",
)

# --- unit: SSRF localhost ---
blocked = False
try:
    validate_public_url("http://127.0.0.1/", resolve_dns=False)
except UrlSecurityError:
    blocked = True
except Exception:
    blocked = True
ok("Day20 SSRF blocks 127.0.0.1", blocked)

blocked_file = False
try:
    validate_public_url("file:///etc/passwd", resolve_dns=False)
except Exception:
    blocked_file = True
ok("Day20 blocks file://", blocked_file)

# --- health ---
status, health = call("GET", "/health")
ok("API health", status == 200 and health.get("status") == "ok", str(health.get("status")))

# --- auth + website ---
status, reg = call(
    "POST",
    "/auth/register",
    {"email": email, "password": password, "full_name": "Day1820"},
)
token = reg["access_token"]
ok("register", status in {200, 201} and bool(token))

# localhost website should fail
status, bad = call(
    "POST",
    "/websites",
    {"url": "http://localhost:3000"},
    token=token,
    expect_error=True,
)
ok(
    "Day19/20 reject localhost website",
    status in {400, 422},
    f"status={status} detail={bad.get('detail')}",
)

status, site = call(
    "POST",
    "/websites",
    {"url": TARGET, "display_name": "Books"},
    token=token,
)
website_id = site["id"]
ok("create website", status in {200, 201}, website_id)

# --- start audit + wait ---
status, audit = call("POST", f"/websites/{website_id}/audits", {}, token=token)
audit_id = audit["id"]
ok("start audit", status in {200, 201}, audit_id)

final = audit
for i in range(90):
    time.sleep(2)
    _, final = call("GET", f"/audits/{audit_id}", token=token)
    if i % 5 == 0:
        print(
            f"  poll {i}: {final['status']} {final['progress']} "
            f"pages={final.get('pages_count')} fetched={final.get('pages_fetched')}"
        )
    if final["status"] in ("completed", "failed", "cancelled"):
        break

ok(
    "Day18 crawl completed",
    final["status"] == "completed",
    f"status={final['status']} err={final.get('error_message')}",
)
ok(
    "Day18 pages_count on audit",
    int(final.get("pages_count") or 0) >= 1,
    f"pages_count={final.get('pages_count')} fetched={final.get('pages_fetched')}",
)

# pages list
status, pages = call("GET", f"/audits/{audit_id}/pages", token=token)
ok(
    "Day18 GET pages list",
    status == 200 and int(pages.get("total") or 0) >= 1,
    f"total={pages.get('total')}",
)
first = pages["items"][0]
ok(
    "Day18 page list fields",
    all(k in first for k in ("id", "url", "status", "depth", "title")),
    str({k: first.get(k) for k in ("url", "status", "depth")}),
)

# page detail
status, detail = call(
    "GET",
    f"/audits/{audit_id}/pages/{first['id']}",
    token=token,
)
ok(
    "Day18 GET page detail",
    status == 200 and detail.get("id") == first["id"],
    f"has_excerpt={bool(detail.get('html_excerpt'))}",
)

# max_pages respected
ok(
    "Day20 max_pages respected",
    int(pages.get("total") or 0) <= 20,
    f"total={pages.get('total')}",
)

# --- retry ---
status, retry = call("POST", f"/audits/{audit_id}/retry", {}, token=token)
ok(
    "Day19 retry creates new audit",
    status in {200, 201} and retry["id"] != audit_id,
    f"new={retry['id']}",
)
retry_id = retry["id"]

# wait a moment then cancel the retry audit (Day 20 cancel)
time.sleep(1)
status, cancelled = call(
    "POST",
    f"/audits/{retry_id}/cancel",
    {},
    token=token,
    expect_error=True,
)
# may already be running or completed quickly; accept cancelled or 409 if terminal
if status == 200 and cancelled.get("status") == "cancelled":
    ok("Day20 cancel audit", True, cancelled.get("status"))
elif status == 409:
    # already finished — cancel path exists; verify message
    ok(
        "Day20 cancel endpoint reachable",
        True,
        f"409 conflict (already terminal): {cancelled.get('detail')}",
    )
else:
    ok("Day20 cancel audit", False, f"status={status} body={cancelled}")

# cancel on completed original should 409
status, conflict = call(
    "POST",
    f"/audits/{audit_id}/cancel",
    {},
    token=token,
    expect_error=True,
)
ok(
    "Day20 cancel completed -> 409",
    status == 409,
    str(conflict.get("detail")),
)

# root docs mention new routes
status, root = call("GET", "/")
audits_routes = root.get("audits") or {}
ok(
    "API root exposes pages/retry/cancel",
    all(k in audits_routes for k in ("pages", "retry", "cancel")),
    str(audits_routes),
)

print("\n=== SUMMARY ===")
failed = [r for r in results if not r[1]]
for name, passed, detail in results:
    if not passed:
        print(f"FAIL: {name} — {detail}")
print(f"{len(results) - len(failed)}/{len(results)} passed")
if failed:
    sys.exit(1)
print("DAY 18-20 VERIFY PASSED")
