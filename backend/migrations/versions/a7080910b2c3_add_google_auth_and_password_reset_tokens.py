"""nullable password, google auth columns, password reset tokens

Revision ID: a7080910b2c3
Revises: f6a7080910b2
Create Date: 2026-11-23 12:50:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "a7080910b2c3"
down_revision: Union[str, Sequence[str], None] = "f6a7080910b2"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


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


def _has_column(table: str, column: str) -> bool:
    bind = op.get_bind()
    rows = bind.execute(
        sa.text(
            "SELECT 1 FROM information_schema.columns "
            "WHERE table_schema = 'public' AND table_name = :table AND column_name = :column"
        ),
        {"table": table, "column": column},
    ).fetchall()
    return bool(rows)


def _column_is_nullable(table: str, column: str) -> bool:
    bind = op.get_bind()
    row = bind.execute(
        sa.text(
            "SELECT is_nullable FROM information_schema.columns "
            "WHERE table_schema = 'public' AND table_name = :table AND column_name = :column"
        ),
        {"table": table, "column": column},
    ).scalar()
    return row == "YES"


def upgrade() -> None:
    if not _column_is_nullable("users", "password_hash"):
        op.alter_column(
            "users",
            "password_hash",
            existing_type=sa.String(length=255),
            nullable=True,
        )
    if not _has_column("users", "google_id"):
        op.add_column(
            "users",
            sa.Column("google_id", sa.String(length=255), nullable=True),
        )
        op.create_index(
            op.f("ix_users_google_id"),
            "users",
            ["google_id"],
            unique=True,
        )
    if not _has_column("users", "auth_provider"):
        op.add_column(
            "users",
            sa.Column(
                "auth_provider",
                sa.String(length=32),
                nullable=False,
                server_default="password",
            ),
        )
    if not _has_column("users", "avatar_url"):
        op.add_column(
            "users",
            sa.Column("avatar_url", sa.String(length=512), nullable=True),
        )
    if not _has_table("password_reset_tokens"):
        op.create_table(
            "password_reset_tokens",
            sa.Column("id", sa.UUID(), nullable=False),
            sa.Column("user_id", sa.UUID(), nullable=False),
            sa.Column("token_hash", sa.String(length=64), nullable=False),
            sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
            sa.Column("used_at", sa.DateTime(timezone=True), nullable=True),
            sa.Column(
                "created_at",
                sa.DateTime(timezone=True),
                server_default=sa.text("now()"),
                nullable=False,
            ),
            sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index(
            op.f("ix_password_reset_tokens_user_id"),
            "password_reset_tokens",
            ["user_id"],
            unique=False,
        )
        op.create_index(
            op.f("ix_password_reset_tokens_token_hash"),
            "password_reset_tokens",
            ["token_hash"],
            unique=True,
        )


def downgrade() -> None:
    if _has_table("password_reset_tokens"):
        op.drop_index(
            op.f("ix_password_reset_tokens_token_hash"),
            table_name="password_reset_tokens",
        )
        op.drop_index(
            op.f("ix_password_reset_tokens_user_id"),
            table_name="password_reset_tokens",
        )
        op.drop_table("password_reset_tokens")
    if _has_column("users", "avatar_url"):
        op.drop_column("users", "avatar_url")
    if _has_column("users", "auth_provider"):
        op.drop_column("users", "auth_provider")
    if _has_column("users", "google_id"):
        op.drop_index(op.f("ix_users_google_id"), table_name="users")
        op.drop_column("users", "google_id")
    if _column_is_nullable("users", "password_hash"):
        op.alter_column(
            "users",
            "password_hash",
            existing_type=sa.String(length=255),
            nullable=False,
        )
