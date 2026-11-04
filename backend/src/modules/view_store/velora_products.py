from __future__ import annotations

from typing import Any, Literal

Collection = Literal["all", "best-sellers", "new"]
Sort = Literal["featured", "best", "price-asc", "price-desc", "newest"]

PRICE_MIN = 799
PRICE_MAX = 3499

PRODUCTS: list[dict[str, Any]] = [
    {
        "id": "zip-hoodie",
        "name": "Zip Hoodie",
        "category": "sweaters",
        "price": 2099,
        "compareAt": 3399,
        "rating": 4.1,
        "reviews": 22,
        "featured": 1,
        "isNew": False,
        "bestSeller": True,
        "image": "./media/hoodie.jpg",
        "href": "./product.html",
        "badge": "Sale",
    },
    {
        "id": "oversized-sweatshirt",
        "name": "Oversized Sweatshirt",
        "category": "sweaters",
        "price": 1799,
        "compareAt": 4699,
        "rating": 4.1,
        "reviews": 22,
        "featured": 2,
        "isNew": True,
        "bestSeller": False,
        "image": "./media/flash-sweat.jpg",
        "href": "./shop.html",
        "badge": "Sale",
    },
    {
        "id": "velvet-crop-top",
        "name": "Velvet Crop Top",
        "category": "tops",
        "price": 1299,
        "compareAt": 3899,
        "rating": 4.0,
        "reviews": 22,
        "featured": 3,
        "isNew": True,
        "bestSeller": False,
        "image": "./media/flash-velvet.jpg",
        "href": "./shop.html",
        "badge": "Sale",
    },
    {
        "id": "tailored-blazer",
        "name": "Tailored Blazer",
        "category": "jackets",
        "price": 3299,
        "compareAt": 5299,
        "rating": 4.2,
        "reviews": 22,
        "featured": 0,
        "isNew": True,
        "bestSeller": True,
        "image": "./media/blazer-1.jpg",
        "href": "./product.html",
        "badge": "Sale",
    },
    {
        "id": "classic-denim-jacket",
        "name": "Classic Denim Jacket",
        "category": "jackets",
        "price": 2799,
        "compareAt": 4499,
        "rating": 4.1,
        "reviews": 22,
        "featured": 4,
        "isNew": False,
        "bestSeller": True,
        "image": "./media/denim-jacket.jpg",
        "href": "./shop.html",
        "badge": "Sale",
    },
    {
        "id": "matching-knit-set",
        "name": "Matching Knit Set",
        "category": "coords",
        "price": 2699,
        "compareAt": 4299,
        "rating": 4.0,
        "reviews": 22,
        "featured": 5,
        "isNew": True,
        "bestSeller": True,
        "image": "./media/knit-set.jpg",
        "href": "./shop.html",
        "badge": "Sale",
    },
    {
        "id": "sequin-party-dress",
        "name": "Sequin Party Dress",
        "category": "dresses",
        "price": 3499,
        "compareAt": 5599,
        "rating": 4.1,
        "reviews": 22,
        "featured": 6,
        "isNew": False,
        "bestSeller": True,
        "image": "./media/sequin.jpg",
        "href": "./shop.html",
        "badge": "Sale",
    },
    {
        "id": "bodycon-party-dress",
        "name": "Bodycon Party Dress",
        "category": "dresses",
        "price": 2099,
        "compareAt": 3399,
        "rating": 4.2,
        "reviews": 22,
        "featured": 7,
        "isNew": False,
        "bestSeller": True,
        "image": "./media/bodycon.jpg",
        "href": "./shop.html",
        "badge": "Sale",
    },
    {
        "id": "midi-wrap-dress",
        "name": "Midi Wrap Dress",
        "category": "dresses",
        "price": 2199,
        "compareAt": 3499,
        "rating": 4.0,
        "reviews": 22,
        "featured": 8,
        "isNew": True,
        "bestSeller": True,
        "image": "./media/midi.jpg",
        "href": "./shop.html",
        "badge": "Sale",
    },
    {
        "id": "mini-a-line-skirt",
        "name": "Mini A-Line Skirt",
        "category": "skirts",
        "price": 1299,
        "compareAt": 3699,
        "rating": 4.0,
        "reviews": 22,
        "featured": 9,
        "isNew": True,
        "bestSeller": False,
        "image": "./media/flash-skirt.jpg",
        "href": "./shop.html",
        "badge": "Sale",
    },
    {
        "id": "flared-denim-jeans",
        "name": "Flared Denim Jeans",
        "category": "denim",
        "price": 2599,
        "compareAt": 4199,
        "rating": 4.2,
        "reviews": 22,
        "featured": 10,
        "isNew": False,
        "bestSeller": True,
        "image": "./media/flared.jpg",
        "href": "./shop.html",
        "badge": "Sale",
    },
    {
        "id": "mom-fit-jeans",
        "name": "Mom Fit Jeans",
        "category": "denim",
        "price": 2399,
        "compareAt": 3899,
        "rating": 4.0,
        "reviews": 22,
        "featured": 11,
        "isNew": False,
        "bestSeller": True,
        "image": "./media/mom.jpg",
        "href": "./shop.html",
        "badge": "Sale",
    },
    {
        "id": "wide-leg-dark-jeans",
        "name": "Wide-Leg Dark Jeans",
        "category": "denim",
        "price": 2799,
        "compareAt": 4499,
        "rating": 4.1,
        "reviews": 22,
        "featured": 12,
        "isNew": True,
        "bestSeller": True,
        "image": "./media/wideleg.jpg",
        "href": "./shop.html",
        "badge": "Sale",
    },
    {
        "id": "wide-leg-trousers",
        "name": "Wide-Leg Trousers",
        "category": "trousers",
        "price": 2499,
        "compareAt": 3999,
        "rating": 4.0,
        "reviews": 18,
        "featured": 13,
        "isNew": True,
        "bestSeller": False,
        "image": "./media/style-trousers.jpg",
        "href": "./shop.html",
        "badge": "Sale",
    },
    {
        "id": "high-waist-soft-shorts",
        "name": "High-Waist Soft Shorts",
        "category": "shorts",
        "price": 1499,
        "compareAt": 2499,
        "rating": 4.0,
        "reviews": 16,
        "featured": 14,
        "isNew": True,
        "bestSeller": False,
        "image": "./media/style-shorts.jpg",
        "href": "./shop.html",
        "badge": "Sale",
    },
    {
        "id": "party-wide-leg-jumpsuit",
        "name": "Party Wide-Leg Jumpsuit",
        "category": "jumpsuits",
        "price": 2999,
        "compareAt": 4799,
        "rating": 4.1,
        "reviews": 20,
        "featured": 15,
        "isNew": False,
        "bestSeller": False,
        "image": "./media/style-jumpsuit.jpg",
        "href": "./shop.html",
        "badge": "Sale",
    },
]


