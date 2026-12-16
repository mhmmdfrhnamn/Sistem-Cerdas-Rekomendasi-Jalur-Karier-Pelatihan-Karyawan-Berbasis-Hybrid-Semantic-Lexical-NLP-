from sqlalchemy import Column, String, Text, Boolean, Integer, Float, Index, func
from app.database import Base


class Course(Base):
    __tablename__ = "courses"

    id = Column(String(50), primary_key=True, index=True)
    title = Column(String(150), nullable=False, index=True)
    platform = Column(String(50), nullable=False, index=True)
    target_skill = Column(String(50), nullable=False, index=True)
    level = Column(String(20), nullable=False)
    duration_hours = Column(Integer, nullable=False)
    course_url = Column(Text, nullable=False)
    is_free = Column(Boolean, default=True)
    rating = Column(Float, default=4.8)


# Functional index untuk mempercepat query case-insensitive func.lower(Course.target_skill)
Index("ix_courses_lower_target_skill", func.lower(Course.target_skill))
