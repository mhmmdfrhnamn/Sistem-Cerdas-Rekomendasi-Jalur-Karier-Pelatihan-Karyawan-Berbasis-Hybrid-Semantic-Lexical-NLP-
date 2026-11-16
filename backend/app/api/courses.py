from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app.models import Course
from app.schemas.course import CourseResponse

router = APIRouter(prefix="/courses", tags=["Katalog Pelatihan Terkurasi"])

@router.get("", response_model=List[CourseResponse])
def get_all_courses(
    skill: Optional[str] = Query(None, description="Filter berdasarkan target keahlian"),
    platform: Optional[str] = Query(None, description="Filter berdasarkan platform penyedia"),
    db: Session = Depends(get_db)
):
    """Mengambil katalog modul pelatihan dengan filter opsional"""
    query = db.query(Course)
    if skill:
        query = query.filter(Course.target_skill.ilike(f"%{skill}%"))
    if platform:
        query = query.filter(Course.platform.ilike(f"%{platform}%"))
    return query.all()
