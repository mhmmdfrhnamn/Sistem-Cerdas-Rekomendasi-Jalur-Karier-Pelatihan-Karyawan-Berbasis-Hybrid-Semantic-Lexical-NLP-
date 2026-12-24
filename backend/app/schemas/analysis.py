from pydantic import BaseModel, ConfigDict, field_validator
from typing import List, Optional, Dict, Any
from datetime import datetime
from app.schemas.course import CourseResponse

class RoleRecommendationSchema(BaseModel):
    role_id: str
    role_title: str
    division: str
    career_level: str
    description: str
    overall_match_percentage: float
    lexical_match_percentage: float
    semantic_match_percentage: float
    matched_skills: List[str]
    missing_skills: List[str]

class ManualSkillsAnalysisRequest(BaseModel):
    user_id: Optional[str] = None
    candidate_name: Optional[str] = "Kandidat Mandiri"
    skills: List[str]
    user_context: Optional[str] = None
    alpha_weight: Optional[float] = 0.6
    save_history: Optional[bool] = True

    @field_validator("alpha_weight")
    @classmethod
    def validate_alpha_weight(cls, v: Optional[float]) -> Optional[float]:
        if v is None:
            return 0.6
        if v < 0.0 or v > 1.0:
            raise ValueError("Bobot alpha_weight harus berada di rentang 0.0 hingga 1.0.")
        return v

    @field_validator("skills")
    @classmethod
    def validate_skills(cls, v: List[str]) -> List[str]:
        if len(v) > 100:
            raise ValueError("Jumlah keahlian maksimal 100 item per permintaan.")
        cleaned: List[str] = []
        for item in v:
            s = item.strip()
            if not s:
                continue
            if len(s) > 80:
                raise ValueError("Setiap nama keahlian maksimal 80 karakter.")
            cleaned.append(s)
        return cleaned

    @field_validator("candidate_name")
    @classmethod
    def validate_candidate_name(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        cleaned = v.strip()
        if len(cleaned) > 100:
            raise ValueError("Nama kandidat maksimal 100 karakter.")
        return cleaned or "Kandidat Mandiri"

    @field_validator("user_context")
    @classmethod
    def validate_user_context(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        if len(v) > 10000:
            raise ValueError("Konteks profil maksimal 10.000 karakter.")
        return v

class AnalysisFeedbackRequest(BaseModel):
    helpful: bool
    note: Optional[str] = None

    @field_validator("note")
    @classmethod
    def validate_note(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        cleaned = v.strip()
        if len(cleaned) > 500:
            raise ValueError("Catatan umpan balik maksimal 500 karakter.")
        return cleaned or None


class AnalysisHistoryItem(BaseModel):
    id: str
    user_id: Optional[str] = None
    candidate_name: str
    extracted_skills: List[str]
    top_role_id: str
    top_role_title: str
    overall_match_score: float
    lexical_score: float
    semantic_score: float
    missing_skills: List[str]
    recommended_course_ids: List[str]
    feedback_helpful: Optional[bool] = None
    feedback_note: Optional[str] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

class AnalysisResponse(BaseModel):
    record_id: Optional[str] = None
    candidate_name: str
    is_scanned_pdf: bool = False
    warning: Optional[str] = None
    total_skills_detected: int
    extracted_skills: List[str]
    pii_redacted_stats: Optional[Dict[str, int]] = None
    experience_summary: Optional[Dict[str, Any]] = None
    top_recommendations: List[RoleRecommendationSchema]
    recommended_courses: List[CourseResponse]
    inference_time_seconds: float
    engine_model: str
