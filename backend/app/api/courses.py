import uuid
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import or_
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app.models import Course, User
from app.schemas.course import CourseResponse, CourseCreate, CourseUpdate
from app.api.auth import require_roles
from app.services.audit import record_audit_log

router = APIRouter(prefix="/courses", tags=["Katalog Pelatihan Terkurasi"])

@router.get("", response_model=List[CourseResponse])
def get_all_courses(
    skill: Optional[str] = Query(None, description="Filter berdasarkan target keahlian"),
    platform: Optional[str] = Query(None, description="Filter berdasarkan platform penyedia"),
    q: Optional[str] = Query(None, max_length=100, description="Pencarian judul kursus, skill, platform, atau level"),
    skip: int = Query(0, ge=0, description="Jumlah data yang dilewati (offset pagination)"),
    limit: Optional[int] = Query(None, ge=1, le=200, description="Batas jumlah data per halaman (maks 200)"),
    response: Response = None,
    db: Session = Depends(get_db)
):
    """Mengambil katalog modul pelatihan dengan filter, pencarian server-side (?q=) & pagination opsional"""
    query = db.query(Course)
    if isinstance(skill, str) and skill.strip():
        query = query.filter(Course.target_skill.ilike(f"%{skill.strip()}%"))
    if isinstance(platform, str) and platform.strip():
        query = query.filter(Course.platform.ilike(f"%{platform.strip()}%"))
    q_val = q.strip() if isinstance(q, str) else ""
    if q_val:
        pattern = f"%{q_val}%"
        query = query.filter(
            or_(
                Course.title.ilike(pattern),
                Course.target_skill.ilike(pattern),
                Course.platform.ilike(pattern),
                Course.level.ilike(pattern),
            )
        )

    total_count = query.count()
    if response is not None:
        response.headers["X-Total-Count"] = str(total_count)

    query = query.order_by(Course.title.asc())
    skip_val = skip if isinstance(skip, int) and skip > 0 else 0
    limit_val = limit if isinstance(limit, int) else None
    if skip_val:
        query = query.offset(skip_val)
    if limit_val is not None:
        query = query.limit(limit_val)
    return query.all()

@router.post("", response_model=CourseResponse, status_code=status.HTTP_201_CREATED)
def create_course(
    payload: CourseCreate,
    db: Session = Depends(get_db),
    _actor: User = Depends(require_roles(["admin", "hrd"]))
):
    """Menambahkan modul kursus pelatihan baru (Hak Akses HRD / Admin)"""
    course_id = payload.id.strip() if payload.id else f"crs_{uuid.uuid4().hex[:6]}"
    existing = db.query(Course).filter(Course.id == course_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="ID kursus sudah terdaftar.")

    new_course = Course(
        id=course_id,
        title=payload.title.strip(),
        platform=payload.platform.strip(),
        target_skill=payload.target_skill.strip(),
        level=payload.level.strip(),
        duration_hours=payload.duration_hours,
        course_url=payload.course_url.strip(),
        is_free=payload.is_free,
        rating=payload.rating
    )
    db.add(new_course)
    db.commit()
    db.refresh(new_course)
    record_audit_log(
        db,
        actor=_actor,
        action="CREATE",
        entity_type="course",
        entity_id=new_course.id,
        summary=f"Menambahkan kursus '{new_course.title}' ({new_course.target_skill}).",
        details={"title": new_course.title, "platform": new_course.platform, "target_skill": new_course.target_skill},
    )
    return new_course

@router.put("/{course_id}", response_model=CourseResponse)
def update_course(
    course_id: str,
    payload: CourseUpdate,
    db: Session = Depends(get_db),
    _actor: User = Depends(require_roles(["admin", "hrd"]))
):
    """Memperbarui informasi modul kursus pelatihan (Hak Akses HRD / Admin)"""
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Kursus pelatihan tidak ditemukan.")

    if payload.title is not None:
        course.title = payload.title.strip()
    if payload.platform is not None:
        course.platform = payload.platform.strip()
    if payload.target_skill is not None:
        course.target_skill = payload.target_skill.strip()
    if payload.level is not None:
        course.level = payload.level.strip()
    if payload.duration_hours is not None:
        course.duration_hours = payload.duration_hours
    if payload.course_url is not None:
        course.course_url = payload.course_url.strip()
    if payload.is_free is not None:
        course.is_free = payload.is_free
    if payload.rating is not None:
        course.rating = payload.rating

    db.commit()
    db.refresh(course)
    record_audit_log(
        db,
        actor=_actor,
        action="UPDATE",
        entity_type="course",
        entity_id=course.id,
        summary=f"Memperbarui kursus '{course.title}'.",
        details={"title": course.title, "platform": course.platform, "target_skill": course.target_skill},
    )
    return course

@router.delete("/{course_id}")
def delete_course(
    course_id: str,
    db: Session = Depends(get_db),
    _actor: User = Depends(require_roles(["admin", "hrd"]))
):
    """Menghapus modul kursus pelatihan (Hak Akses HRD / Admin)"""
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Kursus pelatihan tidak ditemukan.")

    title = course.title
    db.delete(course)
    db.commit()
    record_audit_log(
        db,
        actor=_actor,
        action="DELETE",
        entity_type="course",
        entity_id=course_id,
        summary=f"Menghapus kursus '{title}'.",
        details={"title": title},
    )
    return {"status": "deleted", "id": course_id, "title": title}
