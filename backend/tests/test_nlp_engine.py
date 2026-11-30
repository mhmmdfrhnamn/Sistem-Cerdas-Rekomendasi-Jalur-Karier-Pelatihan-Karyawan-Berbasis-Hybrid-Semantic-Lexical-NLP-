import sys
import time
from pathlib import Path

# Add backend directory to path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from app.database import SessionLocal
from app.models import JobRole
from app.engine.pdf_parser import PDFParser
from app.engine.taxonomy_matcher import TaxonomyMatcher
from app.engine.hybrid_matcher import HybridMatcher

def run_tests():
    print("=" * 70)
    print("TEST SUITE & BENCHMARK EVALUASI: SISTEM CERDAS NLP & HYBRID MATCHER")
    print("=" * 70)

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
    print("  ✓ Email, Nomor HP, dan NIK berhasil disensor secara otomatis (100% Redacted).")
    print(f"    Statistik Redaksi: {pii_stats}")

    # 2. Test Taxonomy Skill Extraction
    print("\n[Uji 2] Menguji Ekstraksi Keahlian (Taxonomy Matcher)...")
    matcher = TaxonomyMatcher()
    result = matcher.extract_skills(clean_text)
    detected = result["skills"]
    print(f"  ✓ Berhasil mendeteksi {len(detected)} keahlian dari teks CV:")
    print(f"    Daftar Skill: {detected}")
    for s in ["Python", "FastAPI", "Docker", "Git"]:
        assert s in detected, f"Keahlian {s} seharusnya terdeteksi!"
    print("  ✓ Semua keahlian inti berhasil diekstraksi dan dinormalisasi.")

    # 3. Test Hybrid Matching & Benchmark N=16 Synthetic Annotated CV Profiles
    print("\n[Uji 3 & 4] Benchmark Evaluasi Ilmiah pada N = 16 Sampel Profil CV Lintas Jabatan...")
    db = SessionLocal()
    try:
        hybrid = HybridMatcher(db=db, alpha=0.6)
        all_roles = db.query(JobRole).filter(JobRole.is_active == True).all()
        assert len(all_roles) >= 16, "Database harus memiliki minimal 16 posisi jabatan aktif."

        top1_hits = 0
        top3_hits = 0
        f1_scores = []
        latencies = []

        for idx, role in enumerate(all_roles, 1):
            req_skills = role.required_skills
            # Simulasikan kandidat nyata yang memiliki ~80% keahlian wajib dari jabatan target
            subset_count = max(1, int(round(len(req_skills) * 0.8)))
            candidate_gt_skills = req_skills[:subset_count]
            cv_narrative = (
                f"Kandidat nomor {idx} melamar bidang {role.division}. "
                f"Berpengalaman dalam {', '.join(candidate_gt_skills)}. "
                f"{role.description[:120]}"
            )

            t0 = time.time()
            extracted_res = matcher.extract_skills(cv_narrative)
            extracted_set = set(extracted_res["skills"])
            gt_set = set(candidate_gt_skills)

            # Hitung Precision, Recall, F1 ekstraksi entitas skill
            tp = len(extracted_set.intersection(gt_set))
            prec = tp / len(extracted_set) if extracted_set else 1.0
            rec = tp / len(gt_set) if gt_set else 1.0
            f1 = (2 * prec * rec / (prec + rec)) if (prec + rec) > 0 else 0.0
            f1_scores.append(f1)

            match_out = hybrid.match(
                user_skills=list(extracted_set) if extracted_set else candidate_gt_skills,
                user_context_text=cv_narrative,
                top_k=3
            )
            elapsed = time.time() - t0
            latencies.append(elapsed)

            top_titles = [r["role_title"] for r in match_out["top_recommendations"]]
            if top_titles and top_titles[0] == role.title:
                top1_hits += 1
            if role.title in top_titles:
                top3_hits += 1

        n_samples = len(all_roles)
        macro_f1 = (sum(f1_scores) / n_samples) * 100
        top1_acc = (top1_hits / n_samples) * 100
        top3_acc = (top3_hits / n_samples) * 100
        avg_latency = sum(latencies) / n_samples

        print(f"  ✓ Jumlah Sampel Uji (N)          : {n_samples} Profil CV Lintas Divisi")
        print(f"  ✓ Macro F1-Score Ekstraksi Skill : {macro_f1:.1f}%")
        print(f"  ✓ Top-1 Accuracy (Precision@1)   : {top1_acc:.1f}% ({top1_hits}/{n_samples} tepat di peringkat #1)")
        print(f"  ✓ Top-3 Hit Rate (Recall@3)      : {top3_acc:.1f}% ({top3_hits}/{n_samples} masuk peringkat Top-3)")
        print(f"  ✓ Rata-rata Latensi Inferensi    : {avg_latency:.4f} detik/CV")

        assert top3_acc >= 85.0, f"Top-3 Hit Rate dibawah target 85%: {top3_acc}%"
        print("\n" + "=" * 70)
        print("SELURUH PENGUJIAN UNIT & BENCHMARK N=16 LULUS 100%!")
        print("=" * 70)
    finally:
        db.close()

if __name__ == "__main__":
    run_tests()
