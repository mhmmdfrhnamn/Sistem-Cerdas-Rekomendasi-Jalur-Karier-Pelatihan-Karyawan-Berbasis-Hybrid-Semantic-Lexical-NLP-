import uuid
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import String, cast, or_
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app.models import JobRole, User, AnalysisRecord
from app.schemas.role import JobRoleResponse, JobRoleCreate, JobRoleUpdate
from app.api.auth import require_roles, get_optional_current_user
from app.engine.hybrid_matcher import invalidate_role_vector_cache
from app.services.audit import record_audit_log

router = APIRouter(prefix="/roles", tags=["Master Posisi Jabatan"])

@router.get("", response_model=List[JobRoleResponse])
def get_all_roles(
    include_inactive: bool = Query(False, description="Tampilkan juga jabatan non-aktif (Khusus Admin/HRD)"),
    q: Optional[str] = Query(None, max_length=100, description="Pencarian jabatan, divisi, level, atau skill"),
    skip: int = Query(0, ge=0, description="Jumlah data yang dilewati (offset pagination)"),
    limit: Optional[int] = Query(None, ge=1, le=200, description="Batas jumlah data per halaman (maks 200)"),
    response: Response = None,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    """Mengambil daftar posisi jabatan dengan pencarian server-side (?q=) & pagination opsional"""
    if include_inactive:
        if current_user is None or current_user.role not in ("admin", "hrd"):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Akses ditolak: parameter include_inactive hanya diperbolehkan untuk Admin atau HRD."
            )
    query = db.query(JobRole)
    if not include_inactive:
        query = query.filter(JobRole.is_active == True)

    q_val = q.strip() if isinstance(q, str) else ""
    if q_val:
        pattern = f"%{q_val}%"
        query = query.filter(
            or_(
                JobRole.title.ilike(pattern),
                JobRole.division.ilike(pattern),
                JobRole.career_level.ilike(pattern),
                JobRole.description.ilike(pattern),
                cast(JobRole.required_skills, String).ilike(pattern),
            )
        )

    total_count = query.count()
    if response is not None:
        response.headers["X-Total-Count"] = str(total_count)

    query = query.order_by(JobRole.id.asc())
    skip_val = skip if isinstance(skip, int) and skip > 0 else 0
    limit_val = limit if isinstance(limit, int) else None
    if skip_val:
        query = query.offset(skip_val)
    if limit_val is not None:
        query = query.limit(limit_val)
    return query.all()

@router.get("/{role_id}", response_model=JobRoleResponse)
def get_role_by_id(role_id: str, db: Session = Depends(get_db)):
    """Mengambil rincian posisi jabatan berdasarkan ID"""
    role = db.query(JobRole).filter(JobRole.id == role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="Posisi jabatan tidak ditemukan.")
    return role

@router.post("", response_model=JobRoleResponse, status_code=status.HTTP_201_CREATED)
def create_role(
    payload: JobRoleCreate,
    db: Session = Depends(get_db),
    _actor: User = Depends(require_roles(["admin", "hrd"]))
):
    """Menambahkan posisi jabatan baru (Hak Akses HRD / Admin)"""
    role_id = payload.id.strip() if payload.id else f"role_{uuid.uuid4().hex[:6]}"
    existing = db.query(JobRole).filter(JobRole.id == role_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="ID jabatan sudah terdaftar.")

    new_role = JobRole(
        id=role_id,
        title=payload.title.strip(),
        division=payload.division.strip(),
        career_level=payload.career_level.strip(),
        description=payload.description.strip(),
        required_skills=[s.strip() for s in payload.required_skills if s.strip()],
        is_active=payload.is_active
    )
    db.add(new_role)
    db.commit()
    db.refresh(new_role)
    invalidate_role_vector_cache(reason=f"create_role:{new_role.id}")
    record_audit_log(
        db,
        actor=_actor,
        action="CREATE",
        entity_type="job_role",
        entity_id=new_role.id,
        summary=f"Menambahkan posisi jabatan '{new_role.title}' ({new_role.division}).",
        details={"title": new_role.title, "division": new_role.division, "skills_count": len(new_role.required_skills or [])},
    )
    return new_role

