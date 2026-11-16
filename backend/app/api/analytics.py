from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from collections import Counter
from typing import Dict, Any

from app.database import get_db
from app.models import JobRole, Course, SkillTaxonomy, AnalysisRecord

router = APIRouter(prefix="/analytics", tags=["Dasbor Analitik & Statistik Agregat"])

@router.get("/summary")
def get_analytics_summary(db: Session = Depends(get_db)) -> Dict[str, Any]:
    """
    Menghasilkan data metrik agregat untuk halaman Dasbor:
    - Jumlah master data (Roles, Courses, Taxonomies)
    - Frekuensi kesenjangan keahlian (Top Missing Skills)
    - Riwayat analisis terakhir
    """
    total_roles = db.query(JobRole).count()
    total_courses = db.query(Course).count()
    total_taxonomies = db.query(SkillTaxonomy).count()
    total_analyses = db.query(AnalysisRecord).count()

    # Hitung distribusi missing skills terbanyak
    all_records = db.query(AnalysisRecord).order_by(AnalysisRecord.created_at.desc()).limit(100).all()
    
    missing_counter = Counter()
    matched_counter = Counter()

    for r in all_records:
        if isinstance(r.missing_skills, list):
            for s in r.missing_skills:
                missing_counter[s] += 1
        if isinstance(r.extracted_skills, list):
            for s in r.extracted_skills:
                matched_counter[s] += 1

    top_missing = [{"skill": k, "count": v} for k, v in missing_counter.most_common(6)]
    top_matched = [{"skill": k, "count": v} for k, v in matched_counter.most_common(6)]

    recent_logs = []
    for r in all_records[:5]:
        recent_logs.append({
            "id": r.id,
            "candidate_name": r.candidate_name,
            "top_role": r.top_role_title,
            "match_score": r.overall_match_score,
            "created_at": r.created_at.strftime("%Y-%m-%d %H:%M") if r.created_at else "-"
        })

    return {
        "stats": {
            "total_job_roles": total_roles,
            "total_courses": total_courses,
            "total_taxonomy_terms": total_taxonomies,
            "total_evaluations_run": total_analyses,
            "ai_accuracy_target": "88.5%"
        },
        "top_missing_skills": top_missing,
        "top_detected_skills": top_matched,
        "recent_evaluations": recent_logs
    }
