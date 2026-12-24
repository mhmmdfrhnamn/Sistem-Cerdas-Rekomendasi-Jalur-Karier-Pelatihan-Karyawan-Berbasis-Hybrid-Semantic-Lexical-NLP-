import uuid
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException, Query, Request, Response, status
from sqlalchemy.orm import Session
from typing import Optional, List

from app.database import get_db
from app.models import AnalysisRecord, User
from app.schemas.analysis import (
    AnalysisResponse,
    ManualSkillsAnalysisRequest,
    AnalysisHistoryItem,
    AnalysisFeedbackRequest,
)
from app.api.auth import get_current_user, get_optional_current_user
from app.engine.pdf_parser import PDFParser
from app.engine.taxonomy_matcher import get_cached_taxonomy_matcher
from app.engine.hybrid_matcher import HybridMatcher
from app.services.rate_limiter import HybridIPActionRateLimiter

router = APIRouter(prefix="/analyze", tags=["Analisis & Inferensi Rekomendasi"])

MAX_PDF_BYTES = 5 * 1024 * 1024  # 5 MB
PDF_MAGIC_HEADER = b"%PDF-"
DOCX_MAGIC_HEADER = b"PK\x03\x04"

_resume_rate_limiter = HybridIPActionRateLimiter(max_requests=15, window_seconds=60)
_skills_rate_limiter = HybridIPActionRateLimiter(max_requests=30, window_seconds=60)


def _extract_client_ip(request: Optional[Request]) -> str:
    if request is None:
        return "local"
    xff = request.headers.get("x-forwarded-for", "").strip()
    if xff:
        return xff.split(",")[0].strip() or "local"
    return request.client.host if request.client else "local"


@router.post("/resume", response_model=AnalysisResponse)
async def analyze_pdf_resume(
    request: Request,
    file: UploadFile = File(...),
    candidate_name: Optional[str] = Form("Kandidat Anonim", max_length=100),
    alpha_weight: float = Form(0.6, ge=0.0, le=1.0),
    user_id: Optional[str] = Form(None),
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    """
    Endpoint utama untuk menerima berkas resume PDF:
    1. Validasi ekstensi, ukuran (bounded read <= 5 MB), dan magic bytes %PDF-
    2. Ekstraksi teks & Redaksi data pribadi (PII)
    3. Deteksi keahlian kanonikal via kamus taksonomi terbaru di database
    4. Evaluasi kemiripan hibrida (Hybrid Semantic-Lexical Matching)
    5. Penyimpanan riwayat analisis ke database sesuai pemilik akun terautentikasi
    """
    retry_after = _resume_rate_limiter.consume(_extract_client_ip(request))
    if retry_after is not None:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Terlalu banyak permintaan unggah CV. Coba lagi dalam {retry_after} detik.",
            headers={"Retry-After": str(retry_after)},
        )
    filename = (file.filename or "").strip()
    lower_name = filename.lower()
    if not (lower_name.endswith(".pdf") or lower_name.endswith(".docx")):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Format berkas tidak didukung. Harap unggah berkas resume berformat PDF (.pdf) atau Word (.docx).",
        )

    content = await file.read(MAX_PDF_BYTES + 1)
    if len(content) > MAX_PDF_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ukuran berkas melebihi batas maksimal 5 MB.",
        )
    if lower_name.endswith(".pdf") and not content.startswith(PDF_MAGIC_HEADER):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Berkas tidak valid: konten bukan dokumen PDF asli (%PDF-).",
        )
    if lower_name.endswith(".docx") and not content.startswith(DOCX_MAGIC_HEADER):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Berkas tidak valid: konten bukan dokumen Microsoft Word (.docx) asli.",
        )

    clean_candidate_name = (candidate_name or "Kandidat Anonim").strip() or "Kandidat Anonim"

    parse_result = PDFParser.extract_text_from_document(content, filename)
    if parse_result.get("is_scanned"):
        return AnalysisResponse(
            candidate_name=clean_candidate_name,
            is_scanned_pdf=True,
            warning=parse_result.get("error") or "Dokumen berupa hasil scan/gambar tanpa lapisan teks. Silakan gunakan fitur input keahlian manual di bawah.",
            total_skills_detected=0,
            extracted_skills=[],
            pii_redacted_stats={"emails_redacted": 0, "phones_redacted": 0, "nik_redacted": 0, "social_links_redacted": 0, "dob_redacted": 0},
            experience_summary=None,
            top_recommendations=[],
            recommended_courses=[],
            inference_time_seconds=0.01,
            engine_model="Document Ingestion Guard",
        )

    clean_text = parse_result["clean_text"]
    pii_stats = parse_result.get("pii_stats", {})
    experience_summary = parse_result.get("experience_summary")

    matcher = get_cached_taxonomy_matcher(db)
    tax_result = matcher.extract_skills(clean_text)
    extracted_skills = tax_result["skills"]

    hybrid = HybridMatcher(db=db, alpha=alpha_weight)
    match_result = hybrid.match(
        user_skills=extracted_skills,
        user_context_text=clean_text,
        top_k=3,
    )

    top_recs = match_result["top_recommendations"]

    # Hanya simpan riwayat ke database apabila pengguna terautentikasi & ada jabatan aktif
    # (mencegah anonim membanjiri tabel analysis_records atau mencemari analitik HRD)
    record_id = None
    if current_user is not None and top_recs:
        top_role_id = top_recs[0]["role_id"]
        top_role_title = top_recs[0]["role_title"]
        top_score = top_recs[0]["overall_match_percentage"]

        record_id = f"anl_{uuid.uuid4().hex[:10]}"
        new_record = AnalysisRecord(
            id=record_id,
            user_id=current_user.id,
            candidate_name=clean_candidate_name,
            extracted_skills=extracted_skills,
            top_role_id=top_role_id,
            top_role_title=top_role_title,
            overall_match_score=top_score,
            lexical_score=top_recs[0]["lexical_match_percentage"],
            semantic_score=top_recs[0]["semantic_match_percentage"],
            missing_skills=top_recs[0]["missing_skills"],
            recommended_course_ids=[c["id"] for c in match_result["recommended_courses"]],
        )
        db.add(new_record)
        db.commit()

    warning_msg = None
    if not top_recs:
        warning_msg = "Belum ada posisi jabatan aktif di sistem untuk dibandingkan."
    elif not extracted_skills:
        warning_msg = "Tidak ada keahlian standar yang terdeteksi secara otomatis. Silakan tambahkan keahlian Anda secara manual."

    return AnalysisResponse(
        record_id=record_id,
        candidate_name=clean_candidate_name,
        is_scanned_pdf=False,
        warning=warning_msg,
        total_skills_detected=len(extracted_skills),
        extracted_skills=extracted_skills,
        pii_redacted_stats=pii_stats,
        experience_summary=experience_summary,
        top_recommendations=top_recs,
        recommended_courses=match_result["recommended_courses"],
        inference_time_seconds=match_result["inference_time_seconds"],
        engine_model=match_result["engine_model"],
    )


@router.post("/skills", response_model=AnalysisResponse)
def analyze_manual_skills(
    payload: ManualSkillsAnalysisRequest,
    request: Request,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    """
    Endpoint untuk evaluasi langsung berdasarkan daftar keahlian.
    Berguna setelah pengguna mengedit atau menambah tag keahlian secara manual.
    """
    retry_after = _skills_rate_limiter.consume(_extract_client_ip(request))
    if retry_after is not None:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Terlalu banyak permintaan evaluasi keahlian. Coba lagi dalam {retry_after} detik.",
            headers={"Retry-After": str(retry_after)},
        )
    if not payload.skills:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Daftar keahlian tidak boleh kosong.",
        )

    # Normalisasi skill input manual (case-insensitive & sinonim taksonomi ter-cache)
    matcher = get_cached_taxonomy_matcher(db)
    normalized_skills = matcher.normalize_skills(payload.skills)
    if not normalized_skills:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Daftar keahlian tidak boleh kosong.",
        )

    alpha = 0.6 if payload.alpha_weight is None else payload.alpha_weight
    hybrid = HybridMatcher(db=db, alpha=alpha)
    match_result = hybrid.match(
        user_skills=normalized_skills,
        user_context_text=payload.user_context,
        top_k=3,
    )

    top_recs = match_result["top_recommendations"]
    record_id = None

    # Hanya simpan ke analysis_records bila pengguna terautentikasi (cegah spam record user_id=NULL)
    if payload.save_history and current_user is not None and top_recs:
        record_id = f"anl_{uuid.uuid4().hex[:10]}"
        new_record = AnalysisRecord(
            id=record_id,
            user_id=current_user.id,
            candidate_name=payload.candidate_name or "Kandidat Mandiri",
            extracted_skills=normalized_skills,
            top_role_id=top_recs[0]["role_id"],
            top_role_title=top_recs[0]["role_title"],
            overall_match_score=top_recs[0]["overall_match_percentage"],
            lexical_score=top_recs[0]["lexical_match_percentage"],
            semantic_score=top_recs[0]["semantic_match_percentage"],
            missing_skills=top_recs[0]["missing_skills"],
            recommended_course_ids=[c["id"] for c in match_result["recommended_courses"]],
        )
        db.add(new_record)
        db.commit()

    return AnalysisResponse(
        record_id=record_id,
        candidate_name=payload.candidate_name or "Kandidat Mandiri",
        is_scanned_pdf=False,
        warning=None,
        total_skills_detected=len(normalized_skills),
        extracted_skills=normalized_skills,
        pii_redacted_stats=None,
        top_recommendations=top_recs,
        recommended_courses=match_result["recommended_courses"],
        inference_time_seconds=match_result["inference_time_seconds"],
        engine_model=match_result["engine_model"],
    )


