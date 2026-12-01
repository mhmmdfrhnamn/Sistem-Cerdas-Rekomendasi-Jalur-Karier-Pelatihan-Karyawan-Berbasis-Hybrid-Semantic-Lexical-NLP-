import uuid
from fastapi import APIRouter, Depends, HTTPException, Query, status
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

router = APIRouter(prefix="/taxonomies", tags=["Kamus Kata Kunci & Sinonim Skill"])

@router.get("", response_model=List[SkillTaxonomyResponse])
def get_all_taxonomies(
    category: Optional[str] = Query(None, description="Filter kategori keahlian"),
    search: Optional[str] = Query(None, description="Cari nama keahlian atau sinonim"),
    db: Session = Depends(get_db)
):
    """Mengambil seluruh daftar kamus kata kunci keahlian & sinonimnya"""
    query = db.query(SkillTaxonomy)
    if category:
        query = query.filter(SkillTaxonomy.category.ilike(f"%{category}%"))
    items = query.order_by(SkillTaxonomy.canonical_name.asc()).all()

    if search:
        q = search.lower().strip()
        filtered = []
        for item in items:
            if q in item.canonical_name.lower() or q in item.category.lower() or any(q in a.lower() for a in (item.aliases or [])):
                filtered.append(item)
        return filtered

    return items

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

    db.delete(tax)
    db.commit()
    return {"status": "deleted", "id": tax_id, "canonical_name": tax.canonical_name}
