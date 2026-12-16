import logging
import uuid
from typing import Any, Dict, Optional
from sqlalchemy.orm import Session

from app.models import AuditLog

logger = logging.getLogger("talenta.audit")


def record_audit_log(
    db: Session,
    *,
    actor: Any,
    action: str,
    entity_type: str,
    entity_id: str,
    summary: str,
    details: Optional[Dict[str, Any]] = None,
    commit: bool = True,
) -> AuditLog:
    """
    Mencatat jejak audit permanen ke tabel `audit_logs` sekaligus mengirim
    entri log terstruktur untuk setiap mutasi master data (Create/Update/Delete).
    """
    actor_id = getattr(actor, "id", None) if actor is not None else None
    actor_email = getattr(actor, "email", None) if actor is not None else None
    actor_role = getattr(actor, "role", None) if actor is not None else None

    entry = AuditLog(
        id=f"aud_{uuid.uuid4().hex[:10]}",
        actor_id=actor_id,
        actor_email=actor_email,
        actor_role=actor_role,
        action=action,
        entity_type=entity_type,
        entity_id=entity_id,
        summary=summary,
        details=details or {},
    )
    db.add(entry)
    if commit:
        db.commit()
        db.refresh(entry)

    logger.info(
        summary,
        extra={
            "event": "audit_trail",
            "audit_id": entry.id,
            "actor_id": actor_id,
            "actor_email": actor_email,
            "actor_role": actor_role,
            "action": action,
            "entity_type": entity_type,
            "entity_id": entity_id,
        },
    )
    return entry
