from fastapi import APIRouter, Depends
from sqlalchemy import case, func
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

    # Agregasi SQL penuh di seluruh tabel analysis_records (tidak terpotong .limit(100))
    agg_row = db.query(
        func.count(AnalysisRecord.id),
        func.avg(AnalysisRecord.overall_match_score),
        func.sum(case((AnalysisRecord.overall_match_score >= 75.0, 1), else_=0)),
        func.sum(case((AnalysisRecord.feedback_helpful.isnot(None), 1), else_=0)),
        func.sum(case((AnalysisRecord.feedback_helpful == True, 1), else_=0)),
    ).one()
    total_analyses = int(agg_row[0] or 0)
    avg_match_score = round(float(agg_row[1] or 0.0), 1) if total_analyses > 0 else 0.0
    qualified_count = int(agg_row[2] or 0)
    qualified_pct = round((qualified_count / total_analyses) * 100, 1) if total_analyses > 0 else 0.0
    feedback_total = int(agg_row[3] or 0)
    feedback_helpful_count = int(agg_row[4] or 0)
    feedback_satisfaction_rate = (
        round((feedback_helpful_count / feedback_total) * 100, 1) if feedback_total > 0 else 0.0
    )

    missing_counter = Counter()
    matched_counter = Counter()
    total_missing_per_person = 0

    # Stream kolom JSON ringan untuk seluruh data tanpa memuat seluruh ORM object ke RAM
    skill_rows = (
        db.query(AnalysisRecord.missing_skills, AnalysisRecord.extracted_skills)
        .yield_per(500)
    )
    for missing_list, extracted_list in skill_rows:
        if isinstance(missing_list, list):
            total_missing_per_person += len(missing_list)
            for s in missing_list:
                missing_counter[s] += 1
        if isinstance(extracted_list, list):
            for s in extracted_list:
                matched_counter[s] += 1

    avg_gap = round(total_missing_per_person / total_analyses, 1) if total_analyses > 0 else 0.0

    top_missing = [{"skill": k, "count": v} for k, v in missing_counter.most_common(6)]
    top_matched = [{"skill": k, "count": v} for k, v in matched_counter.most_common(6)]
    top_priority_skill = top_missing[0]["skill"] if top_missing else "-"

    recent_records = (
        db.query(AnalysisRecord)
        .order_by(AnalysisRecord.created_at.desc())
        .limit(10)
        .all()
    )

    recent_logs = []
    for r in recent_records:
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
            "feedback_total": feedback_total,
            "feedback_helpful_count": feedback_helpful_count,
            "feedback_satisfaction_rate": feedback_satisfaction_rate,
            "nlp_engine": EmbeddingEngine().get_status(),
            "role_vector_cache": get_role_cache_status(),
        },
        "top_missing_skills": top_missing,
        "top_detected_skills": top_matched,
        "recent_evaluations": recent_logs,
    }
