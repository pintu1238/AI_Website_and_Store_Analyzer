"""Quick check: latest audits + page counts."""
from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from sqlalchemy import text

from db.session import get_session_factory


def main() -> None:
    db = get_session_factory()()
    try:
        rows = db.execute(
            text(
                """
                SELECT a.id::text, a.status, a.progress,
                       a.error_message, a.created_at, a.updated_at,
                       a.started_at, a.finished_at
                FROM audits a
                ORDER BY a.created_at DESC
                LIMIT 5
                """
            )
        ).fetchall()
        print("=== audits ===")
        for r in rows:
            print(dict(r._mapping))

        if not rows:
            return
        aid = rows[0][0]
        pages = db.execute(
            text(
                """
                SELECT status, status_code, page_type, left(url, 90) AS url,
                       left(coalesce(error_message,''), 60) AS err
                FROM audit_pages
                WHERE audit_id = CAST(:id AS uuid)
                ORDER BY created_at
                """
            ),
            {"id": aid},
        ).fetchall()
        print(f"=== pages for {aid} ({len(pages)}) ===")
        for p in pages:
            print(dict(p._mapping))
    finally:
        db.close()


if __name__ == "__main__":
    main()
