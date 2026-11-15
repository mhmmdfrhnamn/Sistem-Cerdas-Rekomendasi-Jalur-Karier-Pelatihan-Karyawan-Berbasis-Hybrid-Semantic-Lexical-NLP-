import json
import sys
from pathlib import Path

# Add backend directory to sys.path
backend_dir = Path(__file__).resolve().parent
sys.path.insert(0, str(backend_dir))

from app.database import engine, SessionLocal, Base
from app.models import JobRole, Course, User, SkillTaxonomy, AnalysisRecord
from app.config import DATA_SEED_DIR

def run_seed():
    print("=" * 60)
    print("TALENTA ARCHITECT - INVENTARISASI & SEED BASIS DATA")
    print("=" * 60)

    # 1. Recreate tables
    print("[1/5] Menginisialisasi skema tabel basis data relasional...")
    Base.metadata.create_all(bind=engine)
    print("  -> Tabel users, job_roles, courses, skill_taxonomies, analysis_records siap.")

    db = SessionLocal()
    try:
        # 2. Seed Taxonomies
        print("[2/5] Memasukkan data kamus taksonomi keahlian...")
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
        print(f"  -> {len(taxonomies_data)} entri taksonomi keahlian berhasil disimpan.")

        # 3. Seed Job Roles
        print("[3/5] Memasukkan data master posisi jabatan...")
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
        print("[4/5] Memasukkan katalog modul pelatihan upskilling...")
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

        # 5. Seed Demo Users
        print("[5/5] Membuat akun pengguna demo (Karyawan, HRD, Administrator)...")
        demo_users = [
            {
                "id": "usr_karyawan_01",
                "full_name": "Rizky Pratama",
                "email": "karyawan@talenta.ai",
                "role": "employee",
                "current_title": "Junior Python Developer"
            },
            {
                "id": "usr_hrd_01",
                "full_name": "Siti Nurhaliza, M.Psi",
                "email": "hrd@talenta.ai",
                "role": "hrd",
                "current_title": "People & Talent Development Lead"
            },
            {
                "id": "usr_admin_01",
                "full_name": "System Administrator",
                "email": "admin@talenta.ai",
                "role": "admin",
                "current_title": "AI & System Architect"
            }
        ]
        db.query(User).delete()
        for u in demo_users:
            user = User(
                id=u["id"],
                full_name=u["full_name"],
                email=u["email"],
                role=u["role"],
                current_title=u["current_title"]
            )
            db.add(user)
        db.commit()
        print(f"  -> {len(demo_users)} akun pengguna demo berhasil dibuat.")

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
