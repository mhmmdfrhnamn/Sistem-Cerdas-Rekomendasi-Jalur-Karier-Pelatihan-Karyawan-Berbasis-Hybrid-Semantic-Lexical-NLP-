import uuid
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app.models import SkillTaxonomy, User
from app.schemas.taxonomy import (
    SkillTaxonomyCreate,
    SkillTaxonomyUpdate,
    SkillTaxonomyResponse
)
from app.api.auth import require_roles
from app.engine.taxonomy_matcher import invalidate_taxonomy_cache
from app.services.audit import record_audit_log

router = APIRouter(prefix="/taxonomies", tags=["Kamus Kata Kunci & Sinonim Skill"])

@router.get("", response_model=List[SkillTaxonomyResponse])
def get_all_taxonomies(
    category: Optional[str] = Query(None, description="Filter kategori keahlian"),
    search: Optional[str] = Query(None, description="Cari nama keahlian atau sinonim (alias legacy dari q)"),
    q: Optional[str] = Query(None, max_length=100, description="Pencarian nama keahlian, kategori, atau sinonim"),
    skip: int = Query(0, ge=0, description="Jumlah data yang dilewati (offset pagination)"),
    limit: Optional[int] = Query(None, ge=1, le=500, description="Batas jumlah data per halaman (maks 500)"),
    response: Response = None,
    db: Session = Depends(get_db)
):
    """Mengambil daftar kamus kata kunci keahlian & sinonimnya dengan pencarian (?q=) & pagination opsional"""
    query = db.query(SkillTaxonomy)
    if isinstance(category, str) and category.strip():
        query = query.filter(SkillTaxonomy.category.ilike(f"%{category.strip()}%"))

    skip_val = skip if isinstance(skip, int) and skip > 0 else 0
    limit_val = limit if isinstance(limit, int) else None

    raw_q = q if isinstance(q, str) and q.strip() else (search if isinstance(search, str) and search.strip() else "")
    if raw_q:
        items = query.order_by(SkillTaxonomy.canonical_name.asc()).all()
        q_lower = raw_q.lower().strip()
        filtered = [
            item
            for item in items
            if q_lower in item.canonical_name.lower()
            or q_lower in item.category.lower()
            or any(q_lower in a.lower() for a in (item.aliases or []))
        ]
        if response is not None:
            response.headers["X-Total-Count"] = str(len(filtered))
        if limit_val is not None:
            return filtered[skip_val : skip_val + limit_val]
        return filtered[skip_val:]

    total_count = query.count()
    if response is not None:
        response.headers["X-Total-Count"] = str(total_count)

    query = query.order_by(SkillTaxonomy.canonical_name.asc())
    if skip_val:
        query = query.offset(skip_val)
    if limit_val is not None:
        query = query.limit(limit_val)
    return query.all()

@router.post("", response_model=SkillTaxonomyResponse, status_code=status.HTTP_201_CREATED)
def create_taxonomy(
    payload: SkillTaxonomyCreate,
    db: Session = Depends(get_db),
    _actor: User = Depends(require_roles(["admin"]))
):
    """Menambahkan kata kunci keahlian baru beserta variasi sinonimnya (Khusus Admin)"""
    canonical_clean = payload.canonical_name.strip()
    existing = db.query(SkillTaxonomy).filter(SkillTaxonomy.canonical_name.ilike(canonical_clean)).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Keahlian '{canonical_clean}' sudah ada di dalam kamus."
        )

    tax_id = payload.id or f"tax_{uuid.uuid4().hex[:6]}"
    aliases_clean = [a.strip().lower() for a in payload.aliases if a.strip()]
    if canonical_clean.lower() not in aliases_clean:
        aliases_clean.insert(0, canonical_clean.lower())

    new_tax = SkillTaxonomy(
        id=tax_id,
        canonical_name=canonical_clean,
        aliases=aliases_clean,
        category=payload.category.strip() or "Umum"
    )
    db.add(new_tax)
    db.commit()
    db.refresh(new_tax)
    invalidate_taxonomy_cache(reason=f"create_taxonomy:{new_tax.id}")
    record_audit_log(
        db,
        actor=_actor,
        action="CREATE",
        entity_type="skill_taxonomy",
        entity_id=new_tax.id,
        summary=f"Menambahkan kamus skill '{new_tax.canonical_name}' ({new_tax.category}).",
        details={"canonical_name": new_tax.canonical_name, "category": new_tax.category, "aliases_count": len(new_tax.aliases or [])},
    )
    return new_tax

@router.put("/{tax_id}", response_model=SkillTaxonomyResponse)
def update_taxonomy(
    tax_id: str,
    payload: SkillTaxonomyUpdate,
    db: Session = Depends(get_db),
    _actor: User = Depends(require_roles(["admin"]))
):
    """Memperbarui nama keahlian, kategori, atau daftar variasi sinonimnya (Khusus Admin)"""
    tax = db.query(SkillTaxonomy).filter(SkillTaxonomy.id == tax_id).first()
    if not tax:
        raise HTTPException(status_code=404, detail="Data kata kunci skill tidak ditemukan.")

    if payload.canonical_name is not None:
        tax.canonical_name = payload.canonical_name.strip()
    if payload.category is not None:
        tax.category = payload.category.strip()
    if payload.aliases is not None:
        aliases_clean = [a.strip().lower() for a in payload.aliases if a.strip()]
        if tax.canonical_name.lower() not in aliases_clean:
            aliases_clean.insert(0, tax.canonical_name.lower())
        tax.aliases = aliases_clean

    db.commit()
    db.refresh(tax)
    invalidate_taxonomy_cache(reason=f"update_taxonomy:{tax.id}")
    record_audit_log(
        db,
        actor=_actor,
        action="UPDATE",
        entity_type="skill_taxonomy",
        entity_id=tax.id,
        summary=f"Memperbarui kamus skill '{tax.canonical_name}'.",
        details={"canonical_name": tax.canonical_name, "category": tax.category, "aliases_count": len(tax.aliases or [])},
    )
    return tax

@router.delete("/{tax_id}")
def delete_taxonomy(
    tax_id: str,
    db: Session = Depends(get_db),
    _actor: User = Depends(require_roles(["admin"]))
):
    """Menghapus kata kunci keahlian dari kamus (Khusus Admin)"""
    tax = db.query(SkillTaxonomy).filter(SkillTaxonomy.id == tax_id).first()
    if not tax:
        raise HTTPException(status_code=404, detail="Data kata kunci skill tidak ditemukan.")

    canonical_name = tax.canonical_name
    db.delete(tax)
    db.commit()
    invalidate_taxonomy_cache(reason=f"delete_taxonomy:{tax_id}")
    record_audit_log(
        db,
        actor=_actor,
        action="DELETE",
        entity_type="skill_taxonomy",
        entity_id=tax_id,
        summary=f"Menghapus kamus skill '{canonical_name}'.",
        details={"canonical_name": canonical_name},
    )
    return {"status": "deleted", "id": tax_id, "canonical_name": canonical_name}
