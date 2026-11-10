"""Title-case helpers for user-facing audit narrative (findings + recommendations)."""

from __future__ import annotations

import re

ACRONYMS = {
    "AI",
    "UI/UX",
    "FAQ",
    "ATC",
    "WCAG",
    "OWASP",
    "LCP",
    "CLS",
    "INP",
    "PDP",
    "URL",
    "API",
    "HTML",
    "HTTP",
    "HTTPS",
    "SSR",
    "V1",
    "V2",
}

MINOR_TITLE_WORDS = {
    "a",
    "an",
    "the",
    "and",
    "but",
    "or",
    "for",
    "nor",
    "on",
    "at",
    "to",
    "from",
    "by",
    "in",
    "of",
    "as",
    "with",
    "vs",
    "vs.",
}

PROPER_PHRASES: tuple[str, ...] = tuple(
    sorted(
        [
            "Apple Pay/Google Pay",
            "Money-Back Guarantee",
            "Product Customizer",
            "Secure Payments",
            "Secure Payment",
            "Express Pay",
            "Infinite Scroll",
            "Judge.me",
            "Shopify Functions",
            "Google Pay",
            "Apple Pay",
            "Shop Pay",
            "PayPal",
            "Shopify",
            "Trust Badges",
            "Free Shipping",
            "Add to Cart",
            "Show on PDP",
            "Shop Now",
            "You May Also Like",
            "Buy with Shop Pay",
            "24/7 Support",
            "24/7",
            "Dawn",
            "Sense",
        ],
        key=len,
        reverse=True,
    )
)

_SEGMENT_RE = re.compile(r"^([A-Za-z0-9'’]+)([^A-Za-z0-9'’]*)$")


def _capitalize_word(word: str) -> str:
    upper = word.upper()
    if upper in ACRONYMS or word in ACRONYMS:
        return upper
    if re.fullmatch(r"[A-Z0-9]{2,}", word or ""):
        return word
    if not word:
        return word
    return word[0].upper() + word[1:].lower()


def _capitalize_segment(segment: str) -> str:
    match = _SEGMENT_RE.match(segment)
    if not match:
        return _capitalize_word(segment)
    return _capitalize_word(match.group(1)) + match.group(2)


def _capitalize_token(token: str) -> str:
    if token == "&":
        return token
    if re.fullmatch(r"vs\.?", token, flags=re.IGNORECASE):
        return "Vs."
    parts = re.split(r"([-/&])", token)
    out: list[str] = []
    for part in parts:
        if part in "-/&":
            out.append(part)
        else:
            out.append(_capitalize_segment(part))
    return "".join(out)


def to_heading_case(text: str) -> str:
    return " ".join(_capitalize_token(t) for t in text.strip().split())


def _minor_word(token: str) -> bool:
    core = re.sub(r"[^a-z'.]", "", token.lower())
    return core in MINOR_TITLE_WORDS


def _fix_quoted_phrases(text: str) -> str:
    def single_quote(match: re.Match[str]) -> str:
        return f"'{to_heading_case(match.group(1))}'"

    def double_quote(match: re.Match[str]) -> str:
        return f'"{to_heading_case(match.group(1))}"'

    text = re.sub(r"'([^']*)'", single_quote, text)
    return re.sub(r'"([^"]*)"', double_quote, text)


def _apply_proper_phrases(text: str) -> str:
    out = text
    for phrase in PROPER_PHRASES:
        pattern = re.escape(phrase).replace(r"\ ", r"\s+")
        out = re.sub(pattern, phrase, out, flags=re.IGNORECASE)
    return out


def to_main_title_case(text: str) -> str:
    prepared = _fix_quoted_phrases(text.strip())
    tokens = prepared.split()
    if not tokens:
        return text

    titled = " ".join(
        token.lower()
        if index > 0 and _minor_word(token)
        else _capitalize_token(token)
        for index, token in enumerate(tokens)
    )
    return _apply_proper_phrases(titled)


def format_audit_narrative(text: str | None) -> str | None:
    if text is None:
        return None
    stripped = text.strip()
    if not stripped:
        return text
    return to_main_title_case(stripped)