"""Initial TALENTA v2.0 3NF schema (SQLite & PostgreSQL compatible).

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-12-16 07:20:00
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0001_initial_schema"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.String(length=50), nullable=False),
        sa.Column("full_name", sa.String(length=100), nullable=False),
        sa.Column("email", sa.String(length=100), nullable=False),
        sa.Column("hashed_password", sa.String(length=255), nullable=True),
        sa.Column("role", sa.String(length=20), nullable=True),
        sa.Column("current_title", sa.String(length=100), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_users_id", "users", ["id"], unique=False)
    op.create_index("ix_users_email", "users", ["email"], unique=True)

    op.create_table(
        "job_roles",
        sa.Column("id", sa.String(length=50), nullable=False),
        sa.Column("title", sa.String(length=100), nullable=False),
        sa.Column("division", sa.String(length=50), nullable=False),
        sa.Column("career_level", sa.String(length=30), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("required_skills", sa.JSON(), nullable=False),
        sa.Column("embedding_blob", sa.LargeBinary(), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_job_roles_id", "job_roles", ["id"], unique=False)
    op.create_index("ix_job_roles_title", "job_roles", ["title"], unique=False)
    op.create_index("ix_job_roles_division", "job_roles", ["division"], unique=False)

    op.create_table(
        "courses",
        sa.Column("id", sa.String(length=50), nullable=False),
        sa.Column("title", sa.String(length=150), nullable=False),
        sa.Column("platform", sa.String(length=50), nullable=False),
        sa.Column("target_skill", sa.String(length=50), nullable=False),
        sa.Column("level", sa.String(length=20), nullable=False),
        sa.Column("duration_hours", sa.Integer(), nullable=False),
        sa.Column("course_url", sa.Text(), nullable=False),
        sa.Column("is_free", sa.Boolean(), nullable=True),
        sa.Column("rating", sa.Float(), nullable=True),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_courses_id", "courses", ["id"], unique=False)
    op.create_index("ix_courses_title", "courses", ["title"], unique=False)
    op.create_index("ix_courses_target_skill", "courses", ["target_skill"], unique=False)

    op.create_table(
        "skill_taxonomies",
        sa.Column("id", sa.String(length=50), nullable=False),
        sa.Column("canonical_name", sa.String(length=100), nullable=False),
        sa.Column("aliases", sa.JSON(), nullable=False),
        sa.Column("category", sa.String(length=50), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_skill_taxonomies_id", "skill_taxonomies", ["id"], unique=False)
    op.create_index("ix_skill_taxonomies_canonical_name", "skill_taxonomies", ["canonical_name"], unique=True)
    op.create_index("ix_skill_taxonomies_category", "skill_taxonomies", ["category"], unique=False)

    op.create_table(
        "analysis_records",
        sa.Column("id", sa.String(length=50), nullable=False),
        sa.Column("user_id", sa.String(length=50), nullable=True),
        sa.Column("candidate_name", sa.String(length=100), nullable=True),
        sa.Column("extracted_skills", sa.JSON(), nullable=False),
        sa.Column("top_role_id", sa.String(length=50), nullable=False),
        sa.Column("top_role_title", sa.String(length=100), nullable=False),
        sa.Column("overall_match_score", sa.Float(), nullable=False),
        sa.Column("lexical_score", sa.Float(), nullable=False),
        sa.Column("semantic_score", sa.Float(), nullable=False),
        sa.Column("missing_skills", sa.JSON(), nullable=False),
        sa.Column("recommended_course_ids", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(["top_role_id"], ["job_roles.id"], ondelete="RESTRICT"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_analysis_records_id", "analysis_records", ["id"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_analysis_records_id", table_name="analysis_records")
    op.drop_table("analysis_records")

    op.drop_index("ix_skill_taxonomies_category", table_name="skill_taxonomies")
    op.drop_index("ix_skill_taxonomies_canonical_name", table_name="skill_taxonomies")
    op.drop_index("ix_skill_taxonomies_id", table_name="skill_taxonomies")
    op.drop_table("skill_taxonomies")

    op.drop_index("ix_courses_target_skill", table_name="courses")
    op.drop_index("ix_courses_title", table_name="courses")
    op.drop_index("ix_courses_id", table_name="courses")
    op.drop_table("courses")

    op.drop_index("ix_job_roles_division", table_name="job_roles")
    op.drop_index("ix_job_roles_title", table_name="job_roles")
    op.drop_index("ix_job_roles_id", table_name="job_roles")
    op.drop_table("job_roles")

    op.drop_index("ix_users_email", table_name="users")
    op.drop_index("ix_users_id", table_name="users")
    op.drop_table("users")
