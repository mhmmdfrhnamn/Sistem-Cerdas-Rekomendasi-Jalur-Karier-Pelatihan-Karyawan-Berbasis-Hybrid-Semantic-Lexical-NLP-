from pydantic import BaseModel
from typing import List, Optional, Dict, Any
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
    candidate_name: Optional[str] = "Kandidat Mandiri"
    skills: List[str]
    user_context: Optional[str] = None
    alpha_weight: Optional[float] = 0.6

class AnalysisResponse(BaseModel):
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
