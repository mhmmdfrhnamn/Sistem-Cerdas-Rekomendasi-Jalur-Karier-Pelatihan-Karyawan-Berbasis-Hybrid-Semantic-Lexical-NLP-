"""Add audit_logs table for S3-03 persistent master-data audit trail.

Revision ID: 0004_add_audit_logs_table
Revises: 0003_sync_fk_and_lower_skill
Create Date: 2026-12-16 07:38:00
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0004_add_audit_logs_table"
down_revision: Union[str, None] = "0003_sync_fk_and_lower_skill"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    if not sa.inspect(bind).has_table("audit_logs"):
        op.create_table(
            "audit_logs",
            sa.Column("id", sa.String(length=50), nullable=False),
            sa.Column("actor_id", sa.String(length=50), nullable=True),
            sa.Column("actor_email", sa.String(length=100), nullable=True),
            sa.Column("actor_role", sa.String(length=20), nullable=True),
            sa.Column("action", sa.String(length=30), nullable=False),
            sa.Column("entity_type", sa.String(length=50), nullable=False),
            sa.Column("entity_id", sa.String(length=50), nullable=False),
            sa.Column("summary", sa.Text(), nullable=False),
            sa.Column("details", sa.JSON(), nullable=True),
            sa.Column("created_at", sa.DateTime(), nullable=True),
            sa.ForeignKeyConstraint(["actor_id"], ["users.id"], ondelete="SET NULL"),
            sa.PrimaryKeyConstraint("id"),
        )
    op.create_index("ix_audit_logs_id", "audit_logs", ["id"], unique=False, if_not_exists=True)
    op.create_index("ix_audit_logs_actor_id", "audit_logs", ["actor_id"], unique=False, if_not_exists=True)
    op.create_index("ix_audit_logs_action", "audit_logs", ["action"], unique=False, if_not_exists=True)
    op.create_index("ix_audit_logs_entity_type", "audit_logs", ["entity_type"], unique=False, if_not_exists=True)
    op.create_index("ix_audit_logs_entity_id", "audit_logs", ["entity_id"], unique=False, if_not_exists=True)
    op.create_index("ix_audit_logs_created_at", "audit_logs", ["created_at"], unique=False, if_not_exists=True)
    op.create_index("ix_audit_logs_entity_created_at", "audit_logs", ["entity_type", "created_at"], unique=False, if_not_exists=True)


def downgrade() -> None:
    op.drop_index("ix_audit_logs_entity_created_at", table_name="audit_logs", if_exists=True)
    op.drop_index("ix_audit_logs_created_at", table_name="audit_logs", if_exists=True)
    op.drop_index("ix_audit_logs_entity_id", table_name="audit_logs", if_exists=True)
    op.drop_index("ix_audit_logs_entity_type", table_name="audit_logs", if_exists=True)
    op.drop_index("ix_audit_logs_action", table_name="audit_logs", if_exists=True)
    op.drop_index("ix_audit_logs_actor_id", table_name="audit_logs", if_exists=True)
    op.drop_index("ix_audit_logs_id", table_name="audit_logs", if_exists=True)
    if sa.inspect(op.get_bind()).has_table("audit_logs"):
        op.drop_table("audit_logs")
