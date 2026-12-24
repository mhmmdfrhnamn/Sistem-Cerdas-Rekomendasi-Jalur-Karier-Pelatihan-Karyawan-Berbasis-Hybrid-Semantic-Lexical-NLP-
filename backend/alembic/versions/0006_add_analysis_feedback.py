"""Add recommendation feedback columns to analysis_records.

Revision ID: 0006_add_analysis_feedback
Revises: 0005_add_user_course_progress
Create Date: 2026-12-24 13:25:00
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0006_add_analysis_feedback"
down_revision: Union[str, None] = "0005_add_user_course_progress"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if inspector.has_table("analysis_records"):
        cols = {c["name"] for c in inspector.get_columns("analysis_records")}
        if "feedback_helpful" not in cols:
            op.add_column("analysis_records", sa.Column("feedback_helpful", sa.Boolean(), nullable=True))
        if "feedback_note" not in cols:
            op.add_column("analysis_records", sa.Column("feedback_note", sa.Text(), nullable=True))


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if inspector.has_table("analysis_records"):
        cols = {c["name"] for c in inspector.get_columns("analysis_records")}
        if "feedback_note" in cols:
            op.drop_column("analysis_records", "feedback_note")
        if "feedback_helpful" in cols:
            op.drop_column("analysis_records", "feedback_helpful")
