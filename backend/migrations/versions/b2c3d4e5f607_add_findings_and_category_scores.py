"""add_findings_and_category_scores

Revision ID: b2c3d4e5f607
Revises: a1b2c3d4e5f6
Create Date: 2026-11-17 18:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision: str = "b2c3d4e5f607"
down_revision: Union[str, Sequence[str], None] = "a1b2c3d4e5f6"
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


def _has_table(table: str) -> bool:
    bind = op.get_bind()
    rows = bind.execute(
        sa.text(
            "SELECT 1 FROM information_schema.tables "
            "WHERE table_schema = 'public' AND table_name = :table"
        ),
        {"table": table},
    ).fetchall()
    return bool(rows)


def upgrade() -> None:
    if not _has_column("audits", "category_scores"):
        op.add_column(
            "audits",
            sa.Column(
                "category_scores",
                postgresql.JSONB(astext_type=sa.Text()),
                nullable=True,
            ),
        )

    # Widen overall_score if still Numeric(4, 2).
    bind = op.get_bind()
    precision = bind.execute(
        sa.text(
            "SELECT numeric_precision FROM information_schema.columns "
            "WHERE table_name = 'audits' AND column_name = 'overall_score'"
        )
    ).scalar()
    if precision is not None and int(precision) < 5:
        op.alter_column(
            "audits",
            "overall_score",
            existing_type=sa.Numeric(4, 2),
            type_=sa.Numeric(5, 2),
            existing_nullable=True,
        )

    if not _has_table("audit_findings"):
        op.create_table(
            "audit_findings",
            sa.Column("id", sa.UUID(), nullable=False),
            sa.Column("audit_id", sa.UUID(), nullable=False),
            sa.Column("page_id", sa.UUID(), nullable=True),
            sa.Column("category", sa.String(length=64), nullable=False),
            sa.Column("code", sa.String(length=64), nullable=False),
            sa.Column("severity", sa.String(length=16), nullable=False),
            sa.Column("title", sa.String(length=255), nullable=False),
            sa.Column("detail", sa.Text(), nullable=True),
            sa.Column(
                "evidence",
                postgresql.JSONB(astext_type=sa.Text()),
                nullable=True,
            ),
            sa.Column("score_impact", sa.Float(), nullable=False),
            sa.Column(
                "created_at",
                sa.DateTime(timezone=True),
                server_default=sa.text("now()"),
                nullable=False,
            ),
            sa.ForeignKeyConstraint(["audit_id"], ["audits.id"], ondelete="CASCADE"),
            sa.ForeignKeyConstraint(
                ["page_id"], ["audit_pages.id"], ondelete="SET NULL"
            ),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index(
            op.f("ix_audit_findings_audit_id"),
            "audit_findings",
            ["audit_id"],
            unique=False,
        )
        op.create_index(
            op.f("ix_audit_findings_page_id"),
            "audit_findings",
            ["page_id"],
            unique=False,
        )
        op.create_index(
            op.f("ix_audit_findings_category"),
            "audit_findings",
            ["category"],
            unique=False,
        )
        op.create_index(
            op.f("ix_audit_findings_code"),
            "audit_findings",
            ["code"],
            unique=False,
        )


def downgrade() -> None:
    if _has_table("audit_findings"):
        op.drop_index(op.f("ix_audit_findings_code"), table_name="audit_findings")
        op.drop_index(op.f("ix_audit_findings_category"), table_name="audit_findings")
        op.drop_index(op.f("ix_audit_findings_page_id"), table_name="audit_findings")
        op.drop_index(op.f("ix_audit_findings_audit_id"), table_name="audit_findings")
        op.drop_table("audit_findings")
    if _has_column("audits", "category_scores"):
        op.drop_column("audits", "category_scores")
    op.alter_column(
        "audits",
        "overall_score",
        existing_type=sa.Numeric(5, 2),
        type_=sa.Numeric(4, 2),
        existing_nullable=True,
    )
