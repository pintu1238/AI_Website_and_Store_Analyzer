"""Crawl pipeline limits and stage progress (Day 11+)."""

PAGE_STATUS_PENDING = "pending"
PAGE_STATUS_FETCHING = "fetching"
PAGE_STATUS_FETCHED = "fetched"
PAGE_STATUS_FAILED = "failed"
PAGE_STATUS_SKIPPED = "skipped"

PAGE_STATUSES = {
    PAGE_STATUS_PENDING,
    PAGE_STATUS_FETCHING,
    PAGE_STATUS_FETCHED,
    PAGE_STATUS_FAILED,
    PAGE_STATUS_SKIPPED,
}

# Shopify-oriented page roles (Day 3+).
PAGE_TYPE_HOME = "home"
PAGE_TYPE_PRODUCT = "product"
PAGE_TYPE_CART = "cart"
PAGE_TYPE_OTHER = "other"

PAGE_TYPES = {
    PAGE_TYPE_HOME,
    PAGE_TYPE_PRODUCT,
    PAGE_TYPE_CART,
    PAGE_TYPE_OTHER,
}

# Lower number = fetch sooner when prioritizing the crawl queue.
PAGE_TYPE_PRIORITY = {
    # Prefer PDP before cart so checklist engines get product HTML sooner.
    PAGE_TYPE_PRODUCT: 0,
    PAGE_TYPE_CART: 1,
    PAGE_TYPE_HOME: 2,
    PAGE_TYPE_OTHER: 3,
}

# Defaults — overridable via settings.
DEFAULT_CRAWL_MAX_PAGES = 20
DEFAULT_CRAWL_MAX_DEPTH = 2
DEFAULT_CRAWL_CONCURRENCY = 2

# Progress checkpoints for worker stages (Day 17 will refine with real crawl).
CRAWL_STAGE_START = 5
CRAWL_STAGE_SITEMAP = 15
CRAWL_STAGE_HOMEPAGE = 25
CRAWL_STAGE_LINKS = 55
CRAWL_STAGE_SCREENSHOTS = 65
CRAWL_STAGE_EXTRACT = 80
# Day 21+: analyzers run after crawl extract checkpoint.
CRAWL_STAGE_ANALYZE = 90
CRAWL_STAGE_RECOMMEND = 95
CRAWL_STAGE_FINALIZE = 100
