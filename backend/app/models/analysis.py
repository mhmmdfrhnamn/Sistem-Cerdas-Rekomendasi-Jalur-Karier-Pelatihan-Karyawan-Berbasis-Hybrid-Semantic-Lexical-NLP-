from sqlalchemy import Column, String, Float, DateTime, JSON, ForeignKey
from datetime import datetime
from app.database import Base

class AnalysisRecord(Base):
    __tablename__ = "analysis_records"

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
    created_at = Column(DateTime, default=datetime.utcnow)
