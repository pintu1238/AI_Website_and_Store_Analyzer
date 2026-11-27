"""Crawl orchestration — fetch, storage, sitemap, BFS."""

from __future__ import annotations

import time
from collections import deque
from collections.abc import Callable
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
    PAGE_TYPE_CART,
    PAGE_TYPE_HOME,
    PAGE_TYPE_PRODUCT,
    PAGE_TYPES,
)
from constants.errors import HOMEPAGE_FATAL_CODES, format_error
from modules.audits.models import Audit, AuditPage
from modules.crawl.fetch import CrawlSession, FetchResult, fetch_url
from modules.crawl.links import (
    extract_same_host_links,
    is_disallowed,
    parse_robots_disallows,
    product_urls_from_catalog_json,
)
from modules.crawl.page_types import (
    classify_page_type,
    market_path_prefix,
    prioritize_urls,
    shopify_seed_targets,
)
from modules.crawl.playwright_fetch import rescue_failed_product_pages
from modules.crawl.screenshots import capture_desktop_screenshot
from modules.crawl.storage import cleanup_audit_storage, write_page_html
from utils.url_validation import UrlSecurityError, validate_public_url

ProgressCallback = Callable[[int], None]


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def get_crawl_limits() -> dict[str, int | float]:
    settings = get_settings()
    return {
        "max_pages": settings.crawl_max_pages,
        "max_depth": settings.crawl_max_depth,
        "concurrency": settings.crawl_concurrency,
        "sitemap_max_urls": settings.crawl_sitemap_max_urls,
        "max_product_pages": settings.crawl_max_product_pages,
        "html_max_bytes": settings.crawl_html_max_bytes,
        "excerpt_max_chars": settings.crawl_excerpt_max_chars,
        "max_seconds": settings.crawl_max_seconds,
        "coverage_seconds": getattr(settings, "crawl_coverage_seconds", 45.0),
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


def _load_robots(
    seed_url: str,
    *,
    session: CrawlSession | None = None,
) -> tuple[list[str], str | None]:
    parsed = urlparse(seed_url)
    robots_url = f"{parsed.scheme}://{parsed.netloc}/robots.txt"
    result = fetch_url(robots_url, session=session)
    body = result.html_body or result.html_excerpt
    if result.error_code or result.status_code != 200 or not body:
        return [], None
    return parse_robots_disallows(body), body


def _rekey_fetching_placeholder(
    db: Session,
    *,
    audit_id: UUID,
    requested_url: str,
    final_normalized_url: str,
) -> None:
    """Avoid orphan `fetching` rows when the store redirects (e.g. / → /en-in)."""
    if not requested_url or not final_normalized_url:
        return
    if requested_url.rstrip("/") == final_normalized_url.rstrip("/"):
        return

    placeholder = db.scalar(
        select(AuditPage).where(
            AuditPage.audit_id == audit_id,
            AuditPage.status == PAGE_STATUS_FETCHING,
            AuditPage.normalized_url == requested_url,
        )
    )
    if placeholder is None:
        return

    conflict = db.scalar(
        select(AuditPage).where(
            AuditPage.audit_id == audit_id,
            AuditPage.normalized_url == final_normalized_url,
            AuditPage.id != placeholder.id,
        )
    )
    if conflict is not None:
        db.delete(placeholder)
        db.flush()
        return

    placeholder.normalized_url = final_normalized_url
    placeholder.url = final_normalized_url
    db.add(placeholder)
    db.flush()


def _apply_fetch_to_page(
    db: Session,
    *,
    audit_id: UUID,
    depth: int,
    result: FetchResult,
) -> AuditPage:
    _rekey_fetching_placeholder(
        db,
        audit_id=audit_id,
        requested_url=result.requested_url,
        final_normalized_url=result.normalized_url or result.final_url,
    )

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
    preferred_product_url: str | None = None,
) -> int:
    """Force-queue preferred PDP + cart after homepage (PDP before cart)."""
    added = 0
    targets = shopify_seed_targets(
        seed_url,
        preferred_product_url=preferred_product_url,
    )
    for raw in reversed(prioritize_urls(targets)):
        try:
            normalized, _host = validate_public_url(raw, resolve_dns=False)
        except UrlSecurityError:
            continue
        kind = classify_page_type(normalized)
        # Cart last — Shopify often 429s /products if hit right after home + cart.
        at_front = kind != PAGE_TYPE_CART
        if _push_url(
            url=normalized,
            depth=1,
            seen=seen,
            queue=queue,
            max_seen=max_seen,
            disallows=disallows,
            front=at_front,
        ):
            added += 1
    return added


