from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, ForeignKey, Index, JSON, String, Text
from app.database import Base


class AuditLog(Base):
    __tablename__ = "audit_logs"
    __table_args__ = (
        Index("ix_audit_logs_entity_created_at", "entity_type", "created_at"),
    )

    id = Column(String(50), primary_key=True, index=True)
    actor_id = Column(String(50), ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    actor_email = Column(String(100), nullable=True)
    actor_role = Column(String(20), nullable=True)
    action = Column(String(30), nullable=False, index=True)  # CREATE, UPDATE, DELETE, SOFT_DELETE, ROLE_CHANGE
    entity_type = Column(String(50), nullable=False, index=True)  # job_role, course, skill_taxonomy, user
    entity_id = Column(String(50), nullable=False, index=True)
    summary = Column(Text, nullable=False)
    details = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)
