from pydantic import BaseModel

class CourseBase(BaseModel):
    title: str
    platform: str
    target_skill: str
    level: str
    duration_hours: int
    course_url: str
    is_free: bool = True
    rating: float = 4.8

class CourseResponse(CourseBase):
    id: str

    class Config:
        from_attributes = True
