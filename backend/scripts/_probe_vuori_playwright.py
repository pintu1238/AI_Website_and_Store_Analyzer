import re

from playwright.sync_api import sync_playwright

URL = "https://vuoriclothing.com/products/seaside-pullover-hoodie-2-0-nautical"
UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
)

with sync_playwright() as p:
    browser = p.chromium.launch(
        headless=True,
        args=["--disable-blink-features=AutomationControlled"],
    )
    ctx = browser.new_context(user_agent=UA, viewport={"width": 1440, "height": 900}, locale="en-US")
    ctx.add_init_script(
        "Object.defineProperty(navigator, 'webdriver', {get: () => undefined});"
    )
    page = ctx.new_page()
    page.goto(URL, wait_until="load", timeout=60000)
    page.wait_for_timeout(8000)
    loc = page.get_by_role("button", name=re.compile(r"add.*bag", re.I))
    print("add bag locators", loc.count())
    size = page.get_by_role("button", name=re.compile(r"^M$"))
    print("size M", size.count())
    if size.count():
        size.first.click(timeout=5000)
        page.wait_for_timeout(600)
    if loc.count():
        loc.first.click(timeout=5000)
        page.wait_for_timeout(2500)
        body = page.content().lower()
        print("view bag", "view bag" in body, "checkout" in body)
    browser.close()