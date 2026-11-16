import uuid
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional, List
import json

from app.database import get_db
from app.models import AnalysisRecord
from app.schemas.analysis import AnalysisResponse, ManualSkillsAnalysisRequest
from app.engine.pdf_parser import PDFParser
from app.engine.taxonomy_matcher import TaxonomyMatcher
from app.engine.hybrid_matcher import HybridMatcher

router = APIRouter(prefix="/analyze", tags=["Analisis & Inferensi Rekomendasi"])

@router.post("/resume", response_model=AnalysisResponse)
async def analyze_pdf_resume(
    file: UploadFile = File(...),
    candidate_name: Optional[str] = Form("Kandidat Anonim"),
    alpha_weight: Optional[float] = Form(0.6),
    db: Session = Depends(get_db)
):
    """
    Endpoint utama untuk menerima berkas resume PDF:
    1. Validasi ekstensi dan tipe file
    2. Ekstraksi teks & Redaksi data pribadi (PII)
    3. Deteksi keahlian kanonikal via taksonomi regex
    4. Evaluasi kemiripan hibrida (Hybrid Semantic-Lexical Matching)
    5. Penyimpanan riwayat analisis ke database
    """
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Format berkas tidak didukung. Harap unggah berkas resume berformat PDF (.pdf)."
        )

    content = await file.read()
    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ukuran berkas melebihi batas maksimal 5 MB."
        )

    # 1. Ekstraksi PDF & Redaksi PII
    parse_result = PDFParser.extract_text_from_bytes(content)
    if parse_result.get("is_scanned"):
        return AnalysisResponse(
            candidate_name=candidate_name,
            is_scanned_pdf=True,
            warning="Dokumen PDF berupa hasil scan/gambar tanpa lapisan teks. Silakan gunakan fitur input skill manual di bawah.",
            total_skills_detected=0,
            extracted_skills=[],
            pii_redacted_stats={"emails_redacted": 0, "phones_redacted": 0, "nik_redacted": 0},
            top_recommendations=[],
            recommended_courses=[],
            inference_time_seconds=0.01,
            engine_model="PDF Ingestion Guard"
        )

    clean_text = parse_result["clean_text"]
    pii_stats = parse_result.get("pii_stats", {})

    # 2. Ekstraksi Keahlian
    matcher = TaxonomyMatcher()
    tax_result = matcher.extract_skills(clean_text)
    extracted_skills = tax_result["skills"]

    # 3. Hybrid Semantic Matching
    hybrid = HybridMatcher(db=db, alpha=alpha_weight)
    match_result = hybrid.match(
        user_skills=extracted_skills,
        user_context_text=clean_text,
        top_k=3
    )

    top_recs = match_result["top_recommendations"]
    top_role_id = top_recs[0]["role_id"] if top_recs else "none"
    top_role_title = top_recs[0]["role_title"] if top_recs else "Tidak ada"
    top_score = top_recs[0]["overall_match_percentage"] if top_recs else 0.0

    # 4. Simpan riwayat ke basis data
    record_id = f"anl_{uuid.uuid4().hex[:10]}"
    new_record = AnalysisRecord(
        id=record_id,
        user_id=None,
        candidate_name=candidate_name,
        extracted_skills=extracted_skills,
        top_role_id=top_role_id,
        top_role_title=top_role_title,
        overall_match_score=top_score,
        lexical_score=top_recs[0]["lexical_match_percentage"] if top_recs else 0.0,
        semantic_score=top_recs[0]["semantic_match_percentage"] if top_recs else 0.0,
        missing_skills=top_recs[0]["missing_skills"] if top_recs else [],
        recommended_course_ids=[c["id"] for c in match_result["recommended_courses"]]
    )
    db.add(new_record)
    db.commit()

    return AnalysisResponse(
        candidate_name=candidate_name,
        is_scanned_pdf=False,
        warning=None if extracted_skills else "Tidak ada keahlian standar yang terdeteksi secara otomatis. Silakan tambahkan keahlian Anda secara manual.",
        total_skills_detected=len(extracted_skills),
        extracted_skills=extracted_skills,
        pii_redacted_stats=pii_stats,
        top_recommendations=top_recs,
        recommended_courses=match_result["recommended_courses"],
        inference_time_seconds=match_result["inference_time_seconds"],
        engine_model=match_result["engine_model"]
    )

@router.post("/skills", response_model=AnalysisResponse)
def analyze_manual_skills(
    payload: ManualSkillsAnalysisRequest,
    db: Session = Depends(get_db)
):
    """
    Endpoint untuk evaluasi langsung berdasarkan daftar keahlian (UC-03).
    Berguna setelah pengguna mengedit atau menambah tag keahlian secara manual.
    """
    if not payload.skills:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Daftar keahlian tidak boleh kosong."
        )

    hybrid = HybridMatcher(db=db, alpha=payload.alpha_weight or 0.6)
    match_result = hybrid.match(
        user_skills=payload.skills,
        user_context_text=payload.user_context,
        top_k=3
    )

    top_recs = match_result["top_recommendations"]
    return AnalysisResponse(
        candidate_name=payload.candidate_name or "Kandidat Mandiri",
        is_scanned_pdf=False,
        warning=None,
        total_skills_detected=len(payload.skills),
        extracted_skills=payload.skills,
        pii_redacted_stats=None,
        top_recommendations=top_recs,
        recommended_courses=match_result["recommended_courses"],
        inference_time_seconds=match_result["inference_time_seconds"],
        engine_model=match_result["engine_model"]
    )
