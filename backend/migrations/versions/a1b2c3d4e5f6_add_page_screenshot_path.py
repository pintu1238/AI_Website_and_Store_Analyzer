"""add_page_screenshot_path

Revision ID: a1b2c3d4e5f6
Revises: cb82dad0eeed
Create Date: 2026-11-17 17:30:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "a1b2c3d4e5f6"
down_revision: Union[str, Sequence[str], None] = "cb82dad0eeed"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "audit_pages",
        sa.Column("screenshot_path", sa.String(length=1024), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("audit_pages", "screenshot_path")
