export type UserRole = 'employee' | 'hrd' | 'admin';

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
  level: 'Beginner' | 'Intermediate' | 'Advanced';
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

export interface AnalysisResult {
  candidate_name: string;
  total_skills_detected: number;
  extracted_skills: string[];
  top_recommendations: RoleRecommendation[];
  recommended_courses: Course[];
  inference_time_seconds: number;
  created_at: string;
}
