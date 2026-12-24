export type UserRole = 'employee' | 'hrd' | 'admin';

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  current_title?: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: UserProfile;
}

export interface JobRole {
  id: string;
  title: string;
  division: string;
  career_level: string;
  description: string;
  required_skills: string[];
  is_active: boolean;
}

export interface Course {
  id: string;
  title: string;
  platform: string;
  target_skill: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | string;
  duration_hours: number;
  course_url: string;
  is_free: boolean;
  rating: number;
}

export interface SkillTaxonomy {
  id: string;
  canonical_name: string;
  aliases: string[];
  category: string;
}

export interface RoleRecommendation {
  role_id: string;
  role_title: string;
  division: string;
  career_level: string;
  description: string;
  overall_match_percentage: number;
  lexical_match_percentage: number;
  semantic_match_percentage: number;
  matched_skills: string[];
  missing_skills: string[];
}

export interface AnalysisHistoryItem {
  id: string;
  user_id?: string | null;
  candidate_name: string;
  extracted_skills: string[];
  top_role_id: string;
  top_role_title: string;
  overall_match_score: number;
  lexical_score: number;
  semantic_score: number;
  missing_skills: string[];
  recommended_course_ids: string[];
  feedback_helpful?: boolean | null;
  feedback_note?: string | null;
  created_at?: string;
}

export type CourseProgressStatus = 'not_started' | 'in_progress' | 'completed';

export interface CourseProgressItem {
  course_id: string;
  status: CourseProgressStatus;
  certificate_url?: string | null;
  updated_at?: string | null;
}

export interface AnalysisResult {
  record_id?: string;
  candidate_name: string;
  is_scanned_pdf?: boolean;
  warning?: string | null;
  total_skills_detected: number;
  extracted_skills: string[];
  pii_redacted_stats?: {
    emails_redacted?: number;
    phones_redacted?: number;
    nik_redacted?: number;
    social_links_redacted?: number;
    dob_redacted?: number;
  } | null;
  experience_summary?: {
    estimated_years?: number | null;
    inferred_level?: string;
  } | null;
  top_recommendations: RoleRecommendation[];
  recommended_courses: Course[];
  inference_time_seconds: number;
  engine_model?: string;
  created_at?: string;
}
