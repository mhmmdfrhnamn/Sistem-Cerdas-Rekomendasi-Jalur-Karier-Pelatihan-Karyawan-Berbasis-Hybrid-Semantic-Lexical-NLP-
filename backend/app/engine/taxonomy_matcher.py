import re
import json
import threading
import time
from datetime import datetime, timezone
from typing import List, Dict, Set, Any, Optional
from pathlib import Path
from app.config import DATA_SEED_DIR, NLP_CACHE_TTL_SECONDS

class TaxonomyMatcher:
    """
    Ekstraksi keahlian (Skill Extraction & Normalization) berbasis
    kamus taksonomi dan pencocokan ekspresi reguler berbatas kata (word boundaries).
    """

    def __init__(self, taxonomy_data: List[Dict[str, Any]] = None):
        if taxonomy_data is None:
            # Muat dari file seed_taxonomy.json sebagai basis data default
            tax_path = DATA_SEED_DIR / "seed_taxonomy.json"
            if tax_path.exists():
                with open(tax_path, "r", encoding="utf-8") as f:
                    self.taxonomy_data = json.load(f)
            else:
                self.taxonomy_data = []
        else:
            self.taxonomy_data = taxonomy_data

        self._compile_patterns()

    def _compile_patterns(self):
        """
        Menyusun pola regex serta lookup exact case-insensitive untuk setiap
        istilah kanonikal dan aliasnya.
        Menangani istilah bersimbol (+, #, .) serta kata berbatas kata (\b).
        """
        self.rules = []
        self.alias_lookup: Dict[str, str] = {}

        for item in self.taxonomy_data:
            canonical = item["canonical_name"].strip()
            aliases = item.get("aliases", [])
            patterns = []

            canonical_key = " ".join(canonical.lower().split())
            if canonical_key:
                self.alias_lookup[canonical_key] = canonical

            for alias in aliases:
                alias_clean = alias.strip()
                if not alias_clean:
                    continue

                alias_key = " ".join(alias_clean.lower().split())
                if alias_key and alias_key not in self.alias_lookup:
                    self.alias_lookup[alias_key] = canonical

                escaped = re.escape(alias_clean)

                # Kasus khusus simbol di akhir (c++, c#, .net)
                if alias_clean.lower() in ["c++", "cpp"]:
                    patterns.append(r'\b(c\+\+|cpp)(?!\w)')
                elif alias_clean.lower() in ["c#", "csharp"]:
                    patterns.append(r'\b(c\#|csharp)(?!\w)')
                elif alias_clean.lower() in ["go", "golang"]:
                    patterns.append(r'\b(golang|go\s+lang|go\s+programming)\b')
                elif alias_clean.lower() == "r":
                    patterns.append(r'\b(r\s+programming|r\s+language|r-studio)\b')
                elif alias_clean.lower() in ["html", "html5", "css", "css3"]:
                    patterns.append(r'\b(html5?|css3?)\b')
                elif re.search(r'[^\w\s]', alias_clean):
                    # Mengandung simbol seperti next.js, node.js, ci/cd
                    patterns.append(r'(?:\b|\s|^)' + escaped + r'(?:\b|\s|[,\.;:\)\/]|$)')
                else:
                    # Kata standar alfanumerik (Python, FastAPI, SQL, Docker, dll)
                    patterns.append(r'\b' + escaped + r'\b')

            compiled_regex = re.compile("|".join(patterns), re.IGNORECASE) if patterns else None
            self.rules.append({
                "canonical": canonical,
                "category": item.get("category", "General"),
                "regex": compiled_regex
            })

    def normalize_skills(self, raw_skills: List[str]) -> List[str]:
        """
        Menormalisasi daftar skill input manual (case-insensitive & sinonim taksonomi)
        menjadi nama kanonikal standar, sambil mempertahankan skill kustom yang belum
        terdaftar di kamus dan menghapus duplikat secara case-insensitive.
        """
        normalized: List[str] = []
        seen_lower: Set[str] = set()

        def _append_unique(skill_name: str) -> None:
            key = skill_name.strip().lower()
            if key and key not in seen_lower:
                seen_lower.add(key)
                normalized.append(skill_name.strip())

        for raw in raw_skills:
            cleaned = " ".join(str(raw).strip().split())
            if not cleaned:
                continue

            lookup_key = cleaned.lower()
            if lookup_key in self.alias_lookup:
                _append_unique(self.alias_lookup[lookup_key])
                continue

            extracted = self.extract_skills(cleaned)["skills"]
            if extracted:
                for canonical in extracted:
                    _append_unique(canonical)
            else:
                _append_unique(cleaned)

        return normalized

    def extract_skills(self, text: str) -> Dict[str, Any]:
        """
        Mengekstrak daftar keahlian dari teks yang diberikan.
        Mengembalikan himpunan keahlian kanonikal dan rincian bukti teks (evidence).
        """
        if not text:
            return {"skills": [], "categories": {}, "matches_count": 0}

        detected_canonical: Set[str] = set()
        skill_categories: Dict[str, List[str]] = {}
        evidence: Dict[str, List[str]] = {}

        for rule in self.rules:
            if rule["regex"]:
                matches = rule["regex"].findall(text)
                if matches:
                    canonical = rule["canonical"]
                    detected_canonical.add(canonical)
                    evidence[canonical] = list(set([m if isinstance(m, str) else m[0] for m in matches]))
                    
                    cat = rule["category"]
                    if cat not in skill_categories:
                        skill_categories[cat] = []
                    skill_categories[cat].append(canonical)

        sorted_skills = sorted(list(detected_canonical))

        return {
            "skills": sorted_skills,
            "categories": skill_categories,
            "evidence": evidence,
            "matches_count": len(sorted_skills)
        }