@router.put("/{role_id}", response_model=JobRoleResponse)
def update_role(
    role_id: str,
    payload: JobRoleUpdate,
    db: Session = Depends(get_db),
    _actor: User = Depends(require_roles(["admin", "hrd"]))
):
    """Memperbarui rincian atau syarat keahlian posisi jabatan (Hak Akses HRD / Admin)"""
    role = db.query(JobRole).filter(JobRole.id == role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="Posisi jabatan tidak ditemukan.")

    if payload.title is not None:
        role.title = payload.title.strip()
    if payload.division is not None:
        role.division = payload.division.strip()
    if payload.career_level is not None:
        role.career_level = payload.career_level.strip()
    if payload.description is not None:
        role.description = payload.description.strip()
    if payload.required_skills is not None:
        role.required_skills = [s.strip() for s in payload.required_skills if s.strip()]
    if payload.is_active is not None:
        role.is_active = payload.is_active

    db.commit()
    db.refresh(role)
    invalidate_role_vector_cache(reason=f"update_role:{role.id}")
    record_audit_log(
        db,
        actor=_actor,
        action="UPDATE",
        entity_type="job_role",
        entity_id=role.id,
        summary=f"Memperbarui posisi jabatan '{role.title}'.",
        details={"title": role.title, "division": role.division, "career_level": role.career_level, "is_active": role.is_active},
    )
    return role

@router.delete("/{role_id}")
def delete_role(
    role_id: str,
    db: Session = Depends(get_db),
    _actor: User = Depends(require_roles(["admin", "hrd"]))
):
    """
    Menghapus posisi jabatan (Hak Akses HRD / Admin) dengan proteksi integritas Foreign Key:
    - Jika jabatan sudah direferensikan oleh riwayat analisis (analysis_records), lakukan
      soft delete (is_active = False) agar integritas historis terjaga tanpa error 500 FK.
    - Jika belum memiliki riwayat analisis, lakukan hard delete permanen.
    """
    role = db.query(JobRole).filter(JobRole.id == role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="Posisi jabatan tidak ditemukan.")

    referenced_count = (
        db.query(AnalysisRecord)
        .filter(AnalysisRecord.top_role_id == role_id)
        .count()
    )
    if referenced_count > 0:
        role.is_active = False
        db.commit()
        db.refresh(role)
        invalidate_role_vector_cache(reason=f"soft_delete_role:{role_id}")
        record_audit_log(
            db,
            actor=_actor,
            action="SOFT_DELETE",
            entity_type="job_role",
            entity_id=role_id,
            summary=f"Menonaktifkan (soft delete) posisi jabatan '{role.title}' ({referenced_count} referensi riwayat).",
            details={"title": role.title, "referenced_records": referenced_count},
        )
        return {
            "status": "archived",
            "deletion_mode": "soft",
            "id": role_id,
            "title": role.title,
            "referenced_records": referenced_count,
            "message": (
                f"Posisi jabatan '{role.title}' dinonaktifkan (soft delete) karena masih "
                f"direferensikan oleh {referenced_count} riwayat analisis."
            ),
        }

    title = role.title
    db.delete(role)
    db.commit()
    invalidate_role_vector_cache(reason=f"hard_delete_role:{role_id}")
    record_audit_log(
        db,
        actor=_actor,
        action="DELETE",
        entity_type="job_role",
        entity_id=role_id,
        summary=f"Menghapus permanen posisi jabatan '{title}'.",
        details={"title": title, "referenced_records": 0},
    )
    return {
        "status": "deleted",
        "deletion_mode": "hard",
        "id": role_id,
        "title": title,
        "referenced_records": 0,
        "message": f"Posisi jabatan '{title}' berhasil dihapus permanen.",
    }