def _fetch_with_retry(url: str, *, session: CrawlSession) -> FetchResult:
    """Single-session fetch — CrawlSession already does one short 429 retry."""
    return fetch_url(url, session=session)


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
    product_candidates: int,
    max_product_candidates: int,
) -> int:
    """Returns updated product_candidates count."""
    if page.status != PAGE_STATUS_FETCHED or depth >= max_depth:
        return product_candidates
    from modules.engines.html_utils import page_html

    html = page_html(page) or page.html_excerpt or ""
    if not html:
        return product_candidates
    links = extract_same_host_links(
        html,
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
        kind = classify_page_type(link)
        if kind == PAGE_TYPE_PRODUCT:
            if product_candidates >= max_product_candidates:
                continue
            product_candidates += 1
            priority_links.append(link)
        elif kind == PAGE_TYPE_CART:
            priority_links.append(link)
        else:
            # Skip bulk collections/blogs for checklist crawls — saves budget.
            continue

    # appendleft in reverse so prioritize_urls order (cart → product) is preserved.
    for link in reversed(priority_links):
        seen.add(link)
        queue.appendleft((link, depth + 1))
    for link in other_links:
        seen.add(link)
        queue.append((link, depth + 1))
    return product_candidates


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

    seed_kind = classify_page_type(seed_normalized)
    seed_parsed = urlparse(seed_normalized)
    origin_home = f"{seed_parsed.scheme}://{seed_host}/"
    market_prefix = market_path_prefix(seed_normalized)
    preferred_product_url = (
        seed_normalized if seed_kind == PAGE_TYPE_PRODUCT else None
    )
    # Prefer market home (/en-in) when the user pasted a localized storefront URL.
    # Bare `/` often 302s and used to leave orphan `fetching` rows.
    if seed_kind == PAGE_TYPE_HOME:
        home_seed = seed_normalized
    elif market_prefix:
        home_seed = f"{seed_parsed.scheme}://{seed_host}{market_prefix}"
    else:
        home_seed = origin_home

    if on_progress:
        on_progress(CRAWL_STAGE_START)

    with CrawlSession() as session:
        # Skip robots.txt fetch — saves ~3–4s and avoids an extra Shopify hit.
        # Checklist targets (home/product/cart) are not robots-sensitive for audits.
        disallows: list[str] = []

        if on_progress:
            on_progress(CRAWL_STAGE_SITEMAP)

        # Checklist crawl skips sitemap — extra GETs burn Shopify rate limit
        # and freeze progress around 28% while waiting on 429s.
        sitemap_enqueued = 0
        if on_progress:
            on_progress(CRAWL_STAGE_HOMEPAGE)

        queue: deque[tuple[str, int]] = deque()
        seen: set[str] = set()
        if seed_normalized != home_seed:
            queue.append((seed_normalized, 0))
            seen.add(seed_normalized)
        if home_seed not in seen:
            queue.append((home_seed, 0))
            seen.add(home_seed)
        if not queue:
            queue.append((home_seed, 0))
            seen.add(home_seed)
        product_candidates = 1 if preferred_product_url else 0
        # Success target (how many PDPs we want). Few candidates only.
        max_products = max(1, int(limits.get("max_product_pages", 1)))
        # Keep candidate count tight — protected stores 429 every PDP and stall the audit.
        max_product_candidates = max(max_products + 1, 2)
        max_product_failures = 3
        sitemap_pdps_attempted = False

        fetched = 0
        failed = 0
        homepage_ok = False
        cart_ok = False
        products_fetched = 0
        product_failures = 0
        stored_files = 0
        timed_out = False
        coverage_extended = False
        max_seen = int(limits["max_pages"]) + 4
        crawl_deadline = time.monotonic() + float(limits.get("max_seconds", 75.0))

        def _drop_product_urls() -> None:
            """Remove queued PDPs (after success or repeated 429s)."""
            nonlocal queue
            kept: deque[tuple[str, int]] = deque()
            while queue:
                url, depth = queue.popleft()
                if classify_page_type(url) == PAGE_TYPE_PRODUCT:
                    continue
                kept.append((url, depth))
            queue = kept

        def _drop_extra_product_urls() -> None:
            """Only after successful PDP(s)."""
            if products_fetched < max_products:
                return
            _drop_product_urls()

        def _coverage_ready() -> bool:
            return homepage_ok and cart_ok and products_fetched >= 1

        def _products_unreachable() -> bool:
            return product_failures >= max_product_failures and products_fetched < 1

        def _ensure_coverage_window() -> None:
            """After home, keep enough wall time for ≥1 PDP + cart (Shopify home is slow)."""
            nonlocal crawl_deadline
            if _coverage_ready() or _products_unreachable():
                return
            reserve = float(limits.get("coverage_seconds", 45.0))
            crawl_deadline = max(crawl_deadline, time.monotonic() + reserve)

        def _emergency_extend_once() -> bool:
            """One extra window if cart is still missing — not for endless PDP 429 loops."""
            nonlocal crawl_deadline, coverage_extended
            if coverage_extended or _coverage_ready():
                return False
            if _products_unreachable() and cart_ok:
                return False
            # If PDPs are dead and only more products remain, don't extend.
            if _products_unreachable():
                has_cart_queued = any(
                    classify_page_type(url) == PAGE_TYPE_CART for url, _depth in queue
                )
                if not has_cart_queued:
                    return False
            coverage_extended = True
            reserve = min(20.0, float(limits.get("coverage_seconds", 45.0)))
            crawl_deadline = time.monotonic() + reserve
            return True

        def _process_result(url: str, depth: int, result: FetchResult) -> AuditPage:
            nonlocal fetched, failed, homepage_ok, cart_ok, stored_files, products_fetched
            nonlocal product_candidates, preferred_product_url, product_failures
            nonlocal sitemap_pdps_attempted
            page = _apply_fetch_to_page(
                db,
                audit_id=audit.id,
                depth=depth,
                result=result,
            )
            db.commit()
            if page.html_storage_key:
                stored_files += 1
            page_kind = classify_page_type(page.normalized_url or page.url or url)
            if page.status == PAGE_STATUS_FETCHED:
                fetched += 1
                if page_kind == PAGE_TYPE_PRODUCT:
                    products_fetched += 1
                    _drop_extra_product_urls()
                if page_kind == PAGE_TYPE_CART:
                    cart_ok = True
                if depth == 0 or page_kind == PAGE_TYPE_HOME:
                    homepage_ok = True
                    _ensure_coverage_window()
            else:
                failed += 1
                if page_kind == PAGE_TYPE_PRODUCT:
                    product_failures += 1
                    if _products_unreachable():
                        _drop_product_urls()
                if depth == 0 and result.error_code in HOMEPAGE_FATAL_CODES:
                    raise ValueError(
                        format_error(result.error_code, result.error_message)
                    )
            budget_used = fetched + failed
            if on_progress and limits["max_pages"] > 0:
                ratio = min(1.0, budget_used / limits["max_pages"])
                progress = CRAWL_STAGE_HOMEPAGE + int(
                    (CRAWL_STAGE_LINKS - CRAWL_STAGE_HOMEPAGE) * ratio
                )
                on_progress(progress)
            if not _products_unreachable():
                product_candidates = _enqueue_discovered_links(
                    page=page,
                    seed_host=seed_host,
                    depth=depth,
                    max_depth=limits["max_depth"],
                    seen=seen,
                    queue=queue,
                    max_seen=max_seen,
                    disallows=disallows,
                    product_candidates=product_candidates,
                    max_product_candidates=max_product_candidates,
                )
            if (
                products_fetched < max_products
                and product_failures == 0
                and (depth == 0 or page_kind == PAGE_TYPE_HOME)
            ):
                parsed = urlparse(page.normalized_url or page.url or url)
                if parsed.scheme and parsed.netloc:
                    origin = f"{parsed.scheme}://{parsed.netloc}"
                    catalog_pdps = product_urls_from_catalog_json(
                        session,
                        origin,
                        seed_host=seed_host,
                        market_prefix=market_prefix or market_path_prefix(
                            page.normalized_url or page.url or url
                        ),
                        limit=2,
                    )
                    for catalog_pdp in reversed(catalog_pdps[:2]):
                        preferred_product_url = preferred_product_url or catalog_pdp
                        _push_url(
                            url=catalog_pdp,
                            depth=1,
                            seen=seen,
                            queue=queue,
                            max_seen=max_seen,
                            disallows=disallows,
                            front=True,
                        )
                    if not catalog_pdps and not sitemap_pdps_attempted:
                        from modules.crawl.sitemap import product_pdp_urls_from_sitemap

                        sitemap_pdps_attempted = True
                        sitemap_pdps = product_pdp_urls_from_sitemap(
                            session,
                            origin,
                            seed_host=seed_host,
                            market_prefix=market_prefix
                            or market_path_prefix(
                                page.normalized_url or page.url or url
                            ),
                            limit=max_product_candidates,
                        )
                        for catalog_pdp in reversed(sitemap_pdps[:max(2, max_products)]):
                            preferred_product_url = preferred_product_url or catalog_pdp
                            _push_url(
                                url=catalog_pdp,
                                depth=1,
                                seen=seen,
                                queue=queue,
                                max_seen=max_seen,
                                disallows=disallows,
                                front=True,
                            )
            if homepage_ok and (depth == 0 or page_kind == PAGE_TYPE_HOME):
                _ensure_shopify_targets(
                    seed_url=home_seed,
                    seen=seen,
                    queue=queue,
                    max_seen=max_seen,
                    disallows=disallows,
                    preferred_product_url=preferred_product_url,
                )
            if products_fetched >= max_products or _products_unreachable():
                _drop_product_urls()
            return page

        while queue and fetched + failed < int(limits["max_pages"]):
            _assert_not_cancelled(db, audit.id)
            # Checklist crawl: home + cart + ≥1 product is enough — stop early.
            if _coverage_ready():
                break
            # Protected stores: after a couple PDP 429s, finish with home+cart instead of looping.
            if homepage_ok and cart_ok and _products_unreachable():
                break
            if homepage_ok and _products_unreachable():
                _drop_product_urls()
                if not queue:
                    break
            # Never abandon a queued cart solely because home was slow.
            if time.monotonic() >= crawl_deadline:
                if homepage_ok and not _coverage_ready() and queue and _emergency_extend_once():
                    continue
                timed_out = True
                break

            batch = [queue.popleft()] if queue else []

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

            url, depth = runnable[0]
            # Heartbeat so UI does not sit frozen at ~28% during HTTP waits.
            if on_progress:
                budget_used = fetched + failed
                ratio = min(1.0, (budget_used + 0.5) / max(1, int(limits["max_pages"])))
                on_progress(
                    CRAWL_STAGE_HOMEPAGE
                    + int((CRAWL_STAGE_LINKS - CRAWL_STAGE_HOMEPAGE) * ratio)
                )
            _process_result(url, depth, _fetch_with_retry(url, session=session))

        if not homepage_ok and fetched == 0:
            raise ValueError(
                format_error("homepage_fetch_failed", "could not fetch seed URL")
            )

        rescued_products = rescue_failed_product_pages(
            db,
            audit.id,
            max_rescues=max(1, int(limits.get("max_product_pages", 1))),
        )
        if rescued_products:
            products_fetched += rescued_products
            fetched += rescued_products
            failed = max(0, failed - rescued_products)

        if on_progress:
            on_progress(CRAWL_STAGE_LINKS)

        # Day 16: homepage screenshot (non-fatal).
        if on_progress:
            on_progress(CRAWL_STAGE_SCREENSHOTS)
        screenshot_key = None
        home_candidates = db.scalars(
            select(AuditPage).where(
                AuditPage.audit_id == audit.id,
                AuditPage.status == PAGE_STATUS_FETCHED,
            )
        ).all()
        home_page = None
        for candidate in home_candidates:
            if classify_page_type(candidate.normalized_url or candidate.url) == PAGE_TYPE_HOME:
                home_page = candidate
                break
        if home_page is None and home_candidates:
            home_page = home_candidates[0]
        if home_page is not None:
            captured = capture_desktop_screenshot(
                audit.id,
                home_page.url,
                name="home",
            )
            if captured:
                screenshot_key, screenshot_bytes = captured
                home_page.screenshot_path = screenshot_key
                home_page.screenshot_bytes = screenshot_bytes
                db.add(home_page)
                db.commit()

        # Stop at extract — engines run analyze → finalize in the worker.
        if on_progress:
            on_progress(CRAWL_STAGE_EXTRACT)

        db.commit()

        warning_message = None
        if timed_out:
            warning_message = (
                f"crawl_budget: stopped after {int(limits.get('max_seconds', 45))}s; "
                f"{fetched} fetched, {failed} failed"
            )
        elif products_fetched < 1 and product_failures > 0 and homepage_ok:
            warning_message = (
                f"completed_with_warnings: product pages blocked (HTTP 429); "
                f"{fetched} fetched"
            )
        elif failed > 0 and fetched > 0:
            # Soft warning only when checklist coverage is incomplete.
            # Extra PDP 429s after we already have home+product+cart are noise.
            if homepage_ok and cart_ok and products_fetched >= 1:
                warning_message = None
            else:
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
