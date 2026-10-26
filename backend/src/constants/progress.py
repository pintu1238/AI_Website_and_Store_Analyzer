"""Map audit.progress integers to human stage labels (Day 17)."""

from constants.crawl import (
    CRAWL_STAGE_ANALYZE,
    CRAWL_STAGE_EXTRACT,
    CRAWL_STAGE_FINALIZE,
    CRAWL_STAGE_HOMEPAGE,
    CRAWL_STAGE_LINKS,
    CRAWL_STAGE_RECOMMEND,
    CRAWL_STAGE_SCREENSHOTS,
    CRAWL_STAGE_SITEMAP,
    CRAWL_STAGE_START,
)


def progress_stage_label(status: str, progress: int) -> str:
    if status == "failed":
        return "failed"
    if status == "cancelled":
        return "cancelled"
    if status == "completed" or progress >= CRAWL_STAGE_FINALIZE:
        return "done"
    if status in {"queued", "pending"} or progress <= 0:
        return "queued"
    if progress < CRAWL_STAGE_SITEMAP:
        return "starting"
    if progress < CRAWL_STAGE_HOMEPAGE:
        return "sitemap"
    if progress < CRAWL_STAGE_LINKS:
        return "crawling"
    if progress < CRAWL_STAGE_SCREENSHOTS:
        return "links_done"
    if progress < CRAWL_STAGE_EXTRACT:
        return "screenshots"
    if progress < CRAWL_STAGE_ANALYZE:
        return "extracting"
    if progress < CRAWL_STAGE_RECOMMEND:
        return "analyzing"
    if progress < CRAWL_STAGE_FINALIZE:
        return "recommending"
    return "finalizing"
