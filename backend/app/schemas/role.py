from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class JobRoleBase(BaseModel):
    title: str
    division: str
    career_level: str
    description: str
    required_skills: List[str]
    is_active: bool = True

class JobRoleCreate(JobRoleBase):
    id: str

class JobRoleResponse(JobRoleBase):
    id: str
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
