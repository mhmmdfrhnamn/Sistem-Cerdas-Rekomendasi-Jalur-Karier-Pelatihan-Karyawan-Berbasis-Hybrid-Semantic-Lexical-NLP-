from datetime import datetime
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, Query, Response
from pydantic import BaseModel, ConfigDict
from sqlalchemy.orm import Session

from app.api.auth import require_roles
from app.database import get_db
from app.models import AuditLog, User

router = APIRouter(prefix="/audit-logs", tags=["Audit Trail Sistem"])


class AuditLogResponse(BaseModel):
    id: str
    actor_id: Optional[str] = None
    actor_email: Optional[str] = None
    actor_role: Optional[str] = None
    action: str
    entity_type: str
    entity_id: str
    summary: str
    details: Optional[Dict[str, Any]] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


@router.get("", response_model=List[AuditLogResponse])
def get_audit_logs(
    entity_type: Optional[str] = Query(None, description="Filter berdasarkan jenis entitas (job_role, course, skill_taxonomy, user)"),
    action: Optional[str] = Query(None, description="Filter berdasarkan aksi (CREATE, UPDATE, DELETE, SOFT_DELETE, ROLE_CHANGE)"),
    actor_id: Optional[str] = Query(None, description="Filter berdasarkan ID aktor"),
    skip: int = Query(0, ge=0, description="Jumlah data yang dilewati (offset pagination)"),
    limit: int = Query(50, ge=1, le=200, description="Batas jumlah entri log (1-200)"),
    response: Response = None,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_roles(["admin"])),
):
    """Mengambil jejak audit perubahan master data (Khusus Admin Sistem)"""
    query = db.query(AuditLog)
    if entity_type:
        query = query.filter(AuditLog.entity_type == entity_type.strip())
    if action:
        query = query.filter(AuditLog.action == action.strip().upper())
    if actor_id:
        query = query.filter(AuditLog.actor_id == actor_id.strip())

    total_count = query.count()
    if response is not None:
        response.headers["X-Total-Count"] = str(total_count)

    skip_val = skip if isinstance(skip, int) and skip > 0 else 0
    limit_val = limit if isinstance(limit, int) else 50
    query = query.order_by(AuditLog.created_at.desc())
    if skip_val:
        query = query.offset(skip_val)
    return query.limit(limit_val).all()
