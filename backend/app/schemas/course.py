from pydantic import BaseModel
from typing import Optional

class CourseBase(BaseModel):
    title: str
    platform: str
    target_skill: str
    level: str
    duration_hours: int
    course_url: str
    is_free: bool = True
    rating: float = 4.8

class CourseCreate(CourseBase):
    id: Optional[str] = None

class CourseUpdate(BaseModel):
    title: Optional[str] = None
    platform: Optional[str] = None
    target_skill: Optional[str] = None
    level: Optional[str] = None
    duration_hours: Optional[int] = None
    course_url: Optional[str] = None
    is_free: Optional[bool] = None
    rating: Optional[float] = None

class CourseResponse(CourseBase):
    id: str

    class Config:
        from_attributes = True
