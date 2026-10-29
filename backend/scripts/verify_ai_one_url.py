"""Single-URL AI verify."""

from __future__ import annotations

import json
import sys
import time
import uuid
import urllib.error
import urllib.request

BASE = "http://127.0.0.1:8000"
URL = sys.argv[1] if len(sys.argv) > 1 else "https://undefinedhoodies.com/products/undefined"


def call(method: str, path: str, body=None, token=None, timeout=90):
    data = None if body is None else json.dumps(body).encode()
    req = urllib.request.Request(BASE + path, data=data, method=method)
    req.add_header("Content-Type", "application/json")
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode()
            return resp.status, (json.loads(raw) if raw else None)
    except urllib.error.HTTPError as exc:
        return exc.code, exc.read().decode()


def main() -> int:
    email = f"ai-one+{uuid.uuid4().hex[:8]}@example.com"
    _, reg = call(
        "POST",
        "/auth/register",
        {"email": email, "password": "SecurePass123!", "full_name": "AI One"},
    )
    token = reg["access_token"]
    _, site = call("POST", "/websites", {"url": URL}, token=token)
    _, audit = call("POST", f"/websites/{site['id']}/audits", token=token)
    print("started", audit["id"], audit.get("status"))
    final = audit
    for i in range(100):
        time.sleep(3)
        _, final = call("GET", f"/audits/{audit['id']}", token=token)
        print(i, final.get("status"), final.get("progress"), final.get("error_message"))
        if final.get("status") in {"completed", "failed", "cancelled"}:
            break
    if final.get("status") != "completed":
        print("FINAL", final)
        return 2
    _, rec = call(
        "GET",
        f"/audits/{audit['id']}/recommendations",
        token=token,
        timeout=180,
    )
    print(
        "AI",
        rec.get("source"),
        "items",
        len(rec.get("items") or []),
        "model",
        rec.get("model"),
        "score",
        final.get("overall_score"),
    )
    print("tips", [x.get("title") for x in (rec.get("items") or [])[:3]])
    return 0 if rec.get("source") == "ollama" else 3


if __name__ == "__main__":
    raise SystemExit(main())
