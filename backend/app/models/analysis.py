from sqlalchemy import Boolean, Column, String, Text, Float, DateTime, JSON, ForeignKey, Index
from datetime import datetime, timezone
from app.database import Base

class AnalysisRecord(Base):
    __tablename__ = "analysis_records"
    __table_args__ = (
        Index("ix_analysis_records_user_id_created_at", "user_id", "created_at"),
        Index("ix_analysis_records_created_at", "created_at"),
        Index("ix_analysis_records_top_role_id", "top_role_id"),
    )

    id = Column(String(50), primary_key=True, index=True)
    user_id = Column(String(50), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    candidate_name = Column(String(100), default="Kandidat Anonim")
    extracted_skills = Column(JSON, nullable=False)
    top_role_id = Column(String(50), ForeignKey("job_roles.id", ondelete="RESTRICT"), nullable=False)
    top_role_title = Column(String(100), nullable=False)
    overall_match_score = Column(Float, nullable=False)
    lexical_score = Column(Float, nullable=False)
    semantic_score = Column(Float, nullable=False)
    missing_skills = Column(JSON, nullable=False)
    recommended_course_ids = Column(JSON, nullable=False)
    feedback_helpful = Column(Boolean, nullable=True)
    feedback_note = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
