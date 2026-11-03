"""Ensure admin role column + admin_action_logs table, then upsert platform admin."""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
if str(SRC) not in sys.path:
    sys.path.insert(0, str(SRC))

from sqlalchemy import text

from db.session import get_engine, get_session_factory
from modules.auth.models import User
from utils.security import hash_password

ADMIN_EMAIL = "admin@signalcart.app"
ADMIN_PASSWORD = "Admin@Analyzer2026!"
ADMIN_NAME = "Platform Admin"


def main() -> None:
    engine = get_engine()
    with engine.begin() as conn:
        conn.execute(
            text(
                """
                ALTER TABLE users
                ADD COLUMN IF NOT EXISTS role VARCHAR(32) NOT NULL DEFAULT 'user'
                """
            )
        )
        conn.execute(
            text(
                """
                CREATE TABLE IF NOT EXISTS admin_action_logs (
                    id UUID PRIMARY KEY,
                    actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
                    action VARCHAR(64) NOT NULL,
                    target_type VARCHAR(64) NOT NULL,
                    target_id VARCHAR(64),
                    note TEXT,
                    meta JSONB,
                    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                )
                """
            )
        )
        conn.execute(
            text(
                """
                CREATE INDEX IF NOT EXISTS ix_admin_action_logs_created_at
                ON admin_action_logs (created_at DESC)
                """
            )
        )
        conn.execute(
            text(
                """
                CREATE INDEX IF NOT EXISTS ix_admin_action_logs_action
                ON admin_action_logs (action)
                """
            )
        )

    db = get_session_factory()()
    try:
        from sqlalchemy import select

        # Demote/disable leftover seed from early .local attempt
        legacy = db.scalar(select(User).where(User.email == "admin@analyzer.local"))
        if legacy is not None:
            legacy.role = "user"
            legacy.is_active = False
            db.add(legacy)
            db.commit()
            print("DISABLED legacy admin@analyzer.local")

        user = db.scalar(select(User).where(User.email == ADMIN_EMAIL))
        if user is None:
            user = User(
                email=ADMIN_EMAIL,
                full_name=ADMIN_NAME,
                password_hash=hash_password(ADMIN_PASSWORD),
                role="admin",
                is_active=True,
                is_verified=True,
            )
            db.add(user)
            db.commit()
            print(f"CREATED admin {ADMIN_EMAIL}")
        else:
            user.role = "admin"
            user.is_active = True
            user.is_verified = True
            user.password_hash = hash_password(ADMIN_PASSWORD)
            user.full_name = ADMIN_NAME
            db.add(user)
            db.commit()
            print(f"UPDATED admin {ADMIN_EMAIL}")
        print(f"LOGIN email={ADMIN_EMAIL}")
        print(f"LOGIN password={ADMIN_PASSWORD}")
        print("URL=/admin (after login)")
    finally:
        db.close()


if __name__ == "__main__":
    main()
