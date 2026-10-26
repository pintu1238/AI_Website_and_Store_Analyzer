"""Mark long-running crawls as failed so the queue can move."""
from __future__ import annotations

import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from sqlalchemy import text

from db.session import get_session_factory


def main() -> None:
    db = get_session_factory()()
    try:
        cutoff = datetime.now(timezone.utc) - timedelta(minutes=2)
        result = db.execute(
            text(
                """
                UPDATE audits
                SET status = 'failed',
                    error_message = 'crawl_timeout: stuck during crawl (rate-limit / long wait)',
                    finished_at = NOW(),
                    updated_at = NOW()
                WHERE status = 'running'
                  AND (updated_at < :cutoff OR started_at < :cutoff)
                RETURNING id::text, progress
                """
            ),
            {"cutoff": cutoff},
        )
        rows = result.fetchall()
        db.execute(
            text(
                """
                UPDATE audit_jobs j
                SET status = a.status,
                    last_error = a.error_message
                FROM audits a
                WHERE j.audit_id = a.id
                  AND a.error_message LIKE 'crawl_timeout:%'
                  AND a.finished_at > NOW() - INTERVAL '1 minute'
                """
            )
        )
        db.commit()
        print(f"failed {len(rows)} stuck audits")
        for r in rows:
            print(dict(r._mapping))
    finally:
        db.close()


if __name__ == "__main__":
    main()
