from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, Query

from modules.view_store.velora_products import filter_products

router = APIRouter(prefix="/view-store", tags=["view-store"])

Collection = Literal["all", "best-sellers", "new"]
Sort = Literal["featured", "best", "price-asc", "price-desc", "newest"]


@router.get("/velora/products")
def velora_products(
    collection: Collection = Query("all"),
    category: str | None = Query(
        None,
        description="Comma-separated category ids, e.g. denim,dresses",
    ),
    categories: str | None = Query(None),
    minPrice: int | None = Query(None, ge=0),
    maxPrice: int | None = Query(None, ge=0),
    sort: Sort = Query("featured"),
) -> dict:
    raw = category or categories or ""
    cats = [c.strip() for c in raw.split(",") if c.strip()]
    return filter_products(
        collection=collection,
        categories=cats,
        min_price=minPrice,
        max_price=maxPrice,
        sort=sort,
    )
