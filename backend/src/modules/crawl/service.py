"""Crawl orchestration — fetch, storage, sitemap, BFS."""

from __future__ import annotations

from collections import deque
from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from hashlib import sha256
from urllib.parse import urlparse
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from config.settings import get_settings
from constants.audit import AUDIT_STATUS_CANCELLED
from constants.crawl import (
    CRAWL_STAGE_ANALYZE,
    CRAWL_STAGE_EXTRACT,
    CRAWL_STAGE_FINALIZE,
    CRAWL_STAGE_HOMEPAGE,
    CRAWL_STAGE_LINKS,
    CRAWL_STAGE_SCREENSHOTS,
    CRAWL_STAGE_SITEMAP,
    CRAWL_STAGE_START,
    PAGE_STATUS_FAILED,
    PAGE_STATUS_FETCHED,
    PAGE_STATUS_FETCHING,
    PAGE_STATUS_PENDING,
    PAGE_STATUS_SKIPPED,
    PAGE_TYPES,
)
from constants.errors import HOMEPAGE_FATAL_CODES, format_error
from modules.audits.models import Audit, AuditPage
from modules.crawl.fetch import FetchResult, fetch_url
from modules.crawl.links import extract_same_host_links, is_disallowed, parse_robots_disallows
from modules.crawl.page_types import (
    classify_page_type,
    prioritize_urls,
    shopify_seed_targets,
)
from modules.crawl.screenshots import capture_desktop_screenshot
from modules.crawl.sitemap import discover_sitemap_urls
from modules.crawl.storage import cleanup_audit_storage, write_page_html
from utils.url_validation import UrlSecurityError, validate_public_url

ProgressCallback = Callable[[int], None]


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def get_crawl_limits() -> dict[str, int]:
    settings = get_settings()
    return {
        "max_pages": settings.crawl_max_pages,
        "max_depth": settings.crawl_max_depth,
        "concurrency": settings.crawl_concurrency,
        "sitemap_max_urls": settings.crawl_sitemap_max_urls,
        "html_max_bytes": settings.crawl_html_max_bytes,
        "excerpt_max_chars": settings.crawl_excerpt_max_chars,
    }


def save_page(
    db: Session,
    *,
    audit_id: UUID,
    url: str,
    normalized_url: str,
    depth: int = 0,
    status: str = PAGE_STATUS_PENDING,
    status_code: int | None = None,
    content_type: str | None = None,
    title: str | None = None,
    html_excerpt: str | None = None,
    html_storage_key: str | None = None,
    content_hash: str | None = None,
    error_message: str | None = None,
    response_headers: dict | None = None,
    fetched_at: datetime | None = None,
    page_type: str | None = None,
) -> AuditPage:
    existing = db.scalar(
        select(AuditPage).where(
            AuditPage.audit_id == audit_id,
            AuditPage.normalized_url == normalized_url,
        )
    )
    if content_hash is None and html_excerpt:
        content_hash = sha256(html_excerpt.encode("utf-8", errors="ignore")).hexdigest()

    resolved_type = page_type or classify_page_type(normalized_url or url)
    if resolved_type not in PAGE_TYPES:
        resolved_type = classify_page_type(normalized_url or url)

    if existing is not None:
        page = existing
    else:
        page = AuditPage(
            audit_id=audit_id,
            url=url,
            normalized_url=normalized_url,
            depth=depth,
            page_type=resolved_type,
        )

    page.url = url
    page.normalized_url = normalized_url
    page.depth = depth
    page.page_type = resolved_type
    page.status = status
    page.status_code = status_code
    page.content_type = content_type
    page.title = title
    page.html_excerpt = html_excerpt
    page.html_storage_key = html_storage_key
    page.content_hash = content_hash
    page.error_message = error_message
    if response_headers is not None:
        page.response_headers = response_headers
    page.fetched_at = fetched_at
    db.add(page)
    db.flush()
    return page


def count_pages(db: Session, audit_id: UUID) -> int:
    return int(
        db.scalar(
            select(func.count())
            .select_from(AuditPage)
            .where(AuditPage.audit_id == audit_id)
        )
        or 0
    )


