from __future__ import annotations

import threading
import time
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Set, Tuple
try:
    import numpy as np
except ImportError:
    np = None  # type: ignore
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.models import JobRole, Course
from app.engine.embedding_engine import EmbeddingEngine
from app.config import DEFAULT_ALPHA_WEIGHT, NLP_CACHE_TTL_SECONDS


class _RoleVectorCache:
    """
    Cache in-memory thread-safe untuk seluruh representasi vektor JobRole aktif.
    - Menghindari query berulang ke tabel `job_roles` serta menghindari re-encoding
      (SBERT) atau re-fitting (TF-IDF) di setiap permintaan inferensi.
    - Hanya menyimpan snapshot dict immutable (bukan ORM instance terikat Session).
    - Di-invalidate otomatis oleh hook pada POST/PUT/DELETE /api/roles.
    """

    def __init__(self):
        self._lock = threading.RLock()
        self._entries: Optional[List[Dict[str, Any]]] = None
        self._neural_matrix: Optional[Any] = None
        self._tfidf_vectorizer = None
        self._tfidf_matrix = None
        self._engine_signature: Optional[Tuple[bool, str]] = None
        self._built_monotonic: float = 0.0
        self._version: int = 0
        self._hits: int = 0
        self._misses: int = 0
        self._invalidations: int = 0
        self._last_built_at: Optional[str] = None
        self._last_invalidated_at: Optional[str] = None
        self._last_invalidation_reason: Optional[str] = None

    def _is_expired(self) -> bool:
        if NLP_CACHE_TTL_SECONDS <= 0:
            return False
        return (time.monotonic() - self._built_monotonic) >= NLP_CACHE_TTL_SECONDS

    def get_or_build(
        self, db: Session, embedding_engine: EmbeddingEngine
    ) -> Dict[str, Any]:
        engine_sig = (embedding_engine.is_neural, embedding_engine.model_type)
        with self._lock:
            if (
                self._entries is not None
                and self._engine_signature == engine_sig
                and not self._is_expired()
            ):
                self._hits += 1
                return {
                    "entries": self._entries,
                    "neural_matrix": self._neural_matrix,
                    "tfidf_vectorizer": self._tfidf_vectorizer,
                    "tfidf_matrix": self._tfidf_matrix,
                    "is_neural": engine_sig[0],
                    "cache_hit": True,
                    "cache_version": self._version,
                }

            # Cache miss atau mode engine berubah -> bangun ulang snapshot dari DB
            active_roles = (
                db.query(JobRole)
                .filter(JobRole.is_active == True)
                .order_by(JobRole.id.asc())
                .all()
            )
            entries: List[Dict[str, Any]] = []
            texts_to_encode: List[str] = []

            for role in active_roles:
                skills_list = [s.strip() for s in (role.required_skills or []) if s and s.strip()]
                skills_str = ", ".join(skills_list)
                role_text = (
                    f"Posisi: {role.title}. Divisi: {role.division}. Level: {role.career_level}. "
                    f"Deskripsi: {role.description}. Keahlian wajib: {skills_str}."
                )
                req_map = {s.lower(): s for s in skills_list}
                entries.append(
                    {
                        "role_id": role.id,
                        "role_title": role.title,
                        "division": role.division,
                        "career_level": role.career_level,
                        "description": role.description,
                        "role_text": role_text,
                        "required_skills_map": req_map,
                    }
                )
                texts_to_encode.append(role_text)

            neural_matrix = None
            tfidf_vectorizer = None
            tfidf_matrix = None

            if texts_to_encode:
                if embedding_engine.is_neural:
                    neural_matrix = embedding_engine.encode(texts_to_encode)
                else:
                    tfidf_vectorizer, tfidf_matrix = embedding_engine.build_tfidf_index(
                        texts_to_encode
                    )

            self._entries = entries
            self._neural_matrix = neural_matrix
            self._tfidf_vectorizer = tfidf_vectorizer
            self._tfidf_matrix = tfidf_matrix
            self._engine_signature = engine_sig
            self._built_monotonic = time.monotonic()
            self._misses += 1
            self._version += 1
            self._last_built_at = datetime.now(timezone.utc).isoformat()

            return {
                "entries": self._entries,
                "neural_matrix": self._neural_matrix,
                "tfidf_vectorizer": self._tfidf_vectorizer,
                "tfidf_matrix": self._tfidf_matrix,
                "is_neural": engine_sig[0],
                "cache_hit": False,
                "cache_version": self._version,
            }

    def invalidate(self, reason: str = "manual") -> Dict[str, Any]:
        with self._lock:
            self._entries = None
            self._neural_matrix = None
            self._tfidf_vectorizer = None
            self._tfidf_matrix = None
            self._engine_signature = None
            self._built_monotonic = 0.0
            self._invalidations += 1
            self._last_invalidated_at = datetime.now(timezone.utc).isoformat()
            self._last_invalidation_reason = reason
            return self.get_status()

    def get_status(self) -> Dict[str, Any]:
        with self._lock:
            warm = self._entries is not None and not self._is_expired()
            return {
                "is_warm": warm,
                "cached_roles_count": len(self._entries) if warm and self._entries is not None else 0,
                "ttl_seconds": NLP_CACHE_TTL_SECONDS,
                "version": self._version,
                "hits": self._hits,
                "misses": self._misses,
                "invalidations": self._invalidations,
                "last_built_at": self._last_built_at,
                "last_invalidated_at": self._last_invalidated_at,
                "last_invalidation_reason": self._last_invalidation_reason,
            }


