"""Batch-verify Phase 7 AI recommendations on real store URLs."""

from __future__ import annotations

import json
import time
import uuid
import urllib.error
import urllib.request

BASE = "http://127.0.0.1:8000"
URLS = [
    "https://icyfreaks.com/",
    "https://schichtschnee.com/products/jacket",
    "https://monstiesco.com/products/monsties-onesie",
    "https://thepookiewear.com/products/pookie-hoodie/",
    "https://palsshred.com/products/handmade-emerald-boucle-pet-hoodie-carrier-soft-dog-cat-pullover-with-pocket-cozy-sling-alternative-for-chihuahua",
    "https://undefinedhoodies.com/products/undefined",
]


def call(method: str, path: str, body=None, token=None, timeout=60):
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
        detail = exc.read().decode()
        try:
            payload = json.loads(detail) if detail else detail
        except json.JSONDecodeError:
            payload = detail
        return exc.code, payload


def main() -> int:
    email = f"ai-batch+{uuid.uuid4().hex[:8]}@example.com"
    code, reg = call(
        "POST",
        "/auth/register",
        {"email": email, "password": "SecurePass123!", "full_name": "AI Batch"},
    )
    if code not in {200, 201}:
        print("register_failed", code, reg)
        return 1
    token = reg["access_token"]

    jobs: list[dict] = []
    for url in URLS:
        code, site = call("POST", "/websites", {"url": url}, token=token)
        if code not in {200, 201}:
            jobs.append({"url": url, "error": f"website {code}: {site}"})
            continue
        code, audit = call("POST", f"/websites/{site['id']}/audits", token=token)
        if code not in {200, 201}:
            jobs.append({"url": url, "error": f"audit {code}: {audit}"})
            continue
        jobs.append(
            {
                "url": url,
                "website_id": site["id"],
                "audit_id": audit["id"],
                "status": audit.get("status"),
            }
        )
        print("started", url, audit["id"])

    pending = [j for j in jobs if j.get("audit_id")]
    deadline = time.time() + 12 * 60
    while pending and time.time() < deadline:
        time.sleep(4)
        still = []
        for job in pending:
            code, audit = call("GET", f"/audits/{job['audit_id']}", token=token)
            if code != 200:
                job["error"] = f"poll {code}: {audit}"
                continue
            job["status"] = audit.get("status")
            job["progress"] = audit.get("progress")
            job["score"] = audit.get("overall_score")
            if audit.get("status") in {"completed", "failed", "cancelled"}:
                if audit.get("status") == "completed":
                    rc, rec = call(
                        "GET",
                        f"/audits/{job['audit_id']}/recommendations",
                        token=token,
                        timeout=120,
                    )
                    if rc == 200:
                        job["ai_source"] = rec.get("source")
                        job["ai_model"] = rec.get("model")
                        job["ai_items"] = len(rec.get("items") or [])
                        job["ai_message"] = rec.get("message")
                        job["ai_titles"] = [
                            (i.get("title") or "")[:60] for i in (rec.get("items") or [])[:3]
                        ]
                    else:
                        job["error"] = f"recommendations {rc}: {rec}"
                else:
                    job["error"] = audit.get("error_message") or audit.get("status")
            else:
                still.append(job)
        pending = still
        print(
            "progress",
            {
                j["url"].split("/")[2]: f"{j.get('status')}:{j.get('progress')}"
                for j in jobs
                if j.get("audit_id")
            },
        )

    print("\n=== RESULTS ===")
    ai_ok = 0
    for job in jobs:
        host = job["url"].split("/")[2]
        if job.get("error") and not job.get("ai_source"):
            print(f"FAIL  {host}  {job.get('error')}")
            continue
        source = job.get("ai_source")
        mark = "AI_OK" if source == "ollama" else ("FALLBACK" if source == "template_fallback" else "NO_AI")
        if source == "ollama":
            ai_ok += 1
        print(
            f"{mark:8} {host:22} score={job.get('score')} "
            f"source={source} items={job.get('ai_items')} "
            f"tips={job.get('ai_titles')}"
        )
    print(f"\nAI_OK={ai_ok}/{len([j for j in jobs if j.get('audit_id')])}")
    return 0 if ai_ok == len([j for j in jobs if j.get("audit_id")]) else 2


if __name__ == "__main__":
    raise SystemExit(main())
