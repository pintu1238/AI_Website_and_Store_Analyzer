"""add audit_recommendations for Phase 7 AI tips

Revision ID: e5f6070809a1
Revises: d4e5f6070809
Create Date: 2026-11-18 16:50:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision: str = "e5f6070809a1"
down_revision: Union[str, Sequence[str], None] = "d4e5f6070809"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _has_table(table: str) -> bool:
    bind = op.get_bind()
    rows = bind.execute(
        sa.text(
            "SELECT 1 FROM information_schema.tables "
            "WHERE table_name = :table"
        ),
        {"table": table},
    ).fetchall()
    return bool(rows)


def upgrade() -> None:
    if _has_table("audit_recommendations"):
        return
    op.create_table(
        "audit_recommendations",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("audit_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("source", sa.String(length=32), nullable=False),
        sa.Column("model", sa.String(length=128), nullable=True),
        sa.Column("items", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column("raw_response", sa.Text(), nullable=True),
        sa.Column("error_message", sa.Text(), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(["audit_id"], ["audits.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("audit_id"),
    )
    op.create_index(
        op.f("ix_audit_recommendations_audit_id"),
        "audit_recommendations",
        ["audit_id"],
        unique=False,
    )


def downgrade() -> None:
    if not _has_table("audit_recommendations"):
        return
    op.drop_index(
        op.f("ix_audit_recommendations_audit_id"),
        table_name="audit_recommendations",
    )
    op.drop_table("audit_recommendations")
