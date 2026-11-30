from pydantic import BaseModel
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
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class AnalysisResponse(BaseModel):
    record_id: Optional[str] = None
    candidate_name: str
    is_scanned_pdf: bool = False
    warning: Optional[str] = None
    total_skills_detected: int
    extracted_skills: List[str]
    pii_redacted_stats: Optional[Dict[str, int]] = None
    top_recommendations: List[RoleRecommendationSchema]
    recommended_courses: List[CourseResponse]
    inference_time_seconds: float
    engine_model: str
