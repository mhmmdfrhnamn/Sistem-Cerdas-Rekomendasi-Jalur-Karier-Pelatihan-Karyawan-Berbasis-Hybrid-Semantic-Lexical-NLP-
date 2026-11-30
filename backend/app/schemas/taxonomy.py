from pydantic import BaseModel
from typing import List, Optional

class SkillTaxonomyBase(BaseModel):
    canonical_name: str
    aliases: List[str]
    category: str

class SkillTaxonomyCreate(SkillTaxonomyBase):
    id: Optional[str] = None

class SkillTaxonomyUpdate(BaseModel):
    canonical_name: Optional[str] = None
    aliases: Optional[List[str]] = None
    category: Optional[str] = None

class SkillTaxonomyResponse(SkillTaxonomyBase):
    id: str

    class Config:
        from_attributes = True
