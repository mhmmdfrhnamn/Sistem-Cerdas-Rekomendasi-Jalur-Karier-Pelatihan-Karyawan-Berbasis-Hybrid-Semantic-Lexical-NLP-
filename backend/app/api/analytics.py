from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from collections import Counter
from typing import Dict, Any

from app.database import get_db
from app.models import JobRole, Course, SkillTaxonomy, AnalysisRecord, User
from app.api.auth import require_roles
from app.engine.embedding_engine import EmbeddingEngine
from app.engine.hybrid_matcher import get_role_cache_status

router = APIRouter(prefix="/analytics", tags=["Dasbor Analitik & Statistik Agregat"])


@router.get("/public-counts")
def get_public_catalog_counts(db: Session = Depends(get_db)) -> Dict[str, Any]:
    """
    Metrik jumlah katalog publik yang aman untuk Dashboard Karyawan / Pengguna Umum.
    Hanya mengembalikan total posisi aktif, modul kursus, dan istilah kamus skill
    tanpa mengekspos data pribadi atau riwayat evaluasi kandidat mana pun.
    """
    return {
        "stats": {
            "total_job_roles": db.query(JobRole).filter(JobRole.is_active == True).count(),
            "total_courses": db.query(Course).count(),
            "total_taxonomy_terms": db.query(SkillTaxonomy).count(),
        }
    }


@router.get("/summary")
def get_analytics_summary(
    db: Session = Depends(get_db),
    _actor: User = Depends(require_roles(["hrd", "admin"])),
) -> Dict[str, Any]:
    """
    Menghasilkan data metrik agregat sensitif untuk halaman Dasbor HRD dan Admin:
    - Jumlah master data (Roles, Courses, Taxonomies, Users)
    - Rata-rata kesiapan talenta & celah keahlian
    - Frekuensi kekurangan keahlian terbanyak (Top Missing Skills)
    - Riwayat evaluasi kandidat terakhir

    RBAC: Wajib autentikasi dengan peran 'hrd' atau 'admin'.
    """
    total_roles = db.query(JobRole).filter(JobRole.is_active == True).count()
    total_courses = db.query(Course).count()
    total_taxonomies = db.query(SkillTaxonomy).count()
    total_users = db.query(User).count()
    total_analyses = db.query(AnalysisRecord).count()

    all_records = (
        db.query(AnalysisRecord)
        .order_by(AnalysisRecord.created_at.desc())
        .limit(100)
        .all()
    )

    missing_counter = Counter()
    matched_counter = Counter()
    total_missing_per_person = 0
    qualified_count = 0
    score_sum = 0.0

    for r in all_records:
        score = float(r.overall_match_score or 0.0)
        score_sum += score
        if score >= 75.0:
            qualified_count += 1
        if isinstance(r.missing_skills, list):
            total_missing_per_person += len(r.missing_skills)
            for s in r.missing_skills:
                missing_counter[s] += 1
        if isinstance(r.extracted_skills, list):
            for s in r.extracted_skills:
                matched_counter[s] += 1

    rec_count = len(all_records)
    avg_gap = round(total_missing_per_person / rec_count, 1) if rec_count > 0 else 0.0
    qualified_pct = round((qualified_count / rec_count) * 100, 1) if rec_count > 0 else 0.0
    avg_match_score = round(score_sum / rec_count, 1) if rec_count > 0 else 0.0

    top_missing = [{"skill": k, "count": v} for k, v in missing_counter.most_common(6)]
    top_matched = [{"skill": k, "count": v} for k, v in matched_counter.most_common(6)]
    top_priority_skill = top_missing[0]["skill"] if top_missing else "-"

    recent_logs = []
    for r in all_records[:10]:
        score_val = float(r.overall_match_score or 0.0)
        recent_logs.append(
            {
                "id": r.id,
                "user_id": r.user_id,
                "candidate_name": r.candidate_name,
                "top_role": r.top_role_title,
                "match_score": score_val,
                "lexical_score": r.lexical_score,
                "semantic_score": r.semantic_score,
                "status_label": f"Siap ({score_val}%)"
                if score_val >= 75.0
                else f"Perlu Kursus ({score_val}%)",
                "is_qualified": score_val >= 75.0,
                "extracted_skills": r.extracted_skills or [],
                "missing_skills": r.missing_skills or [],
                "created_at": r.created_at.strftime("%d %b %Y, %H:%M")
                if r.created_at
                else "Baru saja",
            }
        )

    return {
        "stats": {
            "total_job_roles": total_roles,
            "total_courses": total_courses,
            "total_taxonomy_terms": total_taxonomies,
            "total_users": total_users,
            "total_evaluations_run": total_analyses,
            "avg_gap_per_candidate": avg_gap,
            "qualified_percentage": qualified_pct,
            "avg_match_score": avg_match_score,
            "top_priority_skill": top_priority_skill,
            "ai_accuracy_target": "88.5%",
            "nlp_engine": EmbeddingEngine().get_status(),
            "role_vector_cache": get_role_cache_status(),
        },
        "top_missing_skills": top_missing,
        "top_detected_skills": top_matched,
        "recent_evaluations": recent_logs,
    }
