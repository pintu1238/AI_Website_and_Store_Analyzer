"""Build submission PDF from AUDIT_SYSTEM_WORKING_GUIDE.html (Playwright Chromium)."""

from __future__ import annotations

import sys
from pathlib import Path

DOCS = Path(__file__).resolve().parent
HTML = DOCS / "AUDIT_SYSTEM_WORKING_GUIDE.html"
PDF = DOCS / "AI-Website-Analyzer-System-Guide.pdf"


def main() -> int:
    if not HTML.is_file():
        print(f"Missing source HTML: {HTML}", file=sys.stderr)
        return 1
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("Install playwright in backend venv: pip install playwright", file=sys.stderr)
        return 1

    uri = HTML.resolve().as_uri()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True)
        try:
            page = browser.new_page()
            page.goto(uri, wait_until="networkidle")
            page.pdf(
                path=str(PDF),
                format="A4",
                print_background=True,
                margin={"top": "18mm", "right": "16mm", "bottom": "18mm", "left": "16mm"},
                display_header_footer=True,
                header_template=(
                    "<div style='font-size:9px;width:100%;text-align:center;"
                    "color:#64748b;padding-top:4px;'>Shopify Store Analyzer — System &amp; Tools Guide</div>"
                ),
                footer_template=(
                    "<div style='font-size:9px;width:100%;text-align:center;"
                    "color:#64748b;'><span class='pageNumber'></span> / <span class='totalPages'></span></div>"
                ),
            )
        finally:
            browser.close()

    print(f"Wrote {PDF} ({PDF.stat().st_size // 1024} KB)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())