"""Add S3-02 performance indexes for history, analytics, roles, courses, and users.

Revision ID: 0002_add_performance_indexes
Revises: 0001_initial_schema
Create Date: 2026-12-16 07:22:00
"""
from typing import Sequence, Union

from alembic import op

revision: str = "0002_add_performance_indexes"
down_revision: Union[str, None] = "0001_initial_schema"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_index(
        "ix_analysis_records_user_id_created_at",
        "analysis_records",
        ["user_id", "created_at"],
        unique=False,
        if_not_exists=True,
    )
    op.create_index(
        "ix_analysis_records_created_at",
        "analysis_records",
        ["created_at"],
        unique=False,
        if_not_exists=True,
    )
    op.create_index(
        "ix_analysis_records_top_role_id",
        "analysis_records",
        ["top_role_id"],
        unique=False,
        if_not_exists=True,
    )
    op.create_index(
        "ix_job_roles_is_active",
        "job_roles",
        ["is_active"],
        unique=False,
        if_not_exists=True,
    )
    op.create_index(
        "ix_courses_platform",
        "courses",
        ["platform"],
        unique=False,
        if_not_exists=True,
    )
    op.create_index(
        "ix_users_role",
        "users",
        ["role"],
        unique=False,
        if_not_exists=True,
    )


def downgrade() -> None:
    op.drop_index("ix_users_role", table_name="users", if_exists=True)
    op.drop_index("ix_courses_platform", table_name="courses", if_exists=True)
    op.drop_index("ix_job_roles_is_active", table_name="job_roles", if_exists=True)
    op.drop_index("ix_analysis_records_top_role_id", table_name="analysis_records", if_exists=True)
    op.drop_index("ix_analysis_records_created_at", table_name="analysis_records", if_exists=True)
    op.drop_index("ix_analysis_records_user_id_created_at", table_name="analysis_records", if_exists=True)
