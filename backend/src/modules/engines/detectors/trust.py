"""Day 5 — Trust / social-proof checklist detectors (Layer 1 pattern pack)."""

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

_REVIEW_APPS = (
    r"judgeme|judge\.me|jdgm|yotpo|okendo|loox|stamped\.io|stampedio|"
    r"fera|reviews\.io|trustpilot|rivyo|areviews|opinew|lai\s*reviews|"
    r"product\s*reviews\s*by|shopify[-_ ]?product[-_ ]?reviews|"
    r"junip|vitalia|ryviu|aliexpress[-_ ]?reviews"
)

_REVIEW_VIDEO = re.compile(
    r"review\s+video|video\s+review|customer\s+video|ugc[-_ ]?video|"
    r"youtube\.com/embed|youtu\.be/|player\.vimeo|vimeo\.com|"
    r"loox|fera|video-reviews|shoppable[-_ ]?video|"
    r"in\s+action|see\s+(?:our|it)\s+in\s+action|watch\s+(?:&|and)\s+shop|"
    r"customer\s+review\s+videos?|ugc[-_ ]?reels?|tiktok[-_ ]?embed|"
    r"reels?\s+section|video\s+testimonials?|"
    r"customer[-_ ]?stories|real[-_ ]?customer[-_ ]?video",
    re.I,
)
_PAYMENT = re.compile(
    r"\bvisa\b|\bmastercard\b|\bmaster\s*card\b|\bmaestro\b|\bpaypal\b|"
    r"\bamex\b|american\s+express|\bdiscover\b|\bjcb\b|"
    r"\bapple\s*pay\b|\bgoogle\s*pay\b|\bshop\s*pay\b|\bamazon\s*pay\b|"
    r"\bupi\b|\brupay\b|\bpaytm\b|\bphonepe\b|\bgpay\b|"
    r"\bklarna\b|\bafterpay\b|\bclearpay\b|\baffirm\b|\bsezzle\b|"
    r"\bideal\b|\bbancontact\b|\bsofort\b|"
    r"payment[-_ ]?(?:icon|logo|method|badge|list)|accepted\s+payments|"
    r"we\s+accept|secure\s+payments?|payment[-_ ]?methods",
    re.I,
)
_REVIEWS_SECTION = re.compile(
    rf"customer\s+reviews|product\s+reviews|rating\s+breakdown|"
    rf"verified\s+buyer|verified\s+purchase|reviews?\s+section|"
    rf"write\s+a\s+review|leave\s+a\s+review|star[-_ ]?rating|"
    rf"what\s+(?:our\s+)?customers\s+(?:say|are\s+saying)|"
    rf"testimonials?|{_REVIEW_APPS}",
    re.I,
)
_PHOTO_REVIEWS = re.compile(
    r"with\s+photos?|reviews?\s+with\s+(?:photos?|images?)|"
    r"photo\s+reviews?|customer\s+photos?|buyer\s+photos?|"
    r"shopper\s+photos?|ugc[-_ ]?(?:photo|image|gallery)|"
    r"review[-_ ]?(?:photo|image)s?|photos?\s+from\s+customers?|"
    r"filter.*photos?|photos?\s+only|media\s+gallery|"
    r"customer[-_ ]?gallery|real[-_ ]?customer[-_ ]?photos?|"
    r"loox|stamped\.io|stampedio|"
    r"okendo.*(?:photo|media|image)|yotpo.*(?:media|photo|image)|"
    r"judgeme.*(?:picture|photo|image)|jdgm.*(?:picture|photo|image)|"
    r"stamped.*(?:photo|media|image)",
    re.I,
)
_PHOTO_REVIEW_SELECTORS = (
    "[class*='review-photo'],[class*='review_photo'],"
    "[class*='review-image'],[class*='review_image'],"
    "[class*='photo-review'],[class*='photos-from'],"
    "[class*='ugc-photo'],[class*='ugc_gallery'],[class*='ugc-gallery'],"
    "[class*='loox'],[data-loox],"
    "[class*='jdgm-rev'] img,[class*='jdgm'] [class*='picture'],"
    "[class*='yotpo'] [class*='media'],[class*='yotpo'] img,"
    "[class*='okendo'] img,[class*='stamped'] img,"
    "[aria-label*='with photos'],[aria-label*='photo reviews'],"
    "button[aria-label*='Photos'],a[href*='with_photos'],"
    "[data-review-photo],[class*='customer-photo']"
)
_RATING_ABOVE = re.compile(
    r"loved\s+by\s+\d+|based\s+on\s+\d+\s+reviews?|"
    r"\d+(?:\.\d+)?\s*/\s*5|\d+(?:\.\d+)?\s+out\s+of\s+5|"
    r"\d+(?:\.\d+)?\s+stars?|\(\d+\s+reviews?\)|"
    r"★★★★|⭐⭐⭐⭐|rating\s+snippet|"
    r"aggregate[-_ ]?rating|product[-_ ]?rating",
    re.I,
)
_BRAND_MARQUEE = re.compile(
    r"\bmarquee\b|logo[-_ ]?(?:slider|carousel|bar|reel|strip|cloud)|"
    r"as\s+seen\s+(?:in|on)|featured\s+(?:in|on)|press[-_ ]?logos?|"
    r"brand[-_ ]?logos?|media[-_ ]?logos?|trusted[-_ ]by|"
    r"our\s+(?:partners|clients|brands)|in\s+the\s+press|"
    r"logo[-_ ]?list|partner[-_ ]?logos?|social[-_ ]?proof[-_ ]?logos?",
    re.I,
)
_TRUST_BITS = [
    re.compile(
        r"free\s+shipping|fast\s+shipping|ships?\s+in\s+\d|"
        r"2[-–]3\s+days|same[-_ ]?day\s+ship|express\s+delivery|"
        r"worldwide\s+shipping|free\s+delivery",
        re.I,
    ),
    re.compile(
        r"secure\s+(?:payment|checkout)|ssl|encrypted\s+checkout|"
        r"safe\s+(?:&|and)\s+secure|pci[-_ ]?dss|buyer\s+protection",
        re.I,
    ),
    re.compile(
        r"money[- ]back|satisfaction\s+guarantee|risk[- ]free|"
        r"\d+[-\s]?day\s+(?:returns?|guarantee|warranty)|"
        r"easy\s+returns?|hassle[-_ ]?free\s+returns?",
        re.I,
    ),
    re.compile(
        r"24\s*/?\s*7|customer\s+support|always\s+here\s+to\s+help|"
        r"live\s+chat|dedicated\s+support|help\s+center|"
        r"contact\s+(?:us|support)",
        re.I,
    ),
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
    return bool(re.search(r"review|customer|testimonial|ugc|reel", text, re.I)) and (
        len(videos) >= 1
    )


def detect_payment_logos(audit: Audit, pages: list[AuditPage]) -> bool:
    html = join_html(pages)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    if search_any(_PAYMENT, text, attrs, html):
        return True
    if soup.select_one(
        "[class*='payment-icon'],[class*='payment_icon'],"
        "[class*='payment-logo'],[class*='payment-methods'],"
        "[class*='list-payment'],[aria-label*='payment']"
    ):
        return True
    for img in soup.find_all("img"):
        blob = " ".join(
            [
                str(img.get("alt") or ""),
                str(img.get("src") or ""),
                str(img.get("class") or ""),
                str(img.get("title") or ""),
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
    if not search_any(_REVIEWS_SECTION, text, attrs, html):
        return False
    multi = bool(
        re.search(
            r"\b\d+\s+reviews?\b|5\s*star|4\s*star|rating\s+breakdown|"
            r"average\s+rating|verified\s+(?:buyer|purchase)",
            text,
            re.I,
        )
    )
    review_nodes = soup.select(
        "[class*='review'],[id*='review'],[class*='yotpo'],"
        "[class*='judgeme'],[class*='jdgm'],[class*='okendo'],"
        "[class*='loox'],[class*='stamped'],[class*='testimonial']"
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

    review_roots = soup.select(
        "[class*='review'],[id*='review'],[class*='yotpo'],[class*='judgeme'],"
        "[class*='jdgm'],[class*='okendo'],[class*='loox'],[class*='stamped'],"
        "[class*='testimonial']"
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
            if re.search(
                r"star|icon|badge|sprite|pixel|1x1|visa|mastercard|logo",
                blob,
            ):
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
    if soup.select_one(
        "[class*='product-rating'],[class*='rating-badge'],"
        "[class*='jdgm-prev-badge'],[class*='yotpo-stars'],"
        "[itemprop='aggregateRating'],[class*='star-rating']"
    ):
        return True
    h1 = soup.find(["h1", "h2"])
    if h1 is None:
        return False
    parent = h1.parent
    chunk = ""
    if parent is not None:
        chunk = parent.get_text(" ", strip=True).lower()
    prev = h1.find_previous(string=True)
    if prev:
        chunk = f"{str(prev).lower()} {chunk}"
    return bool(
        re.search(r"★|⭐|\d+(?:\.\d+)?\s*/\s*5|reviews?|rating|stars?", chunk, re.I)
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
            "[class*='logo-carousel'],[class*='logo_bar'],"
            "[class*='brand-logos'],[class*='press-logos'],"
            "[class*='trusted-by'],[class*='logo-list'],"
            "[class*='partner-logos'],[data-section-type*='logo']"
        )
    )


def detect_trust_benefits(audit: Audit, pages: list[AuditPage]) -> bool:
    html = join_html(home_pages(pages) or pages)
    soup, text = soup_and_text(html)
    if not text:
        return False
    hits = sum(1 for pattern in _TRUST_BITS if pattern.search(text))
    if hits >= 2:
        return True
    # Icon-row trust blocks often use short labels in attrs/classes.
    if soup:
        attrs = html_attrs_blob(soup)
        attr_hits = sum(1 for pattern in _TRUST_BITS if pattern.search(attrs))
        if attr_hits >= 2:
            return True
        if soup.select_one(
            "[class*='trust-badge'],[class*='trust-icons'],"
            "[class*='benefit-icons'],[class*='usp-'],"
            "[class*='shipping-badge'],[class*='guarantee']"
        ) and hits >= 1:
            return True
    return False


TRUST_DETECTORS = {
    "review_videos": detect_review_videos,
    "payment_logos": detect_payment_logos,
    "reviews_section": detect_reviews_section,
    "photo_reviews": detect_photo_reviews,
    "rating_above_title": detect_rating_above_title,
    "brand_marquee": detect_brand_marquee,
    "trust_benefits": detect_trust_benefits,
}