def filter_products(
    *,
    collection: Collection = "all",
    categories: list[str] | None = None,
    min_price: int | None = None,
    max_price: int | None = None,
    sort: Sort = "featured",
) -> dict[str, Any]:
    cats = [c for c in (categories or []) if c]
    lo = PRICE_MIN if min_price is None else int(min_price)
    hi = PRICE_MAX if max_price is None else int(max_price)

    pool = list(PRODUCTS)
    if collection == "best-sellers":
        pool = [p for p in pool if p["bestSeller"]]
    elif collection == "new":
        pool = [p for p in pool if p["isNew"]]

    category_counts: dict[str, int] = {}
    for p in pool:
        key = str(p["category"])
        category_counts[key] = category_counts.get(key, 0) + 1

    items = [
        p
        for p in pool
        if lo <= int(p["price"]) <= hi
        and (not cats or str(p["category"]) in cats)
    ]

    if sort == "price-asc":
        items.sort(key=lambda p: int(p["price"]))
    elif sort == "price-desc":
        items.sort(key=lambda p: int(p["price"]), reverse=True)
    elif sort == "best":
        items.sort(key=lambda p: (-float(p["rating"]), int(p["featured"])))
    elif sort == "newest":
        items.sort(key=lambda p: (-int(bool(p["isNew"])), int(p["featured"])))
    else:
        items.sort(key=lambda p: int(p["featured"]))

    return {
        "items": items,
        "total": len(pool),
        "filtered": len(items),
        "priceMin": PRICE_MIN,
        "priceMax": PRICE_MAX,
        "categoryCounts": category_counts,
        "filters": {
            "collection": collection,
            "categories": cats,
            "minPrice": lo,
            "maxPrice": hi,
            "sort": sort,
        },
    }
