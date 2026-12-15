import re
import json
from typing import List, Dict, Set, Any
from pathlib import Path
from app.config import DATA_SEED_DIR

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
