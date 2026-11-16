import time
from typing import List, Dict, Any, Optional, Set
from sqlalchemy.orm import Session
from app.models import JobRole, Course
from app.engine.embedding_engine import EmbeddingEngine
from app.config import DEFAULT_ALPHA_WEIGHT

class HybridMatcher:
    """
    Mesin pencocokan hibrida (Hybrid Semantic-Lexical Matching Engine)
    yang menggabungkan:
    1. Lexical Set Overlap (Kepastian skill konkret)
    2. Dense Vector Cosine Similarity (Kesesuaian semantik dan konteks)
    """

    def __init__(self, db: Session, alpha: float = DEFAULT_ALPHA_WEIGHT):
        self.db = db
        self.alpha = float(alpha)
        self.embedding_engine = EmbeddingEngine()
        self._cache_role_vectors()

    def _cache_role_vectors(self):
        """
        Pre-compute representasi teks & vektor untuk seluruh posisi jabatan aktif di database.
        """
        self.roles = self.db.query(JobRole).filter(JobRole.is_active == True).all()
        self.role_data = []

        if not self.roles:
            return

        texts_to_encode = []
        for role in self.roles:
            # Gabungkan judul, divisi, deskripsi, dan skill wajib menjadi representasi teks semantik
            skills_str = ", ".join(role.required_skills)
            role_text = f"Posisi: {role.title}. Divisi: {role.division}. Level: {role.career_level}. Deskripsi: {role.description}. Keahlian wajib: {skills_str}."
            texts_to_encode.append(role_text)

        # Batch encode untuk efisiensi
        vectors = self.embedding_engine.encode(texts_to_encode)

        for idx, role in enumerate(self.roles):
            self.role_data.append({
                "role": role,
                "required_skills_set": set(role.required_skills),
                "vector": vectors[idx]
            })

    def match(
        self,
        user_skills: List[str],
        user_context_text: Optional[str] = None,
        top_k: int = 3
    ) -> Dict[str, Any]:
        """
        Mengevaluasi keselarasan kompetensi pengguna terhadap seluruh jabatan.
        Mengembalikan rekomendasi terurut, rincian missing skills, dan modul kursus penutup gap.
        """
        start_time = time.time()
        user_skill_set = set(user_skills)

        # 1. Siapkan teks profil pengguna untuk inferensi semantik
        if user_context_text and len(user_context_text.strip()) > 30:
            user_text = f"Profil Keahlian: {', '.join(user_skills)}. Pengalaman: {user_context_text[:500]}"
        else:
            user_text = f"Profil Keahlian: {', '.join(user_skills)}"

        user_vector = self.embedding_engine.encode(user_text)[0]

        scored_results = []
        all_missing_skills: Set[str] = set()

        # 2. Hitung skor untuk tiap posisi jabatan
        for item in self.role_data:
            role = item["role"]
            req_set = item["required_skills_set"]
            role_vec = item["vector"]

            # A. Skor Leksikal (Jaccard / Overlap)
            if len(req_set) > 0:
                matched = user_skill_set.intersection(req_set)
                missing = req_set.difference(user_skill_set)
                lexical_score = len(matched) / len(req_set)
            else:
                matched = set()
                missing = set()
                lexical_score = 1.0

            # B. Skor Semantik (Cosine Similarity)
            semantic_score = self.embedding_engine.calculate_similarity(user_vector, role_vec)

            # C. Skor Hibrida Terbobot
            # Score = (alpha * lexical) + ((1 - alpha) * semantic)
            final_score = (self.alpha * lexical_score) + ((1.0 - self.alpha) * semantic_score)

            # Persentase (0 - 100)
            overall_pct = round(final_score * 100, 1)
            lexical_pct = round(lexical_score * 100, 1)
            semantic_pct = round(semantic_score * 100, 1)

            scored_results.append({
                "role_id": role.id,
                "role_title": role.title,
                "division": role.division,
                "career_level": role.career_level,
                "description": role.description,
                "overall_match_percentage": overall_pct,
                "lexical_match_percentage": lexical_pct,
                "semantic_match_percentage": semantic_pct,
                "matched_skills": sorted(list(matched)),
                "missing_skills": sorted(list(missing)),
                "raw_score": final_score
            })

        # 3. Urutkan berdasarkan skor akhir tertinggi
        scored_results.sort(key=lambda x: x["raw_score"], reverse=True)
        top_recommendations = scored_results[:top_k]

        # Kumpulkan missing skills dari posisi teratas
        for rec in top_recommendations:
            for s in rec["missing_skills"]:
                all_missing_skills.add(s)

        # 4. Ambil modul pelatihan untuk missing skills
        recommended_courses = []
        if all_missing_skills:
            courses = self.db.query(Course).filter(Course.target_skill.in_(all_missing_skills)).all()
            for c in courses:
                recommended_courses.append({
                    "id": c.id,
                    "title": c.title,
                    "platform": c.platform,
                    "target_skill": c.target_skill,
                    "level": c.level,
                    "duration_hours": c.duration_hours,
                    "course_url": c.course_url,
                    "is_free": c.is_free,
                    "rating": c.rating
                })

        duration = round(time.time() - start_time, 3)

        return {
            "total_roles_evaluated": len(scored_results),
            "top_recommendations": top_recommendations,
            "all_ranked_roles": scored_results,
            "recommended_courses": recommended_courses,
            "inference_time_seconds": duration,
            "alpha_weight": self.alpha,
            "engine_model": getattr(self.embedding_engine, "model_type", "Hybrid Engine")
        }
