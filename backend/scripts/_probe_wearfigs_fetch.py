import time

import httpx

UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
)
s = httpx.Client(headers={"User-Agent": UA}, follow_redirects=True, timeout=45)
home = s.get("https://www.wearfigs.com/")
print("home", home.status_code)
time.sleep(0.25)
pdp = "https://www.wearfigs.com/products/womens-high-waisted-dowa-scrub-pants"
r1 = s.get(pdp, headers={"Referer": str(home.url)})
print("pdp1", r1.status_code)
time.sleep(0.25)
r2 = s.get(pdp)
print("pdp2", r2.status_code)
cart = s.get("https://www.wearfigs.com/cart", headers={"Referer": pdp})
print("cart", cart.status_code)