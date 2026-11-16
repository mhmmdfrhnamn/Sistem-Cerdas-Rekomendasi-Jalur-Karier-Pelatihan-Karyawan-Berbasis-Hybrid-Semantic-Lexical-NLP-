# TALENTA ARCHITECT (v2.0)
## Sistem Cerdas Rekomendasi Jalur Karir & Pelatihan Karyawan Berbasis Hybrid Semantic-Lexical NLP

> **Mata Kuliah**: Sistem Cerdas (Semester 7)  
> **Kategori Proyek**: Tugas Besar / Ujian Tengah Semester (UTS) / Portofolio AI Engineering  
> **Pengembang**: Individual (Solo Full-Stack & AI Developer)  
> **Teknologi**: FastAPI (Python 3.11+) + React (Vite, TypeScript, Tailwind CSS) + SQLite + Sentence-Transformers / Scikit-Learn  

---

## 1. Ikhtisar Sistem
**Talenta Architect** adalah sistem informasi pendukung keputusan (*Decision Support System*) berbasis kecerdasan buatan dan pemrosesan bahasa alami (NLP) yang dirancang untuk memetakan profil keahlian kandidat atau karyawan secara otomatis dari berkas resume PDF, mendeteksi celah keahlian (*skill-gap*), serta merekomendasikan 3 posisi jabatan paling relevan beserta katalog pelatihan *upskilling* penutup celah tersebut.

Sistem dirancang dengan **prinsip non-AI-sentris** (tanpa template generik/AI-slop) mengadopsi estetika *Bespoke Enterprise Information System* dengan **navigasi sidebar vertikal tetap di sisi kiri**, densitas data tinggi, dan fitur instan *Role Switcher* (Karyawan / HRD / Admin) untuk kemudahan presentasi akademik.

---

## 2. Formulasi Matematis & Metodologi Sistem Cerdas

Untuk mencegah kelemahan pencocokan murni semantik (*semantic drift*) pada istilah teknis (misal membedakan `Java` vs `JavaScript`), sistem menerapkan **Hybrid Semantic-Lexical Matching**:

1. **Ekstraksi & Redaksi PII**: Teks PDF diekstraksi menggunakan `pdfplumber` / `pypdf`, lalu disaring secara otomatis dengan Regex untuk menyensor informasi sensitif (`[REDACTED_EMAIL]`, `[REDACTED_PHONE]`, `[REDACTED_NIK]`).
2. **Normalisasi Taksonomi Keahlian**: Pencocokan terhadap 51 entri taksonomi kanonikal dengan aturan ekspresi reguler berbatas kata (`\b`) dan penanganan simbol khusus (`c++`, `c#`, `.net`).
3. **Skor Leksikal ($S_{lexical}$)**: Mengukur kepastian penguasaan keahlian wajib jabatan ($S_{job}$) yang dimiliki kandidat ($S_{user}$):
   $$S_{lexical} = \frac{|S_{user} \cap S_{job}|}{|S_{job}|}$$
4. **Skor Semantik ($S_{semantic}$)**: Mengukur keselarasan konteks pengalaman dan deskripsi peran menggunakan representasi vektor *Cosine Similarity*:
   $$S_{semantic} = \frac{V_{user} \cdot V_{job}}{\|V_{user}\| \|V_{job}\|}$$
5. **Skor Akhir Hibrida ($S_{final}$)**:
   $$S_{final} = (\alpha \times S_{lexical}) + ((1 - \alpha) \times S_{semantic}) \quad (\text{default } \alpha = 0.6)$$
6. **Deteksi Celah Keahlian (*Skill-Gap*)**:
   $$MissingSkills = S_{job} \setminus S_{user}$$
   Daftar *MissingSkills* ini langsung dipetakan ke modul pelatihan terbuka dari platform resmi (*Dicoding, Coursera, freeCodeCamp, Kaggle Learn, Fast.ai, Hugging Face*).

---

## 3. Struktur Monorepo Proyek

```
Sistem_Cerdas_Rekomendasi_karir_berbasisNLP/
├── BLUEPRINT_SISTEM_CERDAS_V2.md # Cetak biru arsitektur komprehensif
├── README.md                     # Panduan operasional & dokumentasi proyek
├── backend/
│   ├── app/
│   │   ├── config.py             # Konfigurasi aplikasi & database path
│   │   ├── database.py           # Engine & Session SQLAlchemy 2.0
│   │   ├── models/               # ORM Tabel (roles, courses, taxonomy, user, analysis)
│   │   ├── schemas/              # Pydantic Schemas validasi request/response
│   │   ├── api/                  # REST API Controllers (analyze, roles, courses, analytics)
│   │   ├── engine/               # Mesin Utama NLP & AI
│   │   │   ├── pdf_parser.py     # Ekstraksi PDF & PII Redactor
│   │   │   ├── taxonomy_matcher.py # Kamus keahlian & tokenisasi regex
│   │   │   ├── embedding_engine.py # Sentence-Transformers & TF-IDF Vectorizer
│   │   │   └── hybrid_matcher.py # Perhitungan matematis hybrid & gap analysis
│   │   └── data_seed/            # Seed 16 Jabatan, 36 Kursus, 51 Taksonomi
│   ├── tests/
│   │   ├── test_nlp_engine.py    # Test suite pipeline NLP (100% Passed)
│   │   └── test_api_endpoints.py # Test suite FastAPI controllers (100% Passed)
│   ├── seed.py                   # CLI inisialisasi basis data SQLite
│   └── requirements.txt
│
└── frontend/
    ├── src/
    │   ├── components/layout/    # Sidebar.tsx (Navigasi Vertikal Sisi Kiri), Header.tsx
    │   ├── services/api.ts       # Client API Axios terintegrasi ke backend
    │   ├── types/index.ts        # Model TypeScript
    │   ├── App.tsx               # Antarmuka utama & Live Skill Inspector (UC-03)
    │   └── index.css             # Tema Tailwind & Editorial Fonts
    ├── package.json
    └── vite.config.ts
```

---

## 4. Panduan Menjalankan Sistem

### A. Menjalankan Backend (FastAPI)
1. Buka terminal pada folder `backend`:
   ```bash
   cd backend
   ```
2. Jalankan seeding basis data (jika database belum dibuat):
   ```bash
   python seed.py
   ```
3. Jalankan server FastAPI:
   ```bash
   uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
   ```
4. Buka dokumentasi interaktif Swagger UI di browser:
   `http://127.0.0.1:8000/docs`

### B. Menjalankan Frontend (React + Vite)
1. Buka terminal pada folder `frontend`:
   ```bash
   cd frontend
   ```
2. Jalankan server pengembangan Vite:
   ```bash
   npm run dev
   ```
3. Buka antarmuka aplikasi di peramban:
   `http://localhost:5173`

---

## 5. Ringkasan Hasil Pengujian Unit & Performa

| Modul Pengujian | Komponen yang Diuji | Hasil Uji | Keterangan |
| :--- | :--- | :--- | :--- |
| **Test 1** | PII Redactor (Email, HP, NIK) | **100% Passed** | Seluruh data sensitif tersensor otomatis (`[REDACTED_*]`) |
| **Test 2** | Taxonomy Skill Matcher | **100% Passed** | 9 keahlian terekstraksi presisi dengan normalisasi alias |
| **Test 3** | Hybrid Semantic Matcher | **100% Passed** | Rekomendasi teratas adalah *Backend Developer* (Skor 52.4%) |
| **Test 4** | Skill-Gap Course Mapping | **100% Passed** | 7 Modul kursus penutup gap berhasil terpetakan otomatis |
| **Test 5** | REST API Endpoints & OpenAPI | **100% Passed** | Seluruh 7 endpoint FastAPI terverifikasi valid |
| **Performa** | Latensi Inferensi End-to-End | **~0.014 detik** | Jauh melampaui target KPI ($\le 3.0$ detik) |

---

## 6. Skenario Demonstrasi Ujian (UTS Demo Walkthrough)

1. **Halaman Ringkasan Dasbor**:
   - Tunjukkan metrik 16 standar jabatan industri, 36 modul pelatihan terkurasi, dan 51 entri taksonomi keahlian.
2. **Navigasi Sidebar Sisi Kiri**:
   - Tunjukkan struktur navigasi vertikal tetap (non-AI-sentris) dan *Role Switcher* instan di panel bawah (Karyawan / HRD / Administrator).
3. **Menu Analisis CV & Gap Skill (Fitur Inti)**:
   - Unggah berkas resume PDF atau gunakan sampel keahlian aktif.
   - Klik **"Mulai Analisis Cerdas"**: Tunjukkan kecepatan inferensi (milidetik), perankingan 3 posisi paling relevan, perbandingan skor leksikal vs semantik, serta daftar *Matched Skills* (hijau) vs *Missing Skills* (merah).
4. **Live Skill Inspector (UC-03)**:
   - Tambah atau hapus tag keahlian manual pada kotak inspector, lalu klik **"Hitung Ulang"** untuk melihat perubahan skor rekomendasi secara dinamis.
5. **Katalog Pelatihan Terarah**:
   - Tunjukkan kartu rekomendasi modul pelatihan yang langsung relevan untuk menutup *missing skills* dengan tautan ke platform belajar resmi.