_role_vector_cache = _RoleVectorCache()


def invalidate_role_vector_cache(reason: str = "manual") -> Dict[str, Any]:
    """Hook invalidasi cache vektor JobRole (dipanggil saat POST/PUT/DELETE /api/roles)."""
    return _role_vector_cache.invalidate(reason=reason)


def get_role_cache_status() -> Dict[str, Any]:
    """Mengembalikan statistik & status warm/cold dari RoleVectorCache in-memory."""
    return _role_vector_cache.get_status()


class HybridMatcher:
    """
    Mesin pencocokan hibrida (Hybrid Semantic-Lexical Matching Engine)
    yang menggabungkan:
    1. Lexical Set Overlap (Kepastian skill konkret, case-insensitive)
    2. Cached Vector Cosine Similarity (Neural SBERT / TF-IDF N-Gram)
    """

    def __init__(self, db: Session, alpha: float = DEFAULT_ALPHA_WEIGHT):
        self.db = db
        self.alpha = float(alpha)
        self.embedding_engine = EmbeddingEngine()
        self._snapshot = _role_vector_cache.get_or_build(
            db=self.db,
            embedding_engine=self.embedding_engine,
        )
        self.role_data: List[Dict[str, Any]] = self._snapshot["entries"]
        self.cache_hit: bool = bool(self._snapshot["cache_hit"])

    def match(
        self,
        user_skills: List[str],
        user_context_text: Optional[str] = None,
        top_k: int = 3,
    ) -> Dict[str, Any]:
        """
        Mengevaluasi keselarasan kompetensi pengguna terhadap seluruh jabatan aktif ter-cache.
        Mengembalikan rekomendasi terurut, rincian missing skills, dan modul kursus penutup gap.
        """
        start_time = time.time()
        user_skills_lower = {s.strip().lower() for s in user_skills if s and s.strip()}

        # 1. Siapkan teks profil pengguna untuk inferensi semantik
        if user_context_text and len(user_context_text.strip()) > 30:
            user_text = f"Profil Keahlian: {', '.join(user_skills)}. Pengalaman: {user_context_text[:500]}"
        else:
            user_text = f"Profil Keahlian: {', '.join(user_skills)}"

        if not self.role_data:
            semantic_scores: List[float] = []
        elif self._snapshot["is_neural"] and self._snapshot["neural_matrix"] is not None:
            user_vector = self.embedding_engine.encode(user_text)[0]
            # Matriks role & user sudah L2-normalized -> dot product = cosine similarity
            sims = np.dot(self._snapshot["neural_matrix"], user_vector)
            semantic_scores = [float(np.clip(s, 0.0, 1.0)) for s in sims]
        else:
            semantic_scores = self.embedding_engine.score_with_tfidf_index(
                query_text=user_text,
                vectorizer=self._snapshot["tfidf_vectorizer"],
                corpus_matrix=self._snapshot["tfidf_matrix"],
                corpus_size=len(self.role_data),
            )

        scored_results = []
        all_missing_skills: Set[str] = set()

        # 2. Hitung skor untuk tiap posisi jabatan
        for idx, item in enumerate(self.role_data):
            req_map: Dict[str, str] = item["required_skills_map"]

            # A. Skor Leksikal (Case-Insensitive Set Overlap)
            if len(req_map) > 0:
                matched = {
                    display_name
                    for key_lower, display_name in req_map.items()
                    if key_lower in user_skills_lower
                }
                missing = {
                    display_name
                    for key_lower, display_name in req_map.items()
                    if key_lower not in user_skills_lower
                }
                lexical_score = len(matched) / len(req_map)
            else:
                matched = set()
                missing = set()
                lexical_score = 1.0

            # B. Skor Semantik (Cosine Similarity)
            semantic_score = semantic_scores[idx] if idx < len(semantic_scores) else 0.0

            # C. Skor Hibrida Terbobot: Score = (alpha * lexical) + ((1 - alpha) * semantic)
            final_score = (self.alpha * lexical_score) + ((1.0 - self.alpha) * semantic_score)

            overall_pct = round(final_score * 100, 1)
            lexical_pct = round(lexical_score * 100, 1)
            semantic_pct = round(semantic_score * 100, 1)

            scored_results.append(
                {
                    "role_id": item["role_id"],
                    "role_title": item["role_title"],
                    "division": item["division"],
                    "career_level": item["career_level"],
                    "description": item["description"],
                    "overall_match_percentage": overall_pct,
                    "lexical_match_percentage": lexical_pct,
                    "semantic_match_percentage": semantic_pct,
                    "matched_skills": sorted(list(matched)),
                    "missing_skills": sorted(list(missing)),
                    "raw_score": final_score,
                }
            )

        # 3. Urutkan berdasarkan skor akhir tertinggi
        scored_results.sort(key=lambda x: x["raw_score"], reverse=True)
        top_recommendations = scored_results[:top_k]

        # Kumpulkan missing skills dari posisi teratas
        for rec in top_recommendations:
            for s in rec["missing_skills"]:
                all_missing_skills.add(s)

        # 4. Ambil modul pelatihan untuk missing skills (case-insensitive)
        recommended_courses = []
        if all_missing_skills:
            missing_lower = {s.strip().lower() for s in all_missing_skills if s and s.strip()}
            courses = (
                self.db.query(Course)
                .filter(func.lower(Course.target_skill).in_(missing_lower))
                .all()
            )
            for c in courses:
                recommended_courses.append(
                    {
                        "id": c.id,
                        "title": c.title,
                        "platform": c.platform,
                        "target_skill": c.target_skill,
                        "level": c.level,
                        "duration_hours": c.duration_hours,
                        "course_url": c.course_url,
                        "is_free": c.is_free,
                        "rating": c.rating,
                    }
                )

        duration = round(time.time() - start_time, 3)

        return {
            "total_roles_evaluated": len(scored_results),
            "top_recommendations": top_recommendations,
            "all_ranked_roles": scored_results,
            "recommended_courses": recommended_courses,
            "inference_time_seconds": duration,
            "alpha_weight": self.alpha,
            "engine_model": getattr(self.embedding_engine, "model_type", "Hybrid Engine"),
            "cache_hit": self.cache_hit,
        }
