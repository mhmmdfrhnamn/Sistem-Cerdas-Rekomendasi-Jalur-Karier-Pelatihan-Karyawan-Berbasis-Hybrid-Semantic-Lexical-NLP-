"""Add user_course_progress table for Phase 3 learning progress tracking.

Revision ID: 0005_add_user_course_progress
Revises: 0004_add_audit_logs_table
Create Date: 2026-12-23 23:40:00
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0005_add_user_course_progress"
down_revision: Union[str, None] = "0004_add_audit_logs_table"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    if not sa.inspect(bind).has_table("user_course_progress"):
        op.create_table(
            "user_course_progress",
            sa.Column("id", sa.String(length=50), nullable=False),
            sa.Column("user_id", sa.String(length=50), nullable=False),
            sa.Column("course_id", sa.String(length=50), nullable=False),
            sa.Column("status", sa.String(length=20), nullable=False, server_default="not_started"),
            sa.Column("certificate_url", sa.String(length=300), nullable=True),
            sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
            sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
            sa.ForeignKeyConstraint(["course_id"], ["courses.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
            sa.UniqueConstraint("user_id", "course_id", name="uq_user_course_progress"),
        )
        op.create_index("ix_user_course_progress_user_id", "user_course_progress", ["user_id"])


def downgrade() -> None:
    bind = op.get_bind()
    if sa.inspect(bind).has_table("user_course_progress"):
        op.drop_index("ix_user_course_progress_user_id", table_name="user_course_progress")
        op.drop_table("user_course_progress")