class _TaxonomyMatcherCache:
    """
    Cache in-memory thread-safe untuk TaxonomyMatcher yang sudah mengompilasi pola regex.
    - Menghindari query penuh tabel `skill_taxonomies` dan kompilasi ulang 50+ regex pada setiap request.
    - Mendukung TTL (NLP_CACHE_TTL_SECONDS) agar aman di deployment multi-worker,
      serta invalidation hook instan saat POST/PUT/DELETE /api/taxonomies.
    """

    def __init__(self):
        self._lock = threading.RLock()
        self._matcher: Optional[TaxonomyMatcher] = None
        self._terms_count: int = 0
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

    def get_or_build(self, db: Any) -> TaxonomyMatcher:
        with self._lock:
            if self._matcher is not None and not self._is_expired():
                self._hits += 1
                return self._matcher

            from app.models import SkillTaxonomy

            db_taxonomies = db.query(SkillTaxonomy).all()
            if db_taxonomies:
                taxonomy_data = [
                    {
                        "canonical_name": t.canonical_name,
                        "aliases": t.aliases or [t.canonical_name.lower()],
                        "category": t.category,
                    }
                    for t in db_taxonomies
                ]
            else:
                taxonomy_data = None

            matcher = TaxonomyMatcher(taxonomy_data=taxonomy_data)
            self._matcher = matcher
            self._terms_count = len(matcher.taxonomy_data)
            self._built_monotonic = time.monotonic()
            self._misses += 1
            self._version += 1
            self._last_built_at = datetime.now(timezone.utc).isoformat()
            return matcher

    def invalidate(self, reason: str = "manual") -> Dict[str, Any]:
        with self._lock:
            self._matcher = None
            self._terms_count = 0
            self._built_monotonic = 0.0
            self._invalidations += 1
            self._last_invalidated_at = datetime.now(timezone.utc).isoformat()
            self._last_invalidation_reason = reason
            return self.get_status()

    def get_status(self) -> Dict[str, Any]:
        with self._lock:
            warm = self._matcher is not None and not self._is_expired()
            return {
                "is_warm": warm,
                "cached_terms_count": self._terms_count if warm else 0,
                "ttl_seconds": NLP_CACHE_TTL_SECONDS,
                "version": self._version,
                "hits": self._hits,
                "misses": self._misses,
                "invalidations": self._invalidations,
                "last_built_at": self._last_built_at,
                "last_invalidated_at": self._last_invalidated_at,
                "last_invalidation_reason": self._last_invalidation_reason,
            }


_taxonomy_matcher_cache = _TaxonomyMatcherCache()


def get_cached_taxonomy_matcher(db: Any) -> TaxonomyMatcher:
    """Mengambil instance TaxonomyMatcher ter-cache dari memori (atau membangun ulang jika cold/expired)."""
    return _taxonomy_matcher_cache.get_or_build(db)


def invalidate_taxonomy_cache(reason: str = "manual") -> Dict[str, Any]:
    """Hook invalidasi cache TaxonomyMatcher (dipanggil saat POST/PUT/DELETE /api/taxonomies)."""
    return _taxonomy_matcher_cache.invalidate(reason=reason)


def get_taxonomy_cache_status() -> Dict[str, Any]:
    """Mengembalikan statistik & status warm/cold dari TaxonomyMatcher cache."""
    return _taxonomy_matcher_cache.get_status()
