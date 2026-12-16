from sqlalchemy import Column, String, Text, Boolean, DateTime, JSON, LargeBinary
from datetime import datetime, timezone
from app.database import Base

class JobRole(Base):
    __tablename__ = "job_roles"

    id = Column(String(50), primary_key=True, index=True)
    title = Column(String(100), nullable=False, index=True)
    division = Column(String(50), nullable=False, index=True)
    career_level = Column(String(30), nullable=False)
    description = Column(Text, nullable=False)
    required_skills = Column(JSON, nullable=False)  # List of string skill names
    embedding_blob = Column(LargeBinary, nullable=True)  # Precomputed vector embedding
    is_active = Column(Boolean, default=True, index=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
