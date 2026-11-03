"""Day 5 — Trust / social-proof checklist detectors."""

from __future__ import annotations

import re

from modules.audits.models import Audit, AuditPage
from modules.engines.detectors.common import (
    html_attrs_blob,
    home_pages,
    join_html,
    product_pages,
    search_any,
    soup_and_text,
)

_REVIEW_VIDEO = re.compile(
    r"review\s+video|video\s+review|customer\s+video|ugc[-_ ]?video|"
    r"youtube\.com/embed|player\.vimeo|loox|fera|video-reviews|"
    r"in\s+action|see\s+(?:our|it)\s+in\s+action|watch\s+(?:&|and)\s+shop|"
    r"customer\s+review\s+videos?|ugc[-_ ]?reels?|shoppable\s+video",
    re.I,
)
_PAYMENT = re.compile(
    r"\bvisa\b|\bmastercard\b|\bmaster\s*card\b|\bpaypal\b|\bamex\b|"
    r"american\s+express|\bapple\s*pay\b|\bgoogle\s*pay\b|\bshop\s*pay\b|"
    r"\bupi\b|payment[-_ ]?(?:icon|logo|method|badge)|accepted\s+payments",
    re.I,
)
_REVIEWS_SECTION = re.compile(
    r"customer\s+reviews|product\s+reviews|rating\s+breakdown|"
    r"verified\s+buyer|reviews?\s+section|write\s+a\s+review|"
    r"star[-_ ]?rating|judgeme|yotpo|okendo|loox",
    re.I,
)
_PHOTO_REVIEWS = re.compile(
    r"with\s+photos?|reviews?\s+with\s+(?:photos?|images?)|"
    r"photo\s+reviews?|customer\s+photos?|buyer\s+photos?|"
    r"shopper\s+photos?|ugc[-_ ]?(?:photo|image|gallery)|"
    r"review[-_ ]?(?:photo|image)s?|photos?\s+from\s+customers?|"
    r"filter.*photos?|photos?\s+only|loox|stamped\.io|"
    r"okendo.*photo|yotpo.*(?:media|photo|image)|"
    r"judgeme.*(?:picture|photo|image)",
    re.I,
)
_PHOTO_REVIEW_SELECTORS = (
    "[class*='review-photo'],[class*='review_photo'],"
    "[class*='review-image'],[class*='review_image'],"
    "[class*='photo-review'],[class*='photos-from'],"
    "[class*='ugc-photo'],[class*='ugc_gallery'],"
    "[class*='loox'],[data-loox],"
    "[class*='jdgm-rev'] img,[class*='yotpo'] [class*='media'],"
    "[aria-label*='with photos'],[aria-label*='photo reviews'],"
    "button[aria-label*='Photos'],a[href*='with_photos']"
)
_RATING_ABOVE = re.compile(
    r"loved\s+by\s+\d+|based\s+on\s+\d+\s+reviews?|"
    r"\d+(?:\.\d+)?\s*/\s*5|\d+(?:\.\d+)?\s+out\s+of\s+5|"
    r"★★★★|⭐⭐⭐⭐",
    re.I,
)
_BRAND_MARQUEE = re.compile(
    r"\bmarquee\b|logo[-_ ]?(?:slider|carousel|bar|reel)|"
    r"as\s+seen\s+(?:in|on)|featured\s+(?:in|on)|press[-_ ]?logos|"
    r"brand[-_ ]?logos|media[-_ ]?logos|trusted[-_ ]by",
    re.I,
)
_TRUST_BITS = [
    re.compile(r"free\s+shipping|fast\s+shipping|ships?\s+in\s+\d|2[-–]3\s+days", re.I),
    re.compile(r"secure\s+(?:payment|checkout)|ssl|encrypted\s+checkout", re.I),
    re.compile(r"money[- ]back|satisfaction\s+guarantee|risk[- ]free", re.I),
    re.compile(r"24\s*/?\s*7|customer\s+support|always\s+here\s+to\s+help", re.I),
]


def detect_review_videos(audit: Audit, pages: list[AuditPage]) -> bool:
    targets = product_pages(pages) or home_pages(pages) or pages
    html = join_html(targets)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    if search_any(_REVIEW_VIDEO, text, attrs, html):
        return True
    videos = soup.find_all(["video", "iframe"])
    if not videos:
        return False
    # Videos near review copy count as review videos.
    return bool(re.search(r"review|customer|testimonial", text, re.I)) and len(videos) >= 1


