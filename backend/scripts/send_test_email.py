"""Send one SMTP connectivity message. Prints no passwords.

Default recipient: development@code-crafters.solutions
Override: python scripts/send_test_email.py other@example.com
"""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
if str(SRC) not in sys.path:
    sys.path.insert(0, str(SRC))

from utils.email import password_reset_email, send_email  # noqa: E402

DEFAULT_TO = "development@code-crafters.solutions"
TEST_RESET_URL = "https://example.invalid/reset-password?token=day3-smtp-connectivity-test"


def main() -> None:
    to = sys.argv[1].strip() if len(sys.argv) > 1 else DEFAULT_TO
    subject, html_body, text_body = password_reset_email(TEST_RESET_URL)
    subject = f"[SMTP test] {subject}"
    banner = (
        "This is a Day 3 SMTP connectivity test. "
        "The link is not a real reset token.\n\n"
    )
    html_banner = (
        "<p><strong>SMTP connectivity test.</strong> "
        "The link below is not a real reset token.</p>"
    )
    send_email(to, subject, html_banner + html_body, banner + text_body)
    print(f"sent to={to} subject={subject}")


if __name__ == "__main__":
    main()
