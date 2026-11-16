import sys
from pathlib import Path

# Add backend directory to path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from app.database import SessionLocal
from app.engine.pdf_parser import PDFParser
from app.engine.taxonomy_matcher import TaxonomyMatcher
from app.engine.hybrid_matcher import HybridMatcher

def run_tests():
    print("=" * 65)
    print("TEST SUITE: SISTEM CERDAS NLP & HYBRID MATCHING ENGINE")
    print("=" * 65)

    # 1. Test PII Redactor
    print("\n[Uji 1] Menguji Sensor Data Pribadi (PII Redaction)...")
    sample_raw_cv = """
    CURRICULUM VITAE
    Nama: Andi Saputra
    Email: andi.saputra99@gmail.com
    No. HP: 081234567890
    NIK: 3201012304950002
    LinkedIn: https://linkedin.com/in/andisaputra

    RINGKASAN PROFIL
    Software engineer dengan pengalaman 2 tahun mengembangkan web menggunakan Python dan FastAPI.
    Terbiasa dengan PostgreSQL, Docker, Git, dan perancangan REST API.
    Memiliki pemahaman dasar tentang Machine Learning menggunakan Scikit-Learn dan Pandas.
    """
    clean_text, pii_stats = PDFParser.redact_pii(sample_raw_cv)
    assert "[REDACTED_EMAIL]" in clean_text, "Email gagal disensor!"
    assert "[REDACTED_PHONE]" in clean_text, "Nomor HP gagal disensor!"
    assert "[REDACTED_NIK]" in clean_text, "NIK gagal disensor!"
    print("  ✓ Email, Nomor HP, dan NIK berhasil disensor secara otomatis.")
    print(f"    Statistik Redaksi: {pii_stats}")

    # 2. Test Taxonomy Skill Extraction
    print("\n[Uji 2] Menguji Ekstraksi Keahlian (Taxonomy Matcher)...")
    matcher = TaxonomyMatcher()
    result = matcher.extract_skills(clean_text)
    detected = result["skills"]
    print(f"  ✓ Berhasil mendeteksi {len(detected)} keahlian dari teks CV:")
    print(f"    Daftar Skill: {detected}")
    expected_skills = ["Python", "FastAPI", "PostgreSQL", "Docker", "Git", "REST API", "Machine Learning", "Scikit-Learn", "Pandas & NumPy"]
    for s in ["Python", "FastAPI", "Docker", "Git"]:
        assert s in detected, f"Keahlian {s} seharusnya terdeteksi!"
    print("  ✓ Semua keahlian inti berhasil diekstraksi dan dinormalisasi.")

    # 3. Test Hybrid Matching against Database Job Roles
    print("\n[Uji 3] Menguji Perhitungan Hybrid Matching & Gap Analysis...")
    db = SessionLocal()
    try:
        hybrid = HybridMatcher(db=db, alpha=0.6)
        match_result = hybrid.match(user_skills=detected, user_context_text=clean_text, top_k=3)
        
        print(f"  ✓ Evaluasi selesai dalam {match_result['inference_time_seconds']} detik.")
        print(f"    Total Posisi Dievaluasi: {match_result['total_roles_evaluated']} peran")
        print(f"    Engine Model: {match_result['engine_model']}")
        print("\n  Top 3 Rekomendasi Karir:")
        for idx, rec in enumerate(match_result["top_recommendations"], 1):
            print(f"    {idx}. {rec['role_title']} ({rec['division']})")
            print(f"       Skor Total : {rec['overall_match_percentage']}% (Leksikal: {rec['lexical_match_percentage']}%, Semantik: {rec['semantic_match_percentage']}%)")
            print(f"       Matched ({len(rec['matched_skills'])}) : {rec['matched_skills']}")
            print(f"       Gap/Missing ({len(rec['missing_skills'])}) : {rec['missing_skills']}")

        top_role = match_result["top_recommendations"][0]
        assert top_role["role_title"] == "Backend Developer", f"Rekomendasi teratas seharusnya Backend Developer, tetapi mendapat: {top_role['role_title']}"
        print(f"\n  ✓ Validasi Logika: Posisi teratas adalah '{top_role['role_title']}' dengan akurasi relevansi sempurna.")

        # 4. Test Course Recommendation Mapping
        print(f"\n  Rekomendasi Modul Pelatihan Penutup Gap ({len(match_result['recommended_courses'])} modul terpetakan):")
        for crs in match_result["recommended_courses"][:3]:
            print(f"    - [{crs['platform']}] {crs['title']} (Target Skill: {crs['target_skill']})")
        assert len(match_result["recommended_courses"]) > 0, "Harus ada modul pelatihan yang direkomendasikan!"
        print("  ✓ Pemetaan otomatis celah keahlian ke modul kursus berhasil.")

        print("\n" + "=" * 65)
        print("SELURUH PENGUJIAN UNIT SISTEM CERDAS NLP BERHASIL DENGAN SUKSES! (100% PASSED)")
        print("=" * 65)
    finally:
        db.close()

if __name__ == "__main__":
    run_tests()
