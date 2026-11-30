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
    id: Optional[str] = None

class JobRoleUpdate(BaseModel):
    title: Optional[str] = None
    division: Optional[str] = None
    career_level: Optional[str] = None
    description: Optional[str] = None
    required_skills: Optional[List[str]] = None
    is_active: Optional[bool] = None

class JobRoleResponse(JobRoleBase):
    id: str
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
