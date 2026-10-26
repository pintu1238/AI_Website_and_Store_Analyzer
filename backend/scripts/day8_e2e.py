import json
import time
import uuid
import urllib.error
import urllib.request

base = "http://127.0.0.1:8000"
email = f"day8+{uuid.uuid4().hex[:8]}@example.com"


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
        detail = exc.read().decode()
        raise SystemExit(f"{method} {path} -> {exc.code}: {detail}") from exc


reg = call(
    "POST",
    "/auth/register",
    {"email": email, "password": "SecurePass123!", "full_name": "Day8"},
)
token = reg["access_token"]
site = call("POST", "/websites", {"url": "https://example-day8.com"}, token)
audit = call("POST", f"/websites/{site['id']}/audits", token=token)
print(
    "started",
    audit["status"],
    audit["progress"],
    (audit.get("job") or {}).get("celery_task_id"),
)

final = audit
for i in range(20):
    time.sleep(2)
    final = call("GET", f"/audits/{audit['id']}", token=token)
    print(f"poll {i}", final["status"], final["progress"])
    if final["status"] in ("completed", "failed"):
        break

print(
    "FINAL",
    json.dumps(
        {
            "status": final["status"],
            "progress": final["progress"],
            "job": final.get("job"),
            "error": final.get("error_message"),
        },
        indent=2,
    ),
)
