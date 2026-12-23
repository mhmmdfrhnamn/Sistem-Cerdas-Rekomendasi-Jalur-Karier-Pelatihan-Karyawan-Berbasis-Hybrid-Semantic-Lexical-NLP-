"""
Pytest Automated Test Suite — TALENTA Architect v2.0 (Sprint 1–3 Hardening)
Berjalan cepat tanpa binding port via FastAPI TestClient.
"""
import sys
import uuid
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.main import app  # noqa: E402
from app.database import SessionLocal  # noqa: E402
from app.models import AuditLog  # noqa: E402
from app.engine.embedding_engine import EmbeddingEngine  # noqa: E402
from app.engine.taxonomy_matcher import TaxonomyMatcher  # noqa: E402


@pytest.fixture(scope="module", autouse=True)
def cleanup_test_audit_logs():
    """Menjaga kebersihan tabel audit_logs dari entri sementara selama pytest."""
    db = SessionLocal()
    pre_ids = {row[0] for row in db.query(AuditLog.id).all()}
    db.close()
    yield
    db = SessionLocal()
    try:
        if pre_ids:
            db.query(AuditLog).filter(~AuditLog.id.in_(pre_ids)).delete(synchronize_session=False)
        else:
            db.query(AuditLog).delete(synchronize_session=False)
        db.commit()
    finally:
        db.close()


@pytest.fixture(scope="module")
def client() -> TestClient:
    return TestClient(app)


def _demo_headers(client: TestClient, role: str) -> dict:
    resp = client.post("/api/auth/demo", json={"role": role})
    assert resp.status_code == 200, f"Gagal demo login {role}: {resp.text}"
    return {"Authorization": f"Bearer {resp.json()['access_token']}"}


def test_rbac_analytics_summary_and_public_counts(client: TestClient):
    """S1-01: /api/analytics/summary hanya untuk HRD/Admin; /public-counts aman untuk publik."""
    assert client.get("/api/analytics/summary").status_code == 401
    assert client.get("/api/analytics/summary", headers=_demo_headers(client, "employee")).status_code == 403
    assert client.get("/api/analytics/summary", headers=_demo_headers(client, "hrd")).status_code == 200
    adm_resp = client.get("/api/analytics/summary", headers=_demo_headers(client, "admin"))
    assert adm_resp.status_code == 200
    assert "nlp_engine" in adm_resp.json()["stats"]

    pub_resp = client.get("/api/analytics/public-counts")
    assert pub_resp.status_code == 200
    pub_body = pub_resp.json()
    assert "recent_evaluations" not in pub_body
    assert pub_body["stats"]["total_job_roles"] >= 16


def test_security_headers_and_request_id(client: TestClient):
    """S1-03b & S3-03: Header OWASP & X-Request-ID selalu hadir pada respons HTTP."""
    resp = client.get("/api/health", headers={"X-Request-ID": "pytest-req-001"})
    assert resp.status_code == 200
    assert resp.headers.get("X-Request-ID") == "pytest-req-001"
    assert resp.headers.get("X-Content-Type-Options") == "nosniff"
    assert resp.headers.get("X-Frame-Options") == "DENY"


def test_password_policy_and_email_validation(client: TestClient):
    """S1-03: Registrasi menolak email tak valid dan sandi lemah (<8 atau tanpa angka)."""
    bad_email = client.post(
        "/api/auth/register",
        json={"full_name": "Budi", "email": "not-an-email", "password": "Password1"},
    )
    weak_pw = client.post(
        "/api/auth/register",
        json={"full_name": "Budi", "email": "budi_weak@talenta.ai", "password": "short"},
    )
    no_digit = client.post(
        "/api/auth/register",
        json={"full_name": "Budi", "email": "budi_nodigit@talenta.ai", "password": "OnlyLetters"},
    )
    assert bad_email.status_code == 422
    assert weak_pw.status_code == 422
    assert no_digit.status_code == 422


def test_anti_xss_course_url_validation(client: TestClient):
    """S1-03b: Kursus menolak URL javascript:/data: dan durasi negatif."""
    admin_hdr = _demo_headers(client, "admin")
    js_url = client.post(
        "/api/courses",
        headers=admin_hdr,
        json={
            "title": "XSS Probe",
            "platform": "Test",
            "target_skill": "Python",
            "level": "Beginner",
            "duration_hours": 10,
            "course_url": "javascript:alert(1)",
        },
    )
    neg_dur = client.post(
        "/api/courses",
        headers=admin_hdr,
        json={
            "title": "Neg Dur Probe",
            "platform": "Test",
            "target_skill": "Python",
            "level": "Beginner",
            "duration_hours": -5,
            "course_url": "https://example.com",
        },
    )
    assert js_url.status_code == 422
    assert neg_dur.status_code == 422


def test_role_soft_delete_and_hard_delete_fk_integrity(client: TestClient):
    """S1-04: Hapus role berelasi melakukan soft-delete; tanpa relasi melakukan hard-delete."""
    admin_hdr = _demo_headers(client, "admin")
    emp_hdr = _demo_headers(client, "employee")
    role_id = f"role_pt_{uuid.uuid4().hex[:6]}"
    rec_id = None

    try:
        r_create = client.post(
            "/api/roles",
            headers=admin_hdr,
            json={
                "id": role_id,
                "title": "Pytest Quantum Architect",
                "division": "Research",
                "career_level": "Senior",
                "description": "Merancang algoritma QubitPytestX untuk komputasi kuantum.",
                "required_skills": ["QubitPytestX", "CryoPytestY"],
                "is_active": True,
            },
        )
        assert r_create.status_code == 201

        r_anl = client.post(
            "/api/analyze/skills",
            headers=emp_hdr,
            json={
                "candidate_name": "Pytest Candidate",
                "skills": ["QubitPytestX", "CryoPytestY"],
                "alpha_weight": 0.85,
                "save_history": True,
            },
        )
        assert r_anl.status_code == 200
        body = r_anl.json()
        rec_id = body["record_id"]
        assert body["top_recommendations"][0]["role_id"] == role_id

        r_soft = client.delete(f"/api/roles/{role_id}", headers=admin_hdr)
        assert r_soft.status_code == 200
        assert r_soft.json()["deletion_mode"] == "soft"

        assert client.delete(f"/api/analyze/history/{rec_id}", headers=admin_hdr).status_code == 200
        rec_id = None

        r_hard = client.delete(f"/api/roles/{role_id}", headers=admin_hdr)
        assert r_hard.status_code == 200
        assert r_hard.json()["deletion_mode"] == "hard"
    finally:
        if rec_id:
            client.delete(f"/api/analyze/history/{rec_id}", headers=admin_hdr)
        client.delete(f"/api/roles/{role_id}", headers=admin_hdr)


def test_case_insensitive_and_synonym_skill_matching(client: TestClient):
    """S1-05: Input lowercase & sinonim (py, fast api, postgres) dinormalisasi & cocok 100% case-insensitive."""
    matcher = TaxonomyMatcher()
    norm = matcher.normalize_skills(["py", "fast api", "postgres", "DOCKER", "git"])
    assert {"Python", "FastAPI", "PostgreSQL", "Docker", "Git"}.issubset(set(norm))

    resp = client.post(
        "/api/analyze/skills",
        json={
            "candidate_name": "Case Test",
            "skills": ["py", "fast api", "postgres", "docker", "git", "rest api"],
            "alpha_weight": 0.6,
            "save_history": False,
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["top_recommendations"][0]["role_title"] == "Backend Developer"
    assert data["top_recommendations"][0]["lexical_match_percentage"] >= 70.0


def test_tfidf_bilingual_stopwords_and_no_vocab_lock():
    """S1-06: EmbeddingEngine tidak mengunci vocabulary global dan menyaring stopwords ID+EN."""
    engine = EmbeddingEngine()
    _ = engine.compute_similarities("Python FastAPI", ["Python FastAPI Backend"])
    sims = engine.compute_similarities(
        "Solidity Web3 SmartContract",
        ["Solidity Web3 SmartContract", "Figma UI Prototyping"],
    )
    assert sims[0] >= 0.8 and sims[0] > sims[1]
    stop_only = engine.compute_similarities(
        "posisi divisi yang dan untuk dengan pengalaman kandidat",
        ["posisi divisi yang dan untuk dengan deskripsi keahlian wajib"],
    )
    assert stop_only[0] == 0.0


def test_anonymous_analyze_does_not_spam_database(client: TestClient):
    """S1-08: Permintaan analisis tanpa login mengembalikan hasil tanpa membuat baris record_id di DB."""
    resp = client.post(
        "/api/analyze/skills",
        json={
            "candidate_name": "Anonim Probe",
            "skills": ["Python", "SQL"],
            "alpha_weight": 0.6,
            "save_history": True,
        },
    )
    assert resp.status_code == 200
    assert resp.json()["record_id"] is None


def test_admin_user_lifecycle_password_rotation_and_revocation(client: TestClient):
    """S2-01 & S2-02b: Admin membuat user, ganti sandi mencabut token lama, dan hapus user FK-safe."""
    admin_hdr = _demo_headers(client, "admin")
    email = f"pt_user_{uuid.uuid4().hex[:8]}@talenta.ai"
    uid = None
    try:
        r_c = client.post(
            "/api/auth/users",
            headers=admin_hdr,
            json={
                "full_name": "Pytest User",
                "email": email,
                "password": "InitPassword1",
                "role": "hrd",
            },
        )
        assert r_c.status_code == 201
        uid = r_c.json()["id"]

        r_login = client.post("/api/auth/login", json={"email": email, "password": "InitPassword1"})
        assert r_login.status_code == 200
        old_hdr = {"Authorization": f"Bearer {r_login.json()['access_token']}"}

        r_pw = client.put(
            "/api/auth/change-password",
            headers=old_hdr,
            json={"current_password": "InitPassword1", "new_password": "RotatedPass2"},
        )
        assert r_pw.status_code == 200
        new_hdr = {"Authorization": f"Bearer {r_pw.json()['access_token']}"}

        assert client.get("/api/auth/me", headers=old_hdr).status_code == 401
        assert client.get("/api/auth/me", headers=new_hdr).status_code == 200

        r_patch = client.patch(f"/api/auth/users/{uid}/role", headers=admin_hdr, json={"role": "employee"})
        assert r_patch.status_code == 200
        assert r_patch.json()["role"] == "employee"
    finally:
        if uid:
            assert client.delete(f"/api/auth/users/{uid}", headers=admin_hdr).status_code == 200


def test_healthcheck_db_ping_and_cache_invalidation(client: TestClient):
    """S3-01, S3-02b & S3-03: /api/health memverifikasi DB ping, status NLP, dan invalidasi cache."""
    admin_hdr = _demo_headers(client, "admin")
    hc = client.get("/api/health")
    assert hc.status_code == 200
    body = hc.json()
    assert body["status"] == "ok"
    assert body["database"]["status"] == "ok"
    assert body["nlp_engine"]["mode"] in ("neural", "tfidf_fallback")
    assert "role_vector_cache" in body and "taxonomy_cache" in body

    tax_name = f"PytestCacheSkill_{uuid.uuid4().hex[:5]}"
    tid = None
    try:
        r_tc = client.post(
            "/api/taxonomies",
            headers=admin_hdr,
            json={"canonical_name": tax_name, "category": "QA", "aliases": [tax_name.lower()]},
        )
        assert r_tc.status_code == 201
        tid = r_tc.json()["id"]
        hc2 = client.get("/api/health").json()
        assert hc2["taxonomy_cache"]["last_invalidation_reason"] == f"create_taxonomy:{tid}"
    finally:
        if tid:
            client.delete(f"/api/taxonomies/{tid}", headers=admin_hdr)


def test_server_side_pagination_headers_and_bounds(client: TestClient):
    """S3-02: Pagination skip/limit menghasilkan halaman disjoint, X-Total-Count, & menolak bounds ilegal."""
    p1 = client.get("/api/roles", params={"skip": 0, "limit": 4})
    p2 = client.get("/api/roles", params={"skip": 4, "limit": 4})
    assert p1.status_code == 200 and p2.status_code == 200
    assert len(p1.json()) == 4 and len(p2.json()) == 4
    assert not ({r["id"] for r in p1.json()} & {r["id"] for r in p2.json()})
    assert int(p1.headers["X-Total-Count"]) >= 16
    assert client.get("/api/roles", params={"skip": -1}).status_code == 422
    assert client.get("/api/roles", params={"limit": 500}).status_code == 422


def test_audit_trail_records_crud_and_admin_rbac(client: TestClient):
    """S3-03: /api/audit-logs hanya untuk Admin dan mencatat mutasi CRUD master data."""
    assert client.get("/api/audit-logs").status_code == 401
    assert client.get("/api/audit-logs", headers=_demo_headers(client, "employee")).status_code == 403
    assert client.get("/api/audit-logs", headers=_demo_headers(client, "hrd")).status_code == 403

    admin_hdr = _demo_headers(client, "admin")
    crs_id = f"crs_pt_{uuid.uuid4().hex[:6]}"
    try:
        r_c = client.post(
            "/api/courses",
            headers=admin_hdr,
            json={
                "id": crs_id,
                "title": "Pytest Audit Course",
                "platform": "Dicoding",
                "target_skill": "Python",
                "level": "Beginner",
                "duration_hours": 6,
                "course_url": "https://www.dicoding.com",
            },
        )
        assert r_c.status_code == 201
    finally:
        client.delete(f"/api/courses/{crs_id}", headers=admin_hdr)

    r_aud = client.get("/api/audit-logs", headers=admin_hdr, params={"entity_type": "course", "limit": 20})
    assert r_aud.status_code == 200
    assert "X-Total-Count" in r_aud.headers
    actions = {row["action"] for row in r_aud.json() if row["entity_id"] == crs_id}
    assert {"CREATE", "DELETE"}.issubset(actions)



def test_server_side_search_q_and_filtered_total_count(client: TestClient):
    """Memverifikasi pencarian server-side (?q=) pada roles, courses, taxonomies, dan users beserta X-Total-Count."""
    r_roles = client.get("/api/roles?q=Backend&skip=0&limit=5")
    assert r_roles.status_code == 200
    roles_data = r_roles.json()
    assert int(r_roles.headers["X-Total-Count"]) >= len(roles_data) >= 1
    assert any("backend" in r["title"].lower() for r in roles_data)

    r_courses = client.get("/api/courses?q=Python&skip=0&limit=5")
    assert r_courses.status_code == 200
    courses_data = r_courses.json()
    assert int(r_courses.headers["X-Total-Count"]) >= len(courses_data) >= 1

    r_tax = client.get("/api/taxonomies?q=python&skip=0&limit=5")
    assert r_tax.status_code == 200
    tax_data = r_tax.json()
    assert int(r_tax.headers["X-Total-Count"]) >= len(tax_data) >= 1

    admin_headers = _demo_headers(client, "admin")
    r_users = client.get("/api/auth/users?q=hrd@talenta.ai&skip=0&limit=5", headers=admin_headers)
    assert r_users.status_code == 200
    users_data = r_users.json()
    assert int(r_users.headers["X-Total-Count"]) == len(users_data) == 1
    assert users_data[0]["email"] == "hrd@talenta.ai"


def test_docx_resume_upload_extended_pii_and_experience(client: TestClient):
    """Memverifikasi dukungan unggah CV Word (.docx), sensor PII lanjutan, dan deteksi pengalaman kerja."""
    import io
    import zipfile

    doc_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
        "<w:body>"
        "<w:p><w:r><w:t>Budi Santoso - Backend Developer dengan 4 tahun pengalaman membangun REST API.</w:t></w:r></w:p>"
        "<w:p><w:r><w:t>Email: budi@example.com | HP: 081234567890 | NIK: 3201234567890001</w:t></w:r></w:p>"
        "<w:p><w:r><w:t>Tanggal Lahir: Jakarta, 12 Mei 1998 | https://linkedin.com/in/budi-santoso</w:t></w:r></w:p>"
        "<w:p><w:r><w:t>Keahlian: Python, FastAPI, PostgreSQL, Docker, Git, SQL.</w:t></w:r></w:p>"
        "</w:body></w:document>"
    )
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("word/document.xml", doc_xml)
    buf.seek(0)

    r = client.post(
        "/api/analyze/resume",
        files={"file": ("cv_budi.docx", buf.read(), "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
        data={"candidate_name": "Budi Santoso", "alpha_weight": "0.6"},
    )
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["is_scanned_pdf"] is False
    assert body["total_skills_detected"] >= 3
    pii = body["pii_redacted_stats"]
    assert pii["emails_redacted"] >= 1
    assert pii["phones_redacted"] >= 1
    assert pii["nik_redacted"] >= 1
    assert pii["social_links_redacted"] >= 1
    assert pii["dob_redacted"] >= 1
    exp = body["experience_summary"]
    assert exp["estimated_years"] == 4
    assert exp["inferred_level"] == "Mid-Level"


def test_user_course_progress_lifecycle(client: TestClient):
    """Memverifikasi penyimpanan & pembaruan progres belajar kursus per pengguna (Fase 3)."""
    emp_headers = _demo_headers(client, "employee")
    r_courses = client.get("/api/courses?limit=1")
    assert r_courses.status_code == 200
    course_id = r_courses.json()[0]["id"]

    # Update ke in_progress
    r_put1 = client.put(
        f"/api/courses/{course_id}/progress",
        json={"status": "in_progress"},
        headers=emp_headers,
    )
    assert r_put1.status_code == 200, r_put1.text
    assert r_put1.json()["status"] == "in_progress"

    # Update ke completed + valid certificate_url
    r_put2 = client.put(
        f"/api/courses/{course_id}/progress",
        json={"status": "completed", "certificate_url": "https://example.com/cert/123"},
        headers=emp_headers,
    )
    assert r_put2.status_code == 200, r_put2.text
    assert r_put2.json()["status"] == "completed"

    # Cek ringkasan GET /api/courses/progress/me
    r_me = client.get("/api/courses/progress/me", headers=emp_headers)
    assert r_me.status_code == 200
    data = r_me.json()
    assert data["summary"]["completed"] >= 1
    assert any(i["course_id"] == course_id and i["status"] == "completed" for i in data["items"])

    # Tolak URL berbahaya (javascript:)
    r_bad = client.put(
        f"/api/courses/{course_id}/progress",
        json={"status": "completed", "certificate_url": "javascript:alert(1)"},
        headers=emp_headers,
    )
    assert r_bad.status_code == 422


def test_httponly_cookie_logout_and_password_reset_flow(client: TestClient):
    """Memverifikasi HttpOnly cookie session, logout, serta alur forgot/reset password satu kali pakai (Fase 4)."""
    email = f"reset_user_{uuid.uuid4().hex[:6]}@talenta.ai"
    r_reg = client.post(
        "/api/auth/register",
        json={
            "full_name": "Reset Tester",
            "email": email,
            "password": "Password123",
            "current_title": "Analyst",
        },
    )
    assert r_reg.status_code == 201, r_reg.text
    assert "talenta_session" in r_reg.cookies

    # Akses /api/auth/me hanya mengandalkan HttpOnly cookie (tanpa Authorization header)
    r_me_cookie = client.get("/api/auth/me")
    assert r_me_cookie.status_code == 200
    assert r_me_cookie.json()["email"] == email

    # Logout menghapus cookie
    r_out = client.post("/api/auth/logout")
    assert r_out.status_code == 200

    # Forgot password -> dapat dev_reset_token di mode non-production
    r_fp = client.post("/api/auth/forgot-password", json={"email": email})
    assert r_fp.status_code == 200
    reset_token = r_fp.json().get("dev_reset_token")
    assert reset_token

    # Reset token tidak boleh dipakai sebagai Bearer session biasa
    r_abuse = client.get("/api/auth/me", headers={"Authorization": f"Bearer {reset_token}"})
    assert r_abuse.status_code == 401

    # Reset password dengan sandi baru
    r_rst = client.post(
        "/api/auth/reset-password",
        json={"token": reset_token, "new_password": "NewPassword456"},
    )
    assert r_rst.status_code == 200, r_rst.text

    # Token reset yang sama tidak bisa dipakai ulang (single-use via pwd_fp)
    r_replay = client.post(
        "/api/auth/reset-password",
        json={"token": reset_token, "new_password": "AnotherPassword789"},
    )
    assert r_replay.status_code == 400

    # Login dengan sandi baru berhasil
    r_login = client.post("/api/auth/login", json={"email": email, "password": "NewPassword456"})
    assert r_login.status_code == 200


def test_analytics_summary_aggregates_all_records_beyond_100(client: TestClient):
    """Memverifikasi agregasi analitik HRD menghitung seluruh dataset tanpa terpotong limit 100 (Fase 5)."""
    from app.database import SessionLocal
    from app.models import AnalysisRecord, JobRole

    db = SessionLocal()
    inserted_ids = []
    try:
        first_role = db.query(JobRole).filter(JobRole.is_active == True).first()
        assert first_role is not None
        for i in range(105):
            rec_id = f"anl_p5_{uuid.uuid4().hex[:8]}"
            inserted_ids.append(rec_id)
            db.add(
                AnalysisRecord(
                    id=rec_id,
                    user_id=None,
                    candidate_name=f"Scale Candidate {i}",
                    extracted_skills=["Python"],
                    top_role_id=first_role.id,
                    top_role_title=first_role.title,
                    overall_match_score=80.0,
                    lexical_score=80.0,
                    semantic_score=80.0,
                    missing_skills=["Docker"],
                    recommended_course_ids=[],
                )
            )
        db.commit()

        hrd_headers = _demo_headers(client, "hrd")
        r = client.get("/api/analytics/summary", headers=hrd_headers)
        assert r.status_code == 200
        body = r.json()
        assert body["stats"]["total_evaluations_run"] >= 105
        assert len(body["recent_evaluations"]) == 10
        docker_entry = next((x for x in body["top_missing_skills"] if x["skill"] == "Docker"), None)
        assert docker_entry is not None and docker_entry["count"] >= 105
    finally:
        if inserted_ids:
            db.query(AnalysisRecord).filter(AnalysisRecord.id.in_(inserted_ids)).delete(synchronize_session=False)
            db.commit()
        db.close()
