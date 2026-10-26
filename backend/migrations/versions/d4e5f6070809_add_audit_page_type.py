"""add audit_pages.page_type for Shopify crawl roles

Revision ID: d4e5f6070809
Revises: c3d4e5f60708
Create Date: 2026-11-18 11:30:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "d4e5f6070809"
down_revision: Union[str, Sequence[str], None] = "c3d4e5f60708"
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
    if not _has_column("audit_pages", "page_type"):
        op.add_column(
            "audit_pages",
            sa.Column(
                "page_type",
                sa.String(length=32),
                nullable=False,
                server_default="other",
            ),
        )
        op.create_index(
            "ix_audit_pages_page_type",
            "audit_pages",
            ["page_type"],
            unique=False,
        )


def downgrade() -> None:
    if _has_column("audit_pages", "page_type"):
        op.drop_index("ix_audit_pages_page_type", table_name="audit_pages")
        op.drop_column("audit_pages", "page_type")
