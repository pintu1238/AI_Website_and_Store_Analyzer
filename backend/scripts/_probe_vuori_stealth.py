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
    context = browser.new_context(user_agent=UA, viewport={"width": 1440, "height": 900}, locale="en-US")
    context.add_init_script(
        "Object.defineProperty(navigator, 'webdriver', {get: () => undefined});"
    )
    page = context.new_page()
    response = page.goto(URL, wait_until="load", timeout=60000)
    page.wait_for_timeout(6000)
    print("http", response.status if response else None)
    print("content", len(page.content()))
    print("inner", len(page.evaluate("() => (document.body && document.body.innerText) || ''")))
    print("h1", page.evaluate("() => document.querySelector('h1')?.innerText || ''"))
    browser.close()