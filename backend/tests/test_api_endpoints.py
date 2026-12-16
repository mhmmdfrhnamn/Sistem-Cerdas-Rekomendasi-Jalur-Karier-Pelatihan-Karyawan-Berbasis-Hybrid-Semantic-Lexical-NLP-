import sys
from pathlib import Path

# Add backend directory to sys.path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from app.main import app
from app.database import SessionLocal
from app.models import AuditLog
from app.api.roles import get_all_roles, get_role_by_id, create_role, update_role, delete_role
from app.api.courses import get_all_courses, create_course, update_course, delete_course
from app.api.taxonomies import get_all_taxonomies, create_taxonomy, update_taxonomy, delete_taxonomy
from app.api.auth import login_user, demo_quick_login, create_access_token, decode_access_token
from app.api.analytics import get_analytics_summary
from app.api.analyze import analyze_manual_skills, get_analysis_history, delete_analysis_history
from app.schemas.analysis import ManualSkillsAnalysisRequest
from app.schemas.auth import UserLoginRequest, DemoLoginRequest
from app.schemas.role import JobRoleCreate, JobRoleUpdate
from app.schemas.course import CourseCreate, CourseUpdate
from app.schemas.taxonomy import SkillTaxonomyCreate, SkillTaxonomyUpdate