def count_fetched_pages(db: Session, audit_id: UUID) -> int:
    return int(
        db.scalar(
            select(func.count())
            .select_from(AuditPage)
            .where(
                AuditPage.audit_id == audit_id,
                AuditPage.status == PAGE_STATUS_FETCHED,
            )
        )
        or 0
    )


def _load_robots(seed_url: str) -> tuple[list[str], str | None]:
    parsed = urlparse(seed_url)
    robots_url = f"{parsed.scheme}://{parsed.netloc}/robots.txt"
    result = fetch_url(robots_url)
    body = result.html_body or result.html_excerpt
    if result.error_code or result.status_code != 200 or not body:
        return [], None
    return parse_robots_disallows(body), body


def _apply_fetch_to_page(
    db: Session,
    *,
    audit_id: UUID,
    depth: int,
    result: FetchResult,
) -> AuditPage:
    if result.error_code and result.status_code == 0:
        return save_page(
            db,
            audit_id=audit_id,
            url=result.requested_url,
            normalized_url=result.normalized_url,
            depth=depth,
            status=PAGE_STATUS_FAILED,
            status_code=None,
            error_message=format_error(
                result.error_code or "http_error",
                result.error_message,
            ),
            fetched_at=_utcnow(),
        )

    storage_key = None
    content_hash = None
    body = result.html_body
    if body and result.status_code < 400:
        storage_key, content_hash = write_page_html(
            audit_id,
            result.normalized_url,
            body,
        )

    status = PAGE_STATUS_FETCHED if result.status_code < 400 else PAGE_STATUS_FAILED
    return save_page(
        db,
        audit_id=audit_id,
        url=result.final_url,
        normalized_url=result.normalized_url,
        depth=depth,
        status=status,
        status_code=result.status_code,
        content_type=result.content_type,
        title=result.title,
        html_excerpt=result.html_excerpt,
        html_storage_key=storage_key,
        response_headers=result.response_headers,
        content_hash=content_hash,
        error_message=(
            format_error(result.error_code, result.error_message)
            if result.error_code
            else result.error_message
        ),
        fetched_at=_utcnow(),
    )


def _assert_not_cancelled(db: Session, audit_id: UUID) -> None:
    status = db.scalar(select(Audit.status).where(Audit.id == audit_id))
    if status == AUDIT_STATUS_CANCELLED:
        raise ValueError(format_error("cancelled", "Audit cancelled by user"))


def _push_url(
    *,
    url: str,
    depth: int,
    seen: set[str],
    queue: deque[tuple[str, int]],
    max_seen: int,
    disallows: list[str],
    front: bool = False,
) -> bool:
    if url in seen or len(seen) >= max_seen:
        return False
    link_path = urlparse(url).path or "/"
    if is_disallowed(link_path, disallows):
        return False
    seen.add(url)
    if front:
        queue.appendleft((url, depth))
    else:
        queue.append((url, depth))
    return True


def _ensure_shopify_targets(
    *,
    seed_url: str,
    seen: set[str],
    queue: deque[tuple[str, int]],
    max_seen: int,
    disallows: list[str],
) -> int:
    """Force-queue cart (and future fixed targets) right after homepage."""
    added = 0
    for raw in shopify_seed_targets(seed_url):
        try:
            normalized, _host = validate_public_url(raw, resolve_dns=False)
        except UrlSecurityError:
            continue
        if _push_url(
            url=normalized,
            depth=1,
            seen=seen,
            queue=queue,
            max_seen=max_seen,
            disallows=disallows,
            front=True,
        ):
            added += 1
    return added


def _enqueue_discovered_links(
    *,
    page: AuditPage,
    seed_host: str,
    depth: int,
    max_depth: int,
    seen: set[str],
    queue: deque[tuple[str, int]],
    max_seen: int,
    disallows: list[str],
) -> None:
    if page.status != PAGE_STATUS_FETCHED or not page.html_excerpt or depth >= max_depth:
        return
    links = extract_same_host_links(
        page.html_excerpt,
        page.url,
        seed_host=seed_host,
    )
    priority_links: list[str] = []
    other_links: list[str] = []
    for link in prioritize_urls(links):
        if link in seen:
            continue
        if len(seen) + len(priority_links) + len(other_links) >= max_seen:
            break
        link_path = urlparse(link).path or "/"
        if is_disallowed(link_path, disallows):
            continue
        if classify_page_type(link) in {"cart", "product"}:
            priority_links.append(link)
        else:
            other_links.append(link)

    # appendleft in reverse so prioritize_urls order (cart → product) is preserved.
    for link in reversed(priority_links):
        seen.add(link)
        queue.appendleft((link, depth + 1))
    for link in other_links:
        seen.add(link)
        queue.append((link, depth + 1))


