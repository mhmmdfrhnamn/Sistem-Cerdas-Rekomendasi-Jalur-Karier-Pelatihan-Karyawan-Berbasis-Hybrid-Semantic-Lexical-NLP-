from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models import JobRole
from app.schemas.role import JobRoleResponse, JobRoleCreate

router = APIRouter(prefix="/roles", tags=["Master Posisi Jabatan"])

@router.get("", response_model=List[JobRoleResponse])
def get_all_roles(db: Session = Depends(get_db)):
    """Mengambil seluruh daftar posisi jabatan aktif"""
    return db.query(JobRole).filter(JobRole.is_active == True).all()

@router.get("/{role_id}", response_model=JobRoleResponse)
def get_role_by_id(role_id: str, db: Session = Depends(get_db)):
    """Mengambil rincian posisi jabatan berdasarkan ID"""
    role = db.query(JobRole).filter(JobRole.id == role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="Posisi jabatan tidak ditemukan.")
    return role

@router.post("", response_model=JobRoleResponse, status_code=status.HTTP_201_CREATED)
def create_role(payload: JobRoleCreate, db: Session = Depends(get_db)):
    """Menambahkan posisi jabatan baru (Hak Akses HRD / Admin)"""
    existing = db.query(JobRole).filter(JobRole.id == payload.id).first()
    if existing:
        raise HTTPException(status_code=400, detail="ID jabatan sudah terdaftar.")

    new_role = JobRole(
        id=payload.id,
        title=payload.title,
        division=payload.division,
        career_level=payload.career_level,
        description=payload.description,
        required_skills=payload.required_skills,
        is_active=payload.is_active
    )
    db.add(new_role)
    db.commit()
    db.refresh(new_role)
    return new_role
