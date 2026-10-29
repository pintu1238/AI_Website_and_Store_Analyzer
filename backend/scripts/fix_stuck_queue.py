"""Clear Celery unacked lock + requeue queued audits after worker crash."""

from __future__ import annotations

import sys
from pathlib import Path
from uuid import UUID

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from redis import Redis
from sqlalchemy import text

from config.settings import get_settings
from db.session import get_session_factory
from tasks.audit_jobs import enqueue_audit_job


def main() -> int:
    settings = get_settings()
    r = Redis.from_url(settings.redis_url)
    for key in ("unacked", "unacked_mutex", "unacked_index"):
        print("deleted", key, r.delete(key))
    print("purged celery list", r.delete("celery"))

    db = get_session_factory()()
    try:
        stuck = db.execute(
            text(
                """
                UPDATE audits
                SET status = 'failed',
                    error_message = 'worker_restart: task was stuck (queue/unacked). Retry the scan.',
                    finished_at = NOW(),
                    updated_at = NOW()
                WHERE status = 'running' AND progress < 100
                RETURNING id::text, progress
                """
            )
        ).fetchall()
        print("failed_stuck_running", [dict(x._mapping) for x in stuck])

        queued = db.execute(
            text(
                """
                SELECT id::text FROM audits
                WHERE status = 'queued' AND progress = 0
                ORDER BY created_at ASC
                """
            )
        ).fetchall()
        print("queued_to_reenqueue", [q[0] for q in queued])

        for row in queued:
            aid = UUID(row[0])
            tid = enqueue_audit_job(aid)
            db.execute(
                text(
                    """
                    UPDATE audit_jobs
                    SET celery_task_id = :tid,
                        status = 'queued',
                        last_error = NULL,
                        updated_at = NOW()
                    WHERE audit_id = :aid
                    """
                ),
                {"tid": tid, "aid": str(aid)},
            )
            print("requeued", aid, tid)
        db.commit()
        print("celery_llen_after", r.llen("celery"))
    finally:
        db.close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
