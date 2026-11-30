import json
import sys
from pathlib import Path

# Add backend directory to sys.path
backend_dir = Path(__file__).resolve().parent
sys.path.insert(0, str(backend_dir))

from app.database import engine, SessionLocal, Base
from app.models import JobRole, Course, User, SkillTaxonomy, AnalysisRecord
from app.api.auth import hash_password
from app.config import DATA_SEED_DIR

def run_seed():
    print("=" * 60)
    print("TALENTA ARCHITECT - INVENTARISASI & SEED BASIS DATA")
    print("=" * 60)

    # 1. Recreate tables
    print("[1/6] Menginisialisasi skema tabel basis data relasional...")
    Base.metadata.create_all(bind=engine)
    print("  -> Tabel users, job_roles, courses, skill_taxonomies, analysis_records siap.")

    db = SessionLocal()
    try:
        # 2. Seed Taxonomies
        print("[2/6] Memasukkan data kamus kata kunci & sinonim keahlian...")
        tax_path = DATA_SEED_DIR / "seed_taxonomy.json"
        with open(tax_path, "r", encoding="utf-8") as f:
            taxonomies_data = json.load(f)

        db.query(SkillTaxonomy).delete()
        for i, item in enumerate(taxonomies_data, 1):
            tax = SkillTaxonomy(
                id=f"tax_{i:03d}",
                canonical_name=item["canonical_name"],
                aliases=item["aliases"],
                category=item["category"]
            )
            db.add(tax)
        db.commit()
        print(f"  -> {len(taxonomies_data)} entri kamus keahlian berhasil disimpan.")

        # 3. Seed Job Roles
        print("[3/6] Memasukkan data master posisi jabatan...")
        roles_path = DATA_SEED_DIR / "seed_roles.json"
        with open(roles_path, "r", encoding="utf-8") as f:
            roles_data = json.load(f)

        db.query(JobRole).delete()
        for item in roles_data:
            role = JobRole(
                id=item["id"],
                title=item["title"],
                division=item["division"],
                career_level=item["career_level"],
                description=item["description"],
                required_skills=item["required_skills"],
                is_active=True
            )
            db.add(role)
        db.commit()
        print(f"  -> {len(roles_data)} posisi jabatan standar industri berhasil disimpan.")

        # 4. Seed Courses
        print("[4/6] Memasukkan katalog modul pelatihan upskilling...")
        courses_path = DATA_SEED_DIR / "seed_courses.json"
        with open(courses_path, "r", encoding="utf-8") as f:
            courses_data = json.load(f)

        db.query(Course).delete()
        for item in courses_data:
            course = Course(
                id=item["id"],
                title=item["title"],
                platform=item["platform"],
                target_skill=item["target_skill"],
                level=item["level"],
                duration_hours=item["duration_hours"],
                course_url=item["course_url"],
                is_free=item["is_free"],
                rating=item["rating"]
            )
            db.add(course)
        db.commit()
        print(f"  -> {len(courses_data)} modul pelatihan terverifikasi berhasil disimpan.")

        # 5. Seed Demo Users with Hashed Password (default password: talenta123)
        print("[5/6] Membuat akun pengguna demo (Kandidat, HRD, Administrator)...")
        default_pw = hash_password("talenta123")
        demo_users = [
            {
                "id": "usr_karyawan_01",
                "full_name": "Andi Pratama",
                "email": "karyawan@talenta.ai",
                "role": "employee",
                "current_title": "Kandidat / Karyawan"
            },
            {
                "id": "usr_hrd_01",
                "full_name": "Siti Nurhaliza, M.Psi",
                "email": "hrd@talenta.ai",
                "role": "hrd",
                "current_title": "Manajer HRD & Pelatihan"
            },
            {
                "id": "usr_admin_01",
                "full_name": "Admin Sistem Talenta",
                "email": "admin@talenta.ai",
                "role": "admin",
                "current_title": "Administrator Sistem & Data"
            }
        ]
        db.query(User).delete()
        for u in demo_users:
            user = User(
                id=u["id"],
                full_name=u["full_name"],
                email=u["email"],
                hashed_password=default_pw,
                role=u["role"],
                current_title=u["current_title"]
            )
            db.add(user)
        db.commit()
        print(f"  -> {len(demo_users)} akun pengguna demo berhasil dibuat (Password: talenta123).")

        # 6. Seed Sample Analysis Records for Real HRD Analytics & History
        print("[6/6] Membuat data riwayat evaluasi awal untuk dasbor analitik...")
        first_role = db.query(JobRole).first()
        fallback_role_id = first_role.id if first_role else "role_001"
        db.query(AnalysisRecord).delete()
        sample_records = [
            AnalysisRecord(
                id="anl_seed_001",
                user_id="usr_karyawan_01",
                candidate_name="Andi Pratama",
                extracted_skills=["Python", "FastAPI", "PostgreSQL", "Docker", "Git", "REST API"],
                top_role_id=fallback_role_id,
                top_role_title="Backend Developer",
                overall_match_score=84.5,
                lexical_score=83.3,
                semantic_score=86.2,
                missing_skills=["Redis", "Kubernetes"],
                recommended_course_ids=[]
            ),
            AnalysisRecord(
                id="anl_seed_002",
                user_id="usr_karyawan_01",
                candidate_name="Salsabila Putri",
                extracted_skills=["Python", "SQL", "Tableau", "Pandas & NumPy", "Data Visualization", "Statistics"],
                top_role_id=fallback_role_id,
                top_role_title="Data Analyst",
                overall_match_score=86.0,
                lexical_score=85.7,
                semantic_score=86.5,
                missing_skills=["Power BI"],
                recommended_course_ids=[]
            ),
            AnalysisRecord(
                id="anl_seed_003",
                user_id=None,
                candidate_name="Budi Santoso",
                extracted_skills=["Linux", "Git", "Docker", "Bash"],
                top_role_id=fallback_role_id,
                top_role_title="DevOps Engineer",
                overall_match_score=64.0,
                lexical_score=57.1,
                semantic_score=74.3,
                missing_skills=["Kubernetes", "AWS", "CI/CD"],
                recommended_course_ids=[]
            ),
            AnalysisRecord(
                id="anl_seed_004",
                user_id=None,
                candidate_name="Kevin Sanjaya",
                extracted_skills=["UI/UX Design", "Figma", "User Research", "Agile Scrum"],
                top_role_id=fallback_role_id,
                top_role_title="UI/UX Designer",
                overall_match_score=79.5,
                lexical_score=80.0,
                semantic_score=78.8,
                missing_skills=["Design System"],
                recommended_course_ids=[]
            )
        ]
        for rec in sample_records:
            db.add(rec)
        db.commit()
        print(f"  -> {len(sample_records)} riwayat evaluasi awal berhasil disimpan.")

        print("=" * 60)
        print("DATABASE INITIALIZATION & SEEDING COMPLETED SUCCESSFULLY!")
        print("Lokasi file basis data: backend/career_ai.db")
        print("=" * 60)
    except Exception as e:
        db.rollback()
        print(f"[ERROR] Gagal melakukan inisialisasi basis data: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    run_seed()
