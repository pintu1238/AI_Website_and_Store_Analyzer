"""Shopify checklist HTML detectors (Day 4–7)."""

from modules.engines.detectors.pdp import PDP_DETECTORS
from modules.engines.detectors.site_cart import SITE_CART_DETECTORS
from modules.engines.detectors.trust import TRUST_DETECTORS
from modules.engines.detectors.urgency import URGENCY_DETECTORS

ACTIVE_DETECTORS = {
    **URGENCY_DETECTORS,
    **TRUST_DETECTORS,
    **PDP_DETECTORS,
    **SITE_CART_DETECTORS,
}

__all__ = [
    "ACTIVE_DETECTORS",
    "PDP_DETECTORS",
    "SITE_CART_DETECTORS",
    "TRUST_DETECTORS",
    "URGENCY_DETECTORS",
]
