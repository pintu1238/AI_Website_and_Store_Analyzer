from urllib.parse import urlparse

from fastapi import HTTPException, status


def normalize_public_url(raw_url: str) -> tuple[str, str]:
    value = raw_url.strip()
    if not value:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="URL is required")

    parsed = urlparse(value)
    if parsed.scheme not in {"http", "https"}:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Only http and https URLs are allowed",
        )
    if not parsed.netloc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="URL must include a valid host",
        )

    host = parsed.hostname or ""
    lowered_host = host.lower()

    blocked_hosts = {"localhost", "127.0.0.1", "0.0.0.0", "::1"}
    if lowered_host in blocked_hosts or lowered_host.endswith(".local"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Local or private hosts are not allowed",
        )

    normalized = f"{parsed.scheme.lower()}://{parsed.netloc.lower()}"
    if parsed.path and parsed.path != "/":
        normalized += parsed.path.rstrip("/")
    elif parsed.path == "/":
        normalized += "/"

    return normalized, lowered_host