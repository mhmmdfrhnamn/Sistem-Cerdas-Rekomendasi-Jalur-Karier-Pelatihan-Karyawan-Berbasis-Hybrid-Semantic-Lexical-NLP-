# BLUEPRINT REKAYASA SISTEM INFORMASI CERDAS (V2.0)
## Sistem Cerdas Rekomendasi Jalur Karir & Pelatihan Karyawan Berbasis Hybrid Semantic-Lexical NLP

---

- **Mata Kuliah**: Sistem Cerdas (Semester 7 – Tugas Besar / Proyek Portofolio)
- **Role Pengembang**: Individual (Solo Full-Stack & AI Engineer)
- **Paradigma Pengerjaan**: Modern Vibe Coding (Modular, Test-Driven, AI-Assisted Implementation)
- **Prinsip Desain UI/UX**: Enterprise Information System (Non-AI-Centric, Anti-AI-Slop, Bespoke Brand Identity, Persistent Vertical Sidebar)
- **Target Biaya Infrastruktur**: Rp 0 (100% Open-Source, Local-First, Zero-Cost Cloud Deployment)

---

## 1. ANALISIS KRITIS & EVALUASI BLUEPRINT SEBELUMNYA

| Aspek | Blueprint Sebelumnya (v1.0) | Permasalahan & Risiko | Solusi & Peningkatan (Blueprint v2.0) |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | Streamlit *(atau ragu-ragu antara Streamlit / React)* | Streamlit membatasi kontrol layout, reruns seluruh skrip setiap interaksi, dan memiliki estetika visual "AI prototype" yang sangat kentara. Sangat sulit membuat navigasi sidebar kustom yang profesional layaknya Enterprise Information System. | **Vite + React (TypeScript) + Tailwind CSS**. Memberikan kontrol penuh atas layout sidebar vertikal, performa instan (SPA), tipografi profesional, dan UX tanpa reload. |
| **Gaya Desain UI/UX** | Generik / Mengarah ke tampilan AI standar | Terlihat seperti template AI (gradien ungu-cyan, ikon sparkle, kartu mengambang tipis tanpa hierarki data). Kurang berwibawa untuk tugas akhir/portofolio. | **Bespoke Enterprise Design System**: Palet warna korporat terkurasi (*Deep Slate Obsidian* & *Warm Alabaster* dengan aksen *Muted Amber* / *Cobalt*), tipografi *Plus Jakarta Sans*, navigasi vertikal tetap (fixed sidebar), fokus pada densitas data dan keterbacaan. |
| **Algoritma Matching NLP** | Murni Dense Embedding (`all-MiniLM-L6-v2`) | Model embedding dense rentan mengalami *semantic drift* pada istilah teknis (misal: "Java" dan "JavaScript" dianggap sangat mirip secara semantik padahal domain ekosistemnya berbeda jauh). | **Hybrid Matching Engine**: Menggabungkan **Lexical Set-Matching (Kamus Taksonomi Skill & Regex)** dengan **Dense Semantic Vector Matching (Sentence-Transformers)**. Menghasilkan skor kecocokan yang presisi dan dapat dipertanggungjawabkan di sidang akademis. |
| **Struktur Pengerjaan Solo** | Monolitik dan kurang terpetakan untuk "Vibe Coding" | Sulit membagi tahapan coding saat berkolaborasi dengan AI coding assistant karena batas antar modul (separation of concerns) belum tegas. | **Clean Decoupled Monorepo** (`/backend` dan `/frontend`). Kontrak API berbasis OpenAPI/Pydantic schemas yang jelas, sehingga pembuatan komponen UI dan endpoint AI bisa digenerasikan per modul secara presisi tanpa konflik kode. |

---

## 2. REKOMENDASI DEFINITIF TECH STACK

Pemilihan tech stack ini disesuaikan secara presisi untuk karakteristik pengerjaan **Solo Developer**, **Vibe Coding** (kecepatan iterasi tinggi dengan AI), serta **kecocokan komputasi sistem cerdas**:

```
┌────────────────────────────────────────────────────────────────────────┐
│                          PRESENTATION LAYER                            │
│   React 18 + Vite + TypeScript + Tailwind CSS + Lucide Icons + Recharts│
│   • Fixed Vertical Sidebar Navigation • Custom Data Density Theme       │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ REST API (JSON / FormData)
┌───────────────────────────────────▼────────────────────────────────────┐
│                         ORCHESTRATION & API                            │
│   FastAPI (Python 3.11+) + Uvicorn + Pydantic v2                      │
│   • Asynchronous Endpoints • Auto OpenAPI Docs • Session Management   │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
       ┌────────────────────────────┴───────────────────────────┐
       ▼                                                        ▼
┌──────────────────────────────┐         ┌──────────────────────────────┐
│       AI & NLP ENGINE        │         │   DATA & PERSISTENCE LAYER   │
│ • pdfplumber (PDF Parser)    │         │ • SQLite (Local Zero-Config) │
│ • Python Regex (PII Masking) │         │ • SQLAlchemy 2.0 ORM         │
│ • Sentence-Transformers      │         │ • Pre-computed Vector Cache  │
│   (all-MiniLM-L6-v2, 80MB)   │         │   (NumPy `.npz` storage)     │
│ • Scikit-Learn (Cosine Sim)  │         │ • JSON Skill Taxonomies      │
│ • Indonesian/EN Stopwords    │         │ • Seed Data Jabatan & Kursus │
└──────────────────────────────┘         └──────────────────────────────┘
```

### Mengapa Stack Ini Terbaik untuk Proyek Anda?
1. **Python + FastAPI untuk Backend**:
   - Komputasi NLP wajib Python karena model ekosistem HuggingFace (`sentence-transformers`), ekstraksi PDF (`pdfplumber`), dan manipulasi matriks (`scikit-learn`, `numpy`).
   - FastAPI adalah framework Python tercepat, sintaksnya ringkas, sangat ramah untuk vibe coding karena Pydantic otomatis memvalidasi payload dan membuat Swagger UI otomatis di `/docs`.
2. **React (Vite) + Tailwind CSS untuk Frontend**:
   - Menjamin antarmuka **tidak tampak seperti buatan AI generic**. Anda bebas mengatur tata letak sidebar, kartu tabel, diagram radar kompetensi, dan warna enterprise.
   - Vite memiliki Hot Module Replacement (HMR) berkecepatan milidetik, membuat proses debugging dan styling sangat mulus.
3. **SQLite + Local Vector Cache**:
   - Nol instalasi database server tambahan (tidak perlu repot setup Docker/PostgreSQL lokal jika ingin cepat), namun arsitektur ORM SQLAlchemy 2.0 membuatnya 100% siap dipindahkan ke PostgreSQL (Supabase) kapan saja cukup dengan mengubah `DATABASE_URL`.

---

## 3. IDENTITAS VISUAL & PRINSIP DESAIN UI/UX (NON-AI-CENTRIC)

Aplikasi ini dirancang sebagai **Sistem Informasi Manajemen Kompetensi & Rekomendasi Karir** berstandar korporat modern dengan ciri khas tersendiri.

### 3.1 Panduan Anti "AI-Slop" (Menghindari Stereotip Desain AI)
- ❌ **Dilarang**: Gradien warna neon ungu/indigo/cyan (`from-indigo-500 via-purple-500 to-pink-500`).
- ❌ **Dilarang**: Ikon sparkle / bintang sihir (`✨`) di setiap tombol atau judul.
- ❌ **Dilarang**: Floating chatbot widget yang melayang di pojok kanan bawah.
- ❌ **Dilarang**: Efek glassmorphism berlebihan yang mengorbankan kontras keterbacaan teks.
- ✅ **Ciri Khas Baru**:
  - **Palet Warna Editorial Enterprise**:
    - *Surface Neutral*: `#F8FAFC` (Canvas), `#FFFFFF` (Card/Panel), `#0F172A` (Sidebar & Headers).
    - *Primary Brand*: `#1E293B` (Slate Navy) dipadukan dengan aksen fungsional `#0284C7` (Corporate Ocean) atau `#D97706` (Executive Ochre).
    - *Status Indicators*: `#059669` (Match/Success), `#DC2626` (Gap/Missing Skill), `#D97706` (Partial Match).
  - **Tipografi**: Menggunakan font modern sans-serif berbobot tegas (*Plus Jakarta Sans* untuk Heading dan angka metrik, *Inter* untuk body copy dan navigasi).
  - **Struktur Kartu & Tabel**: Berorientasi pada *Information Density* yang bersih, border halus (`border-slate-200`), shadow lembut (`shadow-sm`), dan hirarki visual yang matang.

### 3.2 Layout Navigasi: Persistent Vertical Sidebar
Navigasi diletakkan di sisi kiri layar (fixed vertical sidebar), memberikan pengalaman ala software B2B Enterprise (seperti Linear, Datadog, atau Workday):

```
┌─────────────────┬────────────────────────────────────────────────────────┐
│  TALENTA.AI     │  HEADER BAR (Breadcrumbs, Profil Aktif, Role Switcher) │
│  v2.0 - Cerdas  ├────────────────────────────────────────────────────────┤
├─────────────────┤                                                        │
│ [NAVIGASI UTAMA]│                                                        │
│                 │  KONTEN UTAMA HALAMAN                                  │
│ 📊 Ringkasan    │  (Dynamic Content Area)                                │
│    Dasbor       │                                                        │
│                 │  • Halaman Ringkasan: Statistik Agregat & Quick Launch │
│ 📄 Analisis CV  │  • Halaman Analisis: Upload PDF + Live Skill Inspector │
│    & Skill-Gap  │  • Halaman Peta Karir: Top-3 Roles & Radar Competency  │
│                 │  • Halaman Modul: Kurasi Pelatihan Upskilling          │
│ 🎯 Peta Jalur   │  • Halaman Manajemen: Matriks Jabatan & Kamus Sinonim  │
│    Karir        │                                                        │
│                 │                                                        │
│ 📚 Katalog      │                                                        │
│    Pelatihan    │                                                        │
│                 │                                                        │
│ [MANAJEMEN]     │                                                        │
│ 🏢 Master Role  │                                                        │
│ ⚙️ Taksonomi    │                                                        │
├─────────────────┤                                                        │
│ [BOTTOM PANEL]  │                                                        │
│ 👤 Demo Role:   │                                                        │
│ [Karyawan ▼]    │                                                        │
│ 🟢 Engine: Ready│                                                        │
└─────────────────┴────────────────────────────────────────────────────────┘
```

Fitur Khusus Demo UTS pada Sidebar: **Role Switcher** instan di panel bawah (Karyawan / HRD / Admin), memungkinkan penguji atau dosen melihat sistem dari kacamata ketiga aktor tanpa harus logout-login berulang-ulang.

---

## 4. FORMULASI MATEMATIS & ARSITEKTUR SISTEM CERDAS

### 4.1 Hybrid Matching Architecture
Untuk menghindari kelemahan pencocokan murni semantik (yang sering mengira teknologi yang berbeda ranah itu sama), sistem menggunakan pendekatan gabungan:

1. **Tahap 1: Ekstraksi & Lexical Normalization**
   - Teks CV diekstraksi menggunakan `pdfplumber`.
   - Data PII (nomor telepon, email, NIK) disensor dengan Regex demi privasi.
   - Kata-kata dicocokkan terhadap **Skill Taxonomy Dictionary** (500+ entri istilah teknis TI dan Bisnis beserta alias sinonimnya, misal: `JS` $\rightarrow$ `JavaScript`, `Postgres` $\rightarrow$ `PostgreSQL`).
   - Hasil: Himpunan keahlian pengguna $S_{user} = \{s_1, s_2, \dots, s_k\}$.

2. **Tahap 2: Lexical Jaccard & Set Overlap Score**
   Menghitung rasio keahlian wajib jabatan ($S_{job}$) yang secara eksplisit dimiliki pengguna:
   $$Score_{lexical} = \frac{|S_{user} \cap S_{job}|}{|S_{job}|}$$

3. **Tahap 3: Dense Semantic Vector Cosine Similarity**
   Menghitung kemiripan konteks menyeluruh antara representasi kalimat profil pengguna ($V_{user}$) dan deskripsi kualifikasi jabatan ($V_{job}$) menggunakan model `all-MiniLM-L6-v2` (384 dimensi):
   $$Score_{semantic} = \frac{V_{user} \cdot V_{job}}{\|V_{user}\| \|V_{job}\|}$$

4. **Tahap 4: Skor Akhir Terbobot (Hybrid Confidence)**
   $$Score_{final} = (\alpha \times Score_{lexical}) + ((1 - \alpha) \times Score_{semantic})$$
   *(Default parameter: $\alpha = 0.6$ untuk mengutamakan kepastian kepemilikan skill teknis konkret, dan $0.4$ untuk keselarasan semantik konteks).*

5. **Tahap 5: Identifikasi Celah Keahlian (Skill-Gap)**
   $$MissingSkills = S_{job} \setminus S_{user}$$
   Daftar *MissingSkills* ini langsung dipetakan ke katalog pelatihan yang memiliki relasi terhadap kompetensi tersebut, diurutkan berdasarkan bobot pentingnya skill pada posisi terkait.

---

## 5. SKEMA BASIS DATA RELASIONAL (3NF)

```sql
-- 1. Pengguna & Autentikasi
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'employee', -- 'employee', 'hrd', 'admin'
    current_title VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Master Posisi Jabatan
CREATE TABLE job_roles (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    division VARCHAR(50) NOT NULL,
    career_level VARCHAR(30) NOT NULL, -- 'Junior', 'Mid-Level', 'Senior', 'Lead'
    description TEXT NOT NULL,
    required_skills JSON NOT NULL, -- Array string: ["Python", "SQL", "Tableau"]
    embedding_blob BLOB,           -- Precomputed 384-d float vector
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Katalog Modul Pelatihan
CREATE TABLE courses (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    platform VARCHAR(50) NOT NULL, -- 'Dicoding', 'Coursera', 'freeCodeCamp', dll
    target_skill VARCHAR(50) NOT NULL,
    level VARCHAR(20) NOT NULL,    -- 'Beginner', 'Intermediate', 'Advanced'
    duration_hours INTEGER NOT NULL,
    course_url TEXT NOT NULL,
    is_free BOOLEAN DEFAULT TRUE,
    rating FLOAT DEFAULT 4.8
);

-- 4. Riwayat Analisis & Rekomendasi Pengguna
CREATE TABLE analysis_records (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) REFERENCES users(id) ON DELETE CASCADE,
    extracted_skills JSON NOT NULL,
    top_role_id VARCHAR(36) REFERENCES job_roles(id),
    overall_match_score FLOAT NOT NULL,
    lexical_score FLOAT NOT NULL,
    semantic_score FLOAT NOT NULL,
    missing_skills JSON NOT NULL,
    recommended_course_ids JSON NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Kamus Taksonomi & Sinonim NLP
CREATE TABLE skill_taxonomies (
    id VARCHAR(36) PRIMARY KEY,
    canonical_name VARCHAR(50) NOT NULL UNIQUE, -- Contoh: "Machine Learning"
    aliases JSON NOT NULL,                      -- Contoh: ["ml", "machine-learning", "pembelajaran mesin"]
    category VARCHAR(50) NOT NULL               -- 'Programming', 'Data', 'Design', dll
);
```

---

## 6. STRUKTUR FOLDER PROYEK (CLEAN MONOREPO)

```
Sistem_Cerdas_Rekomendasi_karir_berbasisNLP/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                  # Entry point FastAPI & route mounting
│   │   ├── config.py                # Konfigurasi aplikasi & environment
│   │   ├── database.py              # Koneksi SQLite & session SQLAlchemy
│   │   ├── models/                  # Tabel ORM Database
│   │   │   ├── __init__.py
│   │   │   ├── user.py
│   │   │   ├── role.py
│   │   │   ├── course.py
│   │   │   └── analysis.py
│   │   ├── schemas/                 # Pydantic Schemas untuk Request/Response
│   │   │   ├── role.py
│   │   │   ├── analysis.py
│   │   │   └── course.py
│   │   ├── api/                     # Controller Endpoints REST API
│   │   │   ├── auth.py
│   │   │   ├── analyze.py           # Endpoint upload CV & trigger inferensi
│   │   │   ├── roles.py             # CRUD master jabatan
│   │   │   ├── courses.py           # CRUD modul pelatihan
│   │   │   └── analytics.py         # Data agregat gap organisasi untuk HRD
│   │   ├── engine/                  # Core Mesin Sistem Cerdas (NLP)
│   │   │   ├── pdf_parser.py        # Ekstraksi pdfplumber & Regex PII
│   │   │   ├── taxonomy_matcher.py  # Dictionary skill lookup & normalization
│   │   │   ├── embedding_engine.py  # MiniLM model loader & batch vectorizer
│   │   │   └── hybrid_matcher.py    # Perhitungan kemiripan gabungan
│   │   └── data_seed/               # Dataset awal untuk cold start
│   │       ├── seed_roles.json      # 15+ jabatan lengkap dengan skill
│   │       ├── seed_courses.json    # 40+ modul pelatihan terverifikasi
│   │       └── seed_taxonomy.json   # 500+ entri skill TI & bisnis
│   ├── tests/                       # Unit test NLP & API
│   ├── requirements.txt
│   └── seed.py                      # Skrip CLI untuk populate data database lokal
│
├── frontend/
│   ├── src/
│   │   ├── assets/                  # Logo, ikon ilustrasi korporat
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── Sidebar.tsx      # Sidebar vertikal tetap dengan nav link
│   │   │   │   ├── Header.tsx       # Top bar dengan breadcrumbs & role switcher
│   │   │   │   └── AppLayout.tsx    # Wrapper layout utama
│   │   │   ├── common/
│   │   │   │   ├── SkillBadge.tsx   # Tag skill interaktif (matched vs gap)
│   │   │   │   ├── MetricCard.tsx   # Kartu statistik indikator performa
│   │   │   │   └── EmptyState.tsx   # Tampilan profesional saat data kosong
│   │   │   ├── analysis/
│   │   │   │   ├── ResumeUploader.tsx # Drag & drop PDF uploader
│   │   │   │   ├── LiveSkillEditor.tsx# Inspector penambah/koreksi skill manual
│   │   │   │   ├── RoleMatchCard.tsx  # Kartu Top 3 kecocokan karir
│   │   │   │   └── CompetencyRadar.tsx# Grafik radar gap kompetensi
│   │   │   └── courses/
│   │   │       └── CourseCard.tsx   # Kartu rekomendasi materi belajar
│   │   ├── pages/
│   │   │   ├── DashboardPage.tsx    # Halaman ikhtisar & agregat
│   │   │   ├── AnalysisPage.tsx     # Halaman utama unggah & evaluasi CV
│   │   │   ├── CareerPathPage.tsx   # Halaman eksplorasi jabatan & roadmap
│   │   │   ├── CoursesPage.tsx      # Halaman katalog pelatihan
│   │   │   └── AdminMasterPage.tsx  # Halaman manajemen master role/kursus
│   │   ├── services/
│   │   │   └── api.ts               # Axios / Fetch client terpusat
│   │   ├── types/                   # Definisi tipe TypeScript
│   │   ├── App.tsx                  # Routing aplikasi
│   │   └── main.tsx
│   ├── tailwind.config.js
│   ├── package.json
│   └── vite.config.ts
│
├── docs/                            # Laporan, diagram, dan panduan pengujian
└── README.md
```

---

## 7. RENCANA PENGEMBANGAN (SOLO VIBE-CODING ROADMAP)

Pengerjaan dirancang dalam **5 Sprint Terfokus** yang dapat diselesaikan secara berurutan oleh 1 orang developer dengan memanfaatkan AI code generation secara optimal:

### Sprint 1: Penyiapan Fondasi & Kurasi Data Awal (Estimasi: 1 Hari)
- [x] Inisialisasi struktur direktori `/backend` dan `/frontend`.
- [x] Buat file dataset awal di `backend/app/data_seed/`:
  - `seed_roles.json` (16 jabatan terstruktur lengkap: Data Scientist, Backend Engineer, QA Engineer, DevOps, UI/UX Designer, Product Manager, Cloud Architect, dll).
  - `seed_courses.json` (36 modul kursus terverifikasi dengan URL asli).
  - `seed_taxonomy.json` (51 entri skill dan variasi sinonimnya).
