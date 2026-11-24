import re
import httpx

UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
)
r = httpx.get(
    "https://www.wearfigs.com/pages/women-home",
    headers={"User-Agent": UA},
    timeout=60,
)
html = r.text
print("status", r.status_code, "len", len(html))
paths = set(re.findall(r'["\'](/products/[a-z0-9\-]+)', html, re.I))
print("quoted /products", len(paths), list(paths)[:8])
paths2 = set(re.findall(r"https://www\.wearfigs\.com/products/[a-z0-9\-]+", html, re.I))
print("absolute", len(paths2), list(paths2)[:8])
plain = set(re.findall(r"/products/[a-z0-9\-]{4,}", html, re.I))
print("any /products", len(plain), list(plain)[:8])
handles = re.findall(r'"handle"\s*:\s*"([a-z0-9\-]+)"', html, re.I)
print("handles", len(handles), handles[:8])
# escaped slashes in JSON
escaped = re.findall(r"\\/products\\/([a-z0-9\-]+)", html, re.I)
print("escaped", len(escaped), escaped[:8])

for u in [
    "https://www.wearfigs.com/sitemap.xml",
    "https://www.wearfigs.com/sitemap_products_1.xml",
    "https://www.wearfigs.com/collections/scrub-tops-womens",
]:
    try:
        s = httpx.get(u, headers={"User-Agent": UA}, timeout=30, follow_redirects=True)
        print(u, s.status_code, len(s.text), s.text[:120].replace("\n", " "))
    except Exception as e:
        print(u, "ERR", e)