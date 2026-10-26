"""Quick Day 9 SSRF validator checks (no network server required for rejects)."""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
sys.path.insert(0, str(SRC))

from fastapi import HTTPException

from utils.url_validation import normalize_public_url


def expect_reject(url: str, label: str) -> None:
    try:
        normalize_public_url(url, resolve_dns=False)
    except HTTPException as exc:
        print(f"REJECT OK  [{label}] {url} -> {exc.status_code} {exc.detail}")
        return
    raise SystemExit(f"EXPECTED REJECT [{label}] {url}")


def expect_accept(url: str, label: str, *, resolve_dns: bool) -> None:
    normalized, domain = normalize_public_url(url, resolve_dns=resolve_dns)
    print(f"ACCEPT OK  [{label}] {url} -> {normalized} ({domain})")


def main() -> None:
    expect_reject("ftp://example.com", "scheme")
    expect_reject("http://127.0.0.1", "loopback")
    expect_reject("http://192.168.1.1", "private")
    expect_reject("http://10.0.0.5/admin", "private-10")
    expect_reject("http://169.254.169.254/latest/meta-data", "metadata")
    expect_reject("http://localhost", "localhost")
    expect_reject("https://foo.local", "dot-local")
    expect_reject("https://user:pass@example.com", "credentials")

    # Public host with DNS (requires network).
    expect_accept("https://example.com", "public", resolve_dns=True)
    print("ALL CHECKS PASSED")


if __name__ == "__main__":
    main()
