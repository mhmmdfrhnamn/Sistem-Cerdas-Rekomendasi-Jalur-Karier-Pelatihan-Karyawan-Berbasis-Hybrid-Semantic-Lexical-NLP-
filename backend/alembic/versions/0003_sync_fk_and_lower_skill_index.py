"""Add functional index lower(target_skill) on courses and sync analysis_records FK ondelete rules.

Revision ID: 0003_sync_fk_and_lower_skill
Revises: 0002_add_performance_indexes
Create Date: 2026-12-16 07:32:00
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0003_sync_fk_and_lower_skill"
down_revision: Union[str, None] = "0002_add_performance_indexes"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _needs_analysis_fk_sync(conn) -> bool:
    inspector = sa.inspect(conn)
    fks = inspector.get_foreign_keys("analysis_records")
    by_col = {}
    for fk in fks:
        cols = tuple(fk.get("constrained_columns") or [])
        by_col[cols] = (fk.get("options") or {}).get("ondelete")
    return (
        by_col.get(("user_id",)) != "SET NULL"
        or by_col.get(("top_role_id",)) != "RESTRICT"
    )


def upgrade() -> None:
    op.create_index(
        "ix_courses_lower_target_skill",
        "courses",
        [sa.text("lower(target_skill)")],
        unique=False,
        if_not_exists=True,
    )

    conn = op.get_bind()
    if conn.dialect.name == "sqlite" and _needs_analysis_fk_sync(conn):
        # Rebuild tabel analysis_records secara atomik pada SQLite lama agar FK ondelete konsisten
        # dengan model SQLAlchemy & migrasi 0001_initial_schema (PostgreSQL / DB baru sudah sesuai).
        op.execute("PRAGMA foreign_keys=OFF")
        try:
            with op.batch_alter_table(
                "analysis_records",
                recreate="always",
                copy_from=sa.Table(
                    "analysis_records",
                    sa.MetaData(),
                    sa.Column("id", sa.String(length=50), primary_key=True, nullable=False),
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
                    sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="SET NULL"),
                    sa.ForeignKeyConstraint(["top_role_id"], ["job_roles.id"], ondelete="RESTRICT"),
                ),
            ):
                pass
            op.create_index("ix_analysis_records_id", "analysis_records", ["id"], unique=False, if_not_exists=True)
            op.create_index("ix_analysis_records_user_id_created_at", "analysis_records", ["user_id", "created_at"], unique=False, if_not_exists=True)
            op.create_index("ix_analysis_records_created_at", "analysis_records", ["created_at"], unique=False, if_not_exists=True)
            op.create_index("ix_analysis_records_top_role_id", "analysis_records", ["top_role_id"], unique=False, if_not_exists=True)
        finally:
            op.execute("PRAGMA foreign_keys=ON")


def downgrade() -> None:
    op.drop_index("ix_courses_lower_target_skill", table_name="courses", if_exists=True)