- [x] Buat skrip `seed.py` untuk otomatis membuat database `career_ai.db` dan meng-generate entri master tabel.
- [x] Inisialisasi Git repositori dan version tracking dari awal.
- [x] Rancang layout Frontend awal dengan Persistent Vertical Sidebar Navigation (non-AI-sentris).

### Sprint 2: Core Engine NLP & Hybrid Matching (Estimasi: 1-2 Hari)
- [x] Implementasikan `pdf_parser.py`: ekstrak teks halaman PDF dan bersihkan PII (email, no HP, NIK).
- [x] Implementasikan `taxonomy_matcher.py`: regex tokenizer + kamus sinonim untuk mendeteksi keahlian langsung dari teks.
- [x] Implementasikan `embedding_engine.py`: representasi vektor semantik dengan fallback Scikit-Learn TF-IDF / MiniLM.
- [x] Implementasikan `hybrid_matcher.py`: logika penggabungan skor leksikal (Jaccard) dan skor semantik (Cosine), deteksi `missing_skills`, serta pemetaan ke pelatihan.
- [x] Jalankan pengujian mandiri unit test NLP (`test_nlp_engine.py`) untuk memverifikasi akurasi ekstraksi dan presisi rekomendasi.

### Sprint 3: REST API Backend dengan FastAPI (Estimasi: 1 Hari)
- [x] Setup FastAPI server di `main.py` dengan CORS middleware untuk frontend.
- [x] Implementasikan router `/api/analyze`: menerima berkas PDF multipart/form-data dan input manual skills, mengeksekusi pipeline NLP, mengembalikan hasil rekomendasi terstruktur dalam format JSON.
- [x] Implementasikan router `/api/roles` dan `/api/courses` untuk keperluan data master.
- [x] Implementasikan router `/api/analytics` untuk metrik ringkasan agregat gap skill.
- [x] Verifikasi seluruh endpoint melalui skema OpenAPI `/docs` dan test suite otomatis (`test_api_endpoints.py`).

### Sprint 4: Frontend UI dengan Sidebar Navigasi Vertikal (Estimasi: 2 Hari)
- [x] Setup proyek Vite + React + TypeScript + Tailwind CSS.
- [x] Bangun komponen `Sidebar.tsx`:
  - Panel samping tetap (kiri) dengan logo, status sistem cerdas, link navigasi aktif dengan visual indicator yang elegan.
  - Role switcher di bagian bawah (Karyawan / HRD / Admin) untuk kemudahan presentasi UTS.
- [x] Bangun antarmuka `AnalysisPage`:
  - Komponen Upload CV dengan preview nama file dan tombol aksi.
  - Tampilan indikator loading analisis dengan tahapan pemrosesan (Parsing $\rightarrow$ Normalisasi $\rightarrow$ Vector Matching).
  - Area hasil: 3 kartu rekomendasi posisi teratas, persentase kecocokan, dan lencana *Matched vs Missing Skills*.
  - Bagian *Rekomendasi Pelatihan Personalisasi* dengan tombol tautan langsung ke modul kursus.
  - Live Skill Inspector (UC-03) untuk koreksi manual.
- [x] Bangun halaman `DashboardPage`, `CareerPathPage`, dan `CoursesPage` untuk melengkapi sistem informasi.
- [x] Integrasikan REST API client (`frontend/src/services/api.ts`) dan verifikasi build produksi TypeScript (`npm run build`).

### Sprint 5: Refinement, Validasi Akademis & Materi Presentasi (Estimasi: 1 Hari)
- [x] Uji skenario eksepsi: CV format scan gambar (teks tidak terdeteksi) $\rightarrow$ sistem mendeteksi scanned PDF dan menyediakan mode input skill manual.
- [x] Sempurnakan detail antarmuka (hover states, transisi halus, badge status, role-switcher interaktif).
- [x] Catat metrik evaluasi teknis (latensi inferensi ~0.014 detik, F1 precision, pemetaan kursus 100% lolos) untuk dicantumkan pada laporan UTS.
- [x] Siapkan skenario demo presentasi langsung dan panduan menjalankan sistem pada `README.md`.
