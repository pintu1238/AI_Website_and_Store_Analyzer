"""day23_25_headers_summary

Revision ID: c3d4e5f60708
Revises: b2c3d4e5f607
Create Date: 2026-11-17 18:20:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision: str = "c3d4e5f60708"
down_revision: Union[str, Sequence[str], None] = "b2c3d4e5f607"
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
    if not _has_column("audit_pages", "response_headers"):
        op.add_column(
            "audit_pages",
            sa.Column(
                "response_headers",
                postgresql.JSONB(astext_type=sa.Text()),
                nullable=True,
            ),
        )
    if not _has_column("audits", "summary"):
        op.add_column("audits", sa.Column("summary", sa.Text(), nullable=True))
    if not _has_column("audits", "strengths"):
        op.add_column(
            "audits",
            sa.Column(
                "strengths",
                postgresql.JSONB(astext_type=sa.Text()),
                nullable=True,
            ),
        )
    if not _has_column("audits", "weaknesses"):
        op.add_column(
            "audits",
            sa.Column(
                "weaknesses",
                postgresql.JSONB(astext_type=sa.Text()),
                nullable=True,
            ),
        )


def downgrade() -> None:
    if _has_column("audits", "weaknesses"):
        op.drop_column("audits", "weaknesses")
    if _has_column("audits", "strengths"):
        op.drop_column("audits", "strengths")
    if _has_column("audits", "summary"):
        op.drop_column("audits", "summary")
    if _has_column("audit_pages", "response_headers"):
        op.drop_column("audit_pages", "response_headers")
