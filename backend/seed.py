import json
import logging
import sys
from pathlib import Path

# Add backend directory to sys.path
backend_dir = Path(__file__).resolve().parent
sys.path.insert(0, str(backend_dir))

from app.logging_config import configure_logging
from app.database import engine, SessionLocal, Base
from app.models import JobRole, Course, User, SkillTaxonomy, AnalysisRecord
from app.api.auth import hash_password
from app.config import DATA_SEED_DIR

configure_logging()
logger = logging.getLogger("talenta.seed")

def run_seed():
    logger.info("Memulai inventarisasi & seed basis data TALENTA Architect")

    # 1. Recreate tables
    logger.info("[1/6] Menginisialisasi skema tabel basis data relasional...")
    Base.metadata.create_all(bind=engine)
    logger.info("Tabel users, job_roles, courses, skill_taxonomies, analysis_records, audit_logs siap.")

    db = SessionLocal()
    try:
        # 2. Seed Taxonomies
        logger.info("[2/6] Memasukkan data kamus kata kunci & sinonim keahlian...")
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
        logger.info("%d entri kamus keahlian berhasil disimpan.", len(taxonomies_data))

        # 3. Seed Job Roles (idempotent upsert agar aman terhadap FK analysis_records)
        logger.info("[3/6] Memasukkan data master posisi jabatan...")
        roles_path = DATA_SEED_DIR / "seed_roles.json"
        with open(roles_path, "r", encoding="utf-8") as f:
            roles_data = json.load(f)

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
            db.merge(role)
        db.commit()
        logger.info("%d posisi jabatan standar industri berhasil disimpan.", len(roles_data))

        # 4. Seed Courses (idempotent upsert)
        logger.info("[4/6] Memasukkan katalog modul pelatihan upskilling...")
        courses_path = DATA_SEED_DIR / "seed_courses.json"
        with open(courses_path, "r", encoding="utf-8") as f:
            courses_data = json.load(f)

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
            db.merge(course)
        db.commit()
        logger.info("%d modul pelatihan terverifikasi berhasil disimpan.", len(courses_data))

        # 5. Seed Demo Users with Hashed Password (default password: talenta123)
        logger.info("[5/6] Membuat akun pengguna demo (Kandidat, HRD, Administrator)...")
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
        logger.info("%d akun pengguna demo berhasil dibuat (Password: talenta123).", len(demo_users))

        # 6. Seed Sample Analysis Records for Real HRD Analytics & History
        logger.info("[6/6] Membuat data riwayat evaluasi awal untuk dasbor analitik...")
        all_roles = db.query(JobRole).all()
        role_by_title = {r.title: r.id for r in all_roles}
        fallback_role_id = all_roles[0].id if all_roles else "role_001"
        db.query(AnalysisRecord).delete()
        sample_records = [
            AnalysisRecord(
                id="anl_seed_001",
                user_id="usr_karyawan_01",
                candidate_name="Andi Pratama",
                extracted_skills=["Python", "FastAPI", "PostgreSQL", "Docker", "Git", "REST API"],
                top_role_id=role_by_title.get("Backend Developer", fallback_role_id),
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
                top_role_id=role_by_title.get("Data Analyst", fallback_role_id),
                top_role_title="Data Analyst",
                overall_match_score=86.0,
                lexical_score=85.7,
                semantic_score=86.5,
                missing_skills=["Power BI"],
                recommended_course_ids=[]
            ),
            AnalysisRecord(
                id="anl_seed_003",
                user_id="usr_karyawan_01",
                candidate_name="Budi Santoso",
                extracted_skills=["Linux", "Git", "Docker", "Bash"],
                top_role_id=role_by_title.get("DevOps Engineer", fallback_role_id),
                top_role_title="DevOps Engineer",
                overall_match_score=64.0,
                lexical_score=57.1,
                semantic_score=74.3,
                missing_skills=["Kubernetes", "AWS", "CI/CD"],
                recommended_course_ids=[]
            ),
            AnalysisRecord(
                id="anl_seed_004",
                user_id="usr_karyawan_01",
                candidate_name="Kevin Sanjaya",
                extracted_skills=["UI/UX Design", "Figma", "User Research", "Agile Scrum"],
                top_role_id=role_by_title.get("UI/UX Designer", fallback_role_id),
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
        logger.info("%d riwayat evaluasi awal berhasil disimpan.", len(sample_records))
        logger.info("Inisialisasi & seeding basis data selesai (backend/career_ai.db).")
    except Exception as e:
        db.rollback()
        logger.exception("Gagal melakukan inisialisasi basis data: %s", e)
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    run_seed()