def _stub_crawl(db: Session, audit: Audit, website) -> dict:
    save_page(
        db,
        audit_id=audit.id,
        url=website.url,
        normalized_url=website.normalized_url or website.url,
        depth=0,
        status=PAGE_STATUS_FETCHED,
        status_code=200,
        content_type="text/html; stub",
        title=website.display_name or website.domain,
        html_excerpt=f"<!-- crawl stub for {website.domain} -->",
        fetched_at=_utcnow(),
        page_type=classify_page_type(website.normalized_url or website.url),
    )
    db.commit()
    return {
        "pages": count_pages(db, audit.id),
        "fetched": 1,
        "stub_mode": True,
        "limits": get_crawl_limits(),
    }


def start_crawl(
    db: Session,
    audit: Audit,
    *,
    on_progress: ProgressCallback | None = None,
) -> dict:
    settings = get_settings()
    limits = get_crawl_limits()
    website = audit.website
    if website is None:
        audit = db.scalar(
            select(Audit)
            .options(joinedload(Audit.website))
            .where(Audit.id == audit.id)
        )
        if audit is None or audit.website is None:
            raise ValueError("Audit website missing for crawl")
        website = audit.website

    if settings.crawl_stub_mode:
        return _stub_crawl(db, audit, website)

    # Fresh audit folder (new audit ids normally; safe if retried).
    cleanup_audit_storage(audit.id)

    seed_url = website.url
    try:
        seed_normalized, seed_host = validate_public_url(seed_url, resolve_dns=True)
    except UrlSecurityError as exc:
        raise ValueError(f"ssrf_blocked: {exc}") from exc

    if on_progress:
        on_progress(CRAWL_STAGE_START)

    disallows, robots_text = _load_robots(seed_normalized)

    if on_progress:
        on_progress(CRAWL_STAGE_SITEMAP)

    sitemap_urls = discover_sitemap_urls(
        seed_normalized,
        seed_host=seed_host,
        max_urls=limits["sitemap_max_urls"],
        robots_text=robots_text,
    )

    queue: deque[tuple[str, int]] = deque([(seed_normalized, 0)])
    seen: set[str] = {seed_normalized}
    sitemap_enqueued = 0
    # Keep seed at front; among sitemap candidates prefer cart/product order.
    for sm_url in prioritize_urls(sitemap_urls):
        if sm_url in seen:
            continue
        # Keep room for seed + crawl budget; sitemap only adds candidates.
        if len(seen) >= limits["max_pages"] + limits["sitemap_max_urls"]:
            break
        seen.add(sm_url)
        queue.append((sm_url, 1))
        sitemap_enqueued += 1

    fetched = 0
    failed = 0
    homepage_ok = False
    stored_files = 0
    concurrency = max(1, int(limits["concurrency"]))
    max_seen = limits["max_pages"] + limits["sitemap_max_urls"]

    def _process_result(url: str, depth: int, result: FetchResult) -> AuditPage:
        nonlocal fetched, failed, homepage_ok, stored_files
        page = _apply_fetch_to_page(
            db,
            audit_id=audit.id,
            depth=depth,
            result=result,
        )
        db.commit()
        if page.html_storage_key:
            stored_files += 1
        if page.status == PAGE_STATUS_FETCHED:
            fetched += 1
            if depth == 0:
                homepage_ok = True
                _ensure_shopify_targets(
                    seed_url=seed_normalized,
                    seen=seen,
                    queue=queue,
                    max_seen=max_seen,
                    disallows=disallows,
                )
        else:
            failed += 1
            if depth == 0 and result.error_code in HOMEPAGE_FATAL_CODES:
                raise ValueError(format_error(result.error_code, result.error_message))
        budget_used = fetched + failed
        if on_progress and limits["max_pages"] > 0:
            ratio = min(1.0, budget_used / limits["max_pages"])
            progress = CRAWL_STAGE_HOMEPAGE + int(
                (CRAWL_STAGE_LINKS - CRAWL_STAGE_HOMEPAGE) * ratio
            )
            on_progress(progress)
        _enqueue_discovered_links(
            page=page,
            seed_host=seed_host,
            depth=depth,
            max_depth=limits["max_depth"],
            seen=seen,
            queue=queue,
            max_seen=max_seen,
            disallows=disallows,
        )
        return page

    while queue and fetched + failed < limits["max_pages"]:
        _assert_not_cancelled(db, audit.id)

        # Homepage (depth 0) always runs alone so hard-fail policy stays clear.
        if not homepage_ok and queue[0][1] == 0:
            batch = [queue.popleft()]
        else:
            batch: list[tuple[str, int]] = []
            while (
                queue
                and len(batch) < concurrency
                and fetched + failed + len(batch) < limits["max_pages"]
            ):
                batch.append(queue.popleft())

        runnable: list[tuple[str, int]] = []
        for url, depth in batch:
            path = urlparse(url).path or "/"
            if is_disallowed(path, disallows):
                save_page(
                    db,
                    audit_id=audit.id,
                    url=url,
                    normalized_url=url,
                    depth=depth,
                    status=PAGE_STATUS_SKIPPED,
                    error_message="Blocked by robots.txt",
                )
                db.commit()
                continue
            save_page(
                db,
                audit_id=audit.id,
                url=url,
                normalized_url=url,
                depth=depth,
                status=PAGE_STATUS_FETCHING,
            )
            db.commit()
            runnable.append((url, depth))

        if not runnable:
            continue

        if len(runnable) == 1:
            url, depth = runnable[0]
            _process_result(url, depth, fetch_url(url))
        else:
            with ThreadPoolExecutor(max_workers=min(concurrency, len(runnable))) as pool:
                futures = {
                    pool.submit(fetch_url, url): (url, depth) for url, depth in runnable
                }
                for fut in as_completed(futures):
                    url, depth = futures[fut]
                    _process_result(url, depth, fut.result())

    if not homepage_ok and fetched == 0:
        raise ValueError(format_error("homepage_fetch_failed", "could not fetch seed URL"))

    if on_progress:
        on_progress(CRAWL_STAGE_LINKS)

    # Day 16: homepage screenshot (non-fatal).
    if on_progress:
        on_progress(CRAWL_STAGE_SCREENSHOTS)
    screenshot_key = None
    home_page = db.scalar(
        select(AuditPage).where(
            AuditPage.audit_id == audit.id,
            AuditPage.depth == 0,
            AuditPage.status == PAGE_STATUS_FETCHED,
        )
    )
    if home_page is not None:
        screenshot_key = capture_desktop_screenshot(
            audit.id,
            home_page.url,
            name="home",
        )
        if screenshot_key:
            home_page.screenshot_path = screenshot_key
            db.add(home_page)
            db.commit()

    # Stop at extract — Day 21+ engines run analyze → finalize in the worker.
    if on_progress:
        on_progress(CRAWL_STAGE_EXTRACT)

    db.commit()

    warning_message = None
    if failed > 0 and fetched > 0:
        warning_message = (
            f"completed_with_warnings: {failed} page(s) failed; {fetched} fetched"
        )

    return {
        "pages": count_pages(db, audit.id),
        "fetched": count_fetched_pages(db, audit.id),
        "failed": failed,
        "queued_seen": len(seen),
        "sitemap_enqueued": sitemap_enqueued,
        "stored_files": stored_files,
        "screenshot": screenshot_key,
        "warning_message": warning_message,
        "stub_mode": False,
        "limits": limits,
        "stages": {
            "start": CRAWL_STAGE_START,
            "sitemap": CRAWL_STAGE_SITEMAP,
            "homepage": CRAWL_STAGE_HOMEPAGE,
            "links": CRAWL_STAGE_LINKS,
            "screenshots": CRAWL_STAGE_SCREENSHOTS,
            "extract": CRAWL_STAGE_EXTRACT,
            "analyze": CRAWL_STAGE_ANALYZE,
            "finalize": CRAWL_STAGE_FINALIZE,
        },
    }
