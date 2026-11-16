import sys
from pathlib import Path

# Add backend directory to sys.path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from app.main import app
from app.database import SessionLocal
from app.api.roles import get_all_roles, get_role_by_id
from app.api.courses import get_all_courses
from app.api.analytics import get_analytics_summary
from app.api.analyze import analyze_manual_skills
from app.schemas.analysis import ManualSkillsAnalysisRequest

def run_api_tests():
    print("=" * 65)
    print("TEST SUITE: FASTAPI CONTROLLERS & ENDPOINTS VALIDATION")
    print("=" * 65)

    # 1. Validate OpenAPI Schema Generation
    print("\n[Uji 1] Memvalidasi Otomatisasi Skema OpenAPI / Swagger UI...")
    schema = app.openapi()
    paths = schema.get("paths", {})
    expected_paths = [
        "/api/analyze/resume",
        "/api/analyze/skills",
        "/api/roles",
        "/api/roles/{role_id}",
        "/api/courses",
        "/api/analytics/summary",
        "/"
    ]
    for p in expected_paths:
        assert p in paths, f"Path {p} tidak terdaftar di OpenAPI schema!"
    print(f"  ✓ Seluruh {len(paths)} endpoint REST API terdaftar valid di /docs dan /openapi.json.")

    db = SessionLocal()
    try:
        # 2. Test Get Roles Controller
        print("\n[Uji 2] Menguji Endpoint Master Roles (/api/roles)...")
        roles = get_all_roles(db=db)
        assert len(roles) >= 16, f"Expected at least 16 roles, got {len(roles)}"
        print(f"  ✓ Berhasil mengambil {len(roles)} posisi jabatan dari basis data.")
        sample_role = get_role_by_id(role_id=roles[0].id, db=db)
        assert sample_role is not None
        print(f"    Rincian Role ID '{sample_role.id}': {sample_role.title} ({sample_role.division})")

        # 3. Test Get Courses Controller
        print("\n[Uji 3] Menguji Endpoint Katalog Kursus (/api/courses)...")
        courses_python = get_all_courses(skill="Python", platform=None, db=db)
        assert len(courses_python) > 0, "Harus ada kursus dengan target skill Python"
        print(f"  ✓ Berhasil mengambil {len(courses_python)} kursus dengan filter 'Python'.")
        print(f"    Contoh Kursus: [{courses_python[0].platform}] {courses_python[0].title}")

        # 4. Test Analytics Summary Controller
        print("\n[Uji 4] Menguji Endpoint Dasbor Analitik (/api/analytics/summary)...")
        summary = get_analytics_summary(db=db)
        stats = summary.get("stats", {})
        assert stats["total_job_roles"] >= 16
        assert stats["total_courses"] >= 36
        assert stats["total_taxonomy_terms"] >= 51
        print("  ✓ Metrik agregat organisasi berhasil dihitung:")
        print(f"    Total Posisi  : {stats['total_job_roles']} peran")
        print(f"    Total Pelatihan: {stats['total_courses']} modul")
        print(f"    Total Taksonomi: {stats['total_taxonomy_terms']} istilah")

        # 5. Test Inference Analysis Controller (POST /api/analyze/skills)
        print("\n[Uji 5] Menguji Endpoint Inferensi Rekomendasi Karir (/api/analyze/skills)...")
        payload = ManualSkillsAnalysisRequest(
            candidate_name="Farhan Developer",
            skills=["Python", "SQL", "Tableau", "Pandas & NumPy", "Data Visualization"],
            user_context="Pengalaman membangun dasbor interaktif Tableau dan manipulasi dataset SQL.",
            alpha_weight=0.6
        )
        analysis_res = analyze_manual_skills(payload=payload, db=db)
        assert analysis_res.total_skills_detected == 5
        assert len(analysis_res.top_recommendations) == 3

        top_role = analysis_res.top_recommendations[0]
        print(f"  ✓ Inferensi Berhasil Dieksekusi (Latensi: {analysis_res.inference_time_seconds} detik):")
        print(f"    Rekomendasi Teratas : {top_role.role_title} ({top_role.division})")
        print(f"    Skor Kesesuaian     : {top_role.overall_match_percentage}%")
        print(f"    Keahlian Terpenuhi  : {top_role.matched_skills}")
        print(f"    Celah Keahlian (Gap): {top_role.missing_skills}")
        print(f"    Pelatihan Terpetakan: {len(analysis_res.recommended_courses)} modul kursus")

        print("\n" + "=" * 65)
        print("SELURUH KONTROLER DAN ENDPOINT FASTAPI BERJALAN 100% SUKSES!")
        print("=" * 65)

    finally:
        db.close()

if __name__ == "__main__":
    run_api_tests()