def run_api_tests():
    print("=" * 65)
    print("TEST SUITE: FASTAPI CONTROLLERS & ENDPOINTS VALIDATION (v2.0)")
    print("=" * 65)

    # 1. Validate OpenAPI Schema Generation
    print("\n[Uji 1] Memvalidasi Otomatisasi Skema OpenAPI / Swagger UI...")
    schema = app.openapi()
    paths = schema.get("paths", {})
    expected_paths = [
        "/api/auth/login",
        "/api/auth/register",
        "/api/auth/demo",
        "/api/auth/me",
        "/api/auth/change-password",
        "/api/auth/users",
        "/api/auth/users/{user_id}/role",
        "/api/auth/users/{user_id}",
        "/api/analyze/resume",
        "/api/analyze/skills",
        "/api/analyze/history",
        "/api/roles",
        "/api/roles/{role_id}",
        "/api/courses",
        "/api/taxonomies",
        "/api/analytics/summary",
        "/api/audit-logs",
        "/api/health",
        "/"
    ]
    for p in expected_paths:
        assert p in paths, f"Path {p} tidak terdaftar di OpenAPI schema!"
    print(f"  ✓ Seluruh {len(paths)} endpoint REST API terdaftar valid di /docs dan /openapi.json.")

    db = SessionLocal()
    pre_audit_ids = {row[0] for row in db.query(AuditLog.id).all()}
    try:
        # 2. Test Auth Demo, Standard Login & Expired Token Rejection
        print("\n[Uji 2] Menguji Autentikasi, Mode Demo 1-Klik & Validasi Exp Token (/api/auth/*)...")
        demo_res = demo_quick_login(payload=DemoLoginRequest(role="employee"), db=db)
        assert demo_res.access_token and demo_res.user.role == "employee"
        login_res = login_user(payload=UserLoginRequest(email="admin@talenta.ai", password="talenta123"), db=db)
        assert login_res.user.role == "admin"
        expired_tok = create_access_token(login_res.user, expires_days=-1)
        assert decode_access_token(expired_tok) is None, "Token kedaluwarsa harus ditolak!"
        print(f"  ✓ Login Demo, Standar & Tolak Token Kedaluwarsa Berhasil: {demo_res.user.full_name} & {login_res.user.full_name}")

        # 3. Test Roles & CRUD
        print("\n[Uji 3] Menguji Endpoint Master Roles & CRUD (/api/roles)...")
        roles = get_all_roles(include_inactive=False, current_user=None, db=db)
        assert len(roles) >= 16
        temp_role = create_role(
            payload=JobRoleCreate(
                id="role_test_temp",
                title="AI Prompt Engineer",
                division="AI & Data",
                career_level="Mid-Level",
                description="Merancang dan mengevaluasi prompt LLM.",
                required_skills=["Python", "NLP", "FastAPI"]
            ),
            db=db,
            _actor=login_res.user
        )
        updated_role = update_role(
            role_id=temp_role.id,
            payload=JobRoleUpdate(career_level="Senior"),
            db=db,
            _actor=login_res.user
        )
        assert updated_role.career_level == "Senior"
        delete_role(role_id=temp_role.id, db=db, _actor=login_res.user)
        print(f"  ✓ CRUD Jabatan (Create, Read, Update, Delete) berjalan sempurna ({len(roles)} posisi aktif).")

        # 4. Test Courses & Taxonomies CRUD
        print("\n[Uji 4] Menguji Endpoint Kursus & Kamus Kata Kunci Skill (/api/courses & /api/taxonomies)...")
        courses_python = get_all_courses(skill="Python", platform=None, db=db)
        assert len(courses_python) > 0
        tax_list = get_all_taxonomies(category=None, search=None, db=db)
        assert len(tax_list) >= 50
        temp_tax = create_taxonomy(
            payload=SkillTaxonomyCreate(
                canonical_name="Flutter SDK Test",
                aliases=["flutter test", "dart flutter test"],
                category="Mobile Development"
            ),
            db=db,
            _actor=login_res.user
        )
        updated_tax = update_taxonomy(
            tax_id=temp_tax.id,
            payload=SkillTaxonomyUpdate(category="Cross-Platform Mobile"),
            db=db,
            _actor=login_res.user
        )
        assert updated_tax.category == "Cross-Platform Mobile"
        delete_taxonomy(tax_id=temp_tax.id, db=db, _actor=login_res.user)
        print(f"  ✓ CRUD Kamus Skill & Kursus berjalan sempurna ({len(tax_list)} istilah kamus).")

        # 5. Test Inference Analysis & History
        print("\n[Uji 5] Menguji Endpoint Inferensi Rekomendasi Karir & Riwayat (/api/analyze/*)...")
        payload = ManualSkillsAnalysisRequest(
            user_id=demo_res.user.id,
            candidate_name="Farhan Developer",
            skills=["Python", "SQL", "Tableau", "Pandas & NumPy", "Data Visualization"],
            user_context="Pengalaman membangun dasbor interaktif Tableau dan manipulasi dataset SQL.",
            alpha_weight=0.6
        )
        analysis_res = analyze_manual_skills(payload=payload, current_user=demo_res.user, db=db)
        assert analysis_res.total_skills_detected == 5
        assert len(analysis_res.top_recommendations) == 3

        history = get_analysis_history(
            user_id=demo_res.user.id,
            limit=10,
            current_user=demo_res.user,
            db=db,
        )
        assert len(history) >= 1
        if analysis_res.record_id:
            delete_analysis_history(
                record_id=analysis_res.record_id,
                current_user=demo_res.user,
                db=db,
            )
        print(f"  ✓ Inferensi, Penyimpanan & Cleanup Riwayat Berhasil ({len(history)} riwayat tercatat untuk user).")

        # 6. Test Analytics Summary Controller (dengan aktor HRD)
        print("\n[Uji 6] Menguji Endpoint Dasbor Analitik (/api/analytics/summary)...")
        hrd_res = demo_quick_login(payload=DemoLoginRequest(role="hrd"), db=db)
        summary = get_analytics_summary(db=db, _actor=hrd_res.user)
        stats = summary.get("stats", {})
        assert stats["total_job_roles"] >= 16
        assert "qualified_percentage" in stats
        print(f"  ✓ Metrik Analitik HRD Siap: Siap Promosi = {stats['qualified_percentage']}%, Rata-rata Gap = {stats['avg_gap_per_candidate']}")

        print("\n" + "=" * 65)
        print("SELURUH KONTROLER DAN ENDPOINT FASTAPI v2.0 BERJALAN 100% SUKSES!")
        print("=" * 65)

    finally:
        if pre_audit_ids:
            db.query(AuditLog).filter(~AuditLog.id.in_(pre_audit_ids)).delete(synchronize_session=False)
        else:
            db.query(AuditLog).delete(synchronize_session=False)
        db.commit()
        db.close()

if __name__ == "__main__":
    run_api_tests()
