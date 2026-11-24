import json
import re

import httpx

UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
)
u = "https://vuoriclothing.com/products/seaside-pullover-hoodie-2-0-nautical"
resp = httpx.get(u, headers={"User-Agent": UA}, follow_redirects=True, timeout=45)
print("pdp", resp.status_code)
# Shopify product json in script
m = re.search(r"gid://shopify/ProductVariant/(\d+)", resp.text)
print("gid numeric", m.group(1) if m else None)
vid = int(m.group(1)) if m else None
if vid:
    add = httpx.post(
        "https://vuoriclothing.com/cart/add.js",
        json={"items": [{"id": vid, "quantity": 1}]},
        headers={"User-Agent": UA, "Content-Type": "application/json"},
        timeout=30,
    )
    print("add", add.status_code, add.text[:300])
    cart = httpx.get("https://vuoriclothing.com/cart.js", headers={"User-Agent": UA})
    print("cart", cart.json().get("item_count"))