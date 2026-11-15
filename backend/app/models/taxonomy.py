from sqlalchemy import Column, String, JSON
from app.database import Base

class SkillTaxonomy(Base):
    __tablename__ = "skill_taxonomies"

    id = Column(String(50), primary_key=True, index=True)
    canonical_name = Column(String(100), unique=True, index=True, nullable=False)
    aliases = Column(JSON, nullable=False)  # List of lower-case aliases
    category = Column(String(50), nullable=False, index=True)