@router.get("/history", response_model=List[AnalysisHistoryItem])
def get_analysis_history(
    user_id: Optional[str] = Query(None, description="Filter riwayat berdasarkan ID pengguna (Khusus HRD/Admin)"),
    skip: int = Query(0, ge=0, description="Jumlah riwayat yang dilewati (offset pagination)"),
    limit: int = Query(30, ge=1, le=100, description="Batas jumlah riwayat yang ditampilkan (1-100)"),
    response: Response = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Mengambil daftar riwayat evaluasi kecocokan CV / Keahlian dengan autentikasi wajib & isolasi RBAC:
    - Role 'employee' (Kandidat): HANYA boleh melihat riwayat milik dirinya sendiri.
    - Role 'hrd' & 'admin': Boleh melihat seluruh riwayat evaluasi kandidat (atau filter user_id).
    """
    query = db.query(AnalysisRecord)

    if current_user.role == "employee":
        query = query.filter(AnalysisRecord.user_id == current_user.id)
    elif current_user.role in ("hrd", "admin"):
        if user_id:
            query = query.filter(AnalysisRecord.user_id == user_id)
    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Akses ditolak untuk peran akun ini.",
        )

    total_count = query.count()
    if response is not None:
        response.headers["X-Total-Count"] = str(total_count)

    skip_val = skip if isinstance(skip, int) and skip > 0 else 0
    limit_val = limit if isinstance(limit, int) else 30
    query = query.order_by(AnalysisRecord.created_at.desc())
    if skip_val:
        query = query.offset(skip_val)
    return query.limit(limit_val).all()


@router.delete("/history/{record_id}")
def delete_analysis_history(
    record_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Menghapus satu entri riwayat analisis (wajib login; hanya pemilik riwayat atau Admin/HRD)"""
    record = db.query(AnalysisRecord).filter(AnalysisRecord.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Riwayat analisis tidak ditemukan.")

    if current_user.role == "employee":
        if record.user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Akses ditolak: Anda hanya dapat menghapus riwayat analisis milik Anda sendiri.",
            )
    elif current_user.role not in ("hrd", "admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Akses ditolak untuk peran akun ini.",
        )

    db.delete(record)
    db.commit()
    return {"status": "deleted", "id": record_id}


@router.put("/history/{record_id}/feedback")
def submit_analysis_feedback(
    record_id: str,
    payload: AnalysisFeedbackRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Menyimpan umpan balik pengguna terhadap kualitas rekomendasi karier pada riwayat miliknya."""
    record = db.query(AnalysisRecord).filter(AnalysisRecord.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Riwayat analisis tidak ditemukan.")

    if current_user.role == "employee" and record.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Akses ditolak: Anda hanya dapat memberi umpan balik pada riwayat milik Anda sendiri.",
        )

    record.feedback_helpful = payload.helpful
    record.feedback_note = payload.note
    db.commit()
    return {
        "status": "saved",
        "record_id": record.id,
        "feedback_helpful": record.feedback_helpful,
        "feedback_note": record.feedback_note,
    }