def detect_payment_logos(audit: Audit, pages: list[AuditPage]) -> bool:
    html = join_html(pages)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    if search_any(_PAYMENT, text, attrs, html):
        return True
    # Common payment image alts/filenames
    for img in soup.find_all("img"):
        blob = " ".join(
            [
                str(img.get("alt") or ""),
                str(img.get("src") or ""),
                str(img.get("class") or ""),
            ]
        ).lower()
        if _PAYMENT.search(blob):
            return True
    return False


def detect_reviews_section(audit: Audit, pages: list[AuditPage]) -> bool:
    targets = product_pages(pages) or pages
    html = join_html(targets)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    if not search_any(_REVIEWS_SECTION, text, attrs):
        return False
    # Prefer evidence of multiple reviews or a star breakdown.
    multi = bool(
        re.search(r"\b\d+\s+reviews?\b|5\s*star|4\s*star|rating\s+breakdown", text, re.I)
    )
    review_nodes = soup.select(
        "[class*='review'],[id*='review'],[class*='yotpo'],[class*='judgeme']"
    )
    return multi or len(review_nodes) >= 2


def detect_photo_reviews(audit: Audit, pages: list[AuditPage]) -> bool:
    """Customer-uploaded review photos (UGC), not the product studio gallery."""
    targets = product_pages(pages) or home_pages(pages) or pages
    html = join_html(targets)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)

    if soup.select_one(_PHOTO_REVIEW_SELECTORS):
        return True
    if search_any(_PHOTO_REVIEWS, text, attrs, html):
        return True

    # Images nested inside review widgets (not the main product gallery alone).
    review_roots = soup.select(
        "[class*='review'],[id*='review'],[class*='yotpo'],[class*='judgeme'],"
        "[class*='okendo'],[class*='loox'],[class*='stamped']"
    )
    photo_hits = 0
    for root in review_roots:
        for img in root.find_all("img"):
            classes = img.get("class") or []
            class_blob = (
                " ".join(classes) if isinstance(classes, list) else str(classes)
            )
            blob = " ".join(
                [
                    str(img.get("alt") or ""),
                    str(img.get("src") or ""),
                    class_blob,
                ]
            ).lower()
            if re.search(r"star|icon|badge|sprite|pixel|1x1|visa|mastercard", blob):
                continue
            photo_hits += 1
            if photo_hits >= 2:
                return True
    return False


def detect_rating_above_title(audit: Audit, pages: list[AuditPage]) -> bool:
    targets = product_pages(pages) or pages
    html = join_html(targets)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    if search_any(_RATING_ABOVE, text):
        return True
    # Star widgets near the primary product heading.
    h1 = soup.find(["h1", "h2"])
    if h1 is None:
        return False
    # Look at previous siblings / parent chunk
    parent = h1.parent
    chunk = ""
    if parent is not None:
        chunk = parent.get_text(" ", strip=True).lower()
    prev = h1.find_previous(string=True)
    if prev:
        chunk = f"{str(prev).lower()} {chunk}"
    return bool(
        re.search(r"★|⭐|\d+(?:\.\d+)?\s*/\s*5|reviews?|rating", chunk, re.I)
    )


def detect_brand_marquee(audit: Audit, pages: list[AuditPage]) -> bool:
    targets = home_pages(pages) or pages
    html = join_html(targets)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    if search_any(_BRAND_MARQUEE, text, attrs, html):
        return True
    return bool(
        soup.select_one(
            "marquee,[class*='marquee'],[class*='logo-slider'],"
            "[class*='logo-carousel'],[class*='brand-logos']"
        )
    )


def detect_trust_benefits(audit: Audit, pages: list[AuditPage]) -> bool:
    html = join_html(home_pages(pages) or pages)
    _soup, text = soup_and_text(html)
    if not text:
        return False
    hits = sum(1 for pattern in _TRUST_BITS if pattern.search(text))
    return hits >= 2


TRUST_DETECTORS = {
    "review_videos": detect_review_videos,
    "payment_logos": detect_payment_logos,
    "reviews_section": detect_reviews_section,
    "photo_reviews": detect_photo_reviews,
    "rating_above_title": detect_rating_above_title,
    "brand_marquee": detect_brand_marquee,
    "trust_benefits": detect_trust_benefits,
}
