"""store homepage screenshot bytes for multi-service deploys

Revision ID: f6a7080910b2
Revises: e5f6070809a1
Create Date: 2026-11-18 18:25:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "f6a7080910b2"
down_revision: Union[str, Sequence[str], None] = "e5f6070809a1"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _has_column(table: str, column: str) -> bool:
    bind = op.get_bind()
    rows = bind.execute(
        sa.text(
            "SELECT 1 FROM information_schema.columns "
            "WHERE table_name = :table AND column_name = :column"
        ),
        {"table": table, "column": column},
    ).fetchall()
    return bool(rows)


def upgrade() -> None:
    if not _has_column("audit_pages", "screenshot_bytes"):
        op.add_column(
            "audit_pages",
            sa.Column("screenshot_bytes", sa.LargeBinary(), nullable=True),
        )


def downgrade() -> None:
    if _has_column("audit_pages", "screenshot_bytes"):
        op.drop_column("audit_pages", "screenshot_bytes")
