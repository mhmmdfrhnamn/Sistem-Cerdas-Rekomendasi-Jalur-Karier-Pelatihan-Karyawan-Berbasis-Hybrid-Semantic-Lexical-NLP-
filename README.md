# TALENTA ARCHITECT (v2.0 — Production-Hardened Omnichannel Edition)

## Sistem Cerdas Rekomendasi Jalur Karier & Pelatihan Karyawan Berbasis _Hybrid Semantic-Lexical NLP_ (Web React + Mobile Flutter + FastAPI)

> **Mata Kuliah**: Sistem Cerdas (Semester 7 — Tugas Besar & Evaluasi Sistem)
> **Ekosistem Platform**: **Web Application (React 18 + TypeScript + Tailwind CSS)**, **Mobile Application (Flutter 3 Android/iOS)**, dan **Backend REST API (FastAPI + SQLAlchemy/Alembic + Hybrid NLP Engine)**
> **Keamanan & Observabilitas**: Salted **PBKDF2-HMAC-SHA256 (100.000 Iterasi)**, RBAC server-side ketat, rate limiting (`429`), rotasi & pencabutan token (`pwd_fp`), _Zero-Retention PII Redaction_, Structured JSON Logging (`X-Request-ID`), dan Persistent Audit Trail (`audit_logs`)

---

## 1. Ikhtisar Ekosistem Sistem

**TALENTA Architect v2.0** adalah sistem pendukung keputusan (_Decision Support System_) berbasis _Hybrid Semantic-Lexical NLP_ yang dirancang untuk:

1. Mengekstrak keahlian kandidat secara otomatis dari resume PDF (`pdfplumber` / `pypdf`) dengan validasi _magic bytes_ `%PDF-`, batas ukuran 5 MB, dan sensor data pribadi (**Email, Nomor HP, NIK 16 digit**) di memori tanpa menyimpan berkas mentah.
2. Menghitung kecocokan karier secara objektif melalui penggabungan **Skor Leksikal (Case-Insensitive Set Overlap)** dan **Skor Semantik (_Cosine Similarity_)** dengan dukungan **In-Memory Thread-Safe Role Vector Cache + TaxonomyMatcher Cache** (berbasis TTL & auto-invalidation hook pada mutasi master data).
   - Mendukung **Neural Sentence-Transformers (`all-MiniLM-L6-v2`)** melalui `ENABLE_NEURAL_EMBEDDINGS=auto|true|false` dengan fallback **TF-IDF N-Gram Cached (Bilingual Stopwords ID+EN)** untuk lingkungan ringan/offline.
3. Memvisualisasikan **Top-3 Career Matches**, **Grafik Radar Kompetensi 6 Sumbu**, _Matched vs Missing Skills_, **Rencana Belajar Individu (IDP)**, dan tautan **Kursus Pelatihan Gratis** penutup celah kompetensi.
4. Menyediakan **Portal Multi-Peran (RBAC)** penuh di Web React dan Mobile Flutter:
   - **Kandidat / Karyawan (`employee`)**: Upload CV PDF, edit skill interaktif, hasil karier, eksplorasi kursus/karier, riwayat pribadi (anti-IDOR), serta edit profil & ganti kata sandi.
   - **Manajer HRD (`hrd`)**: Analitik kesiapan tim _real-time_, skill-gap organisasi, riwayat evaluasi kandidat, dan CRUD Master Jabatan & Katalog Kursus.
   - **Administrator Sistem (`admin`)**: Seluruh kapabilitas HRD + CRUD Kamus Sinonim Skill, Manajemen Pengguna & Peran RBAC (`/api/auth/users`), pemantauan status mesin NLP/cache, dan Audit Trail (`/api/audit-logs`).

---

## 2. Formulasi Matematis _Hybrid Semantic-Lexical Matching_

1. **Normalisasi Kamus Taksonomi (`skill_taxonomies`)**: Pencocokan regex berbatas kata (`\b`) dan lookup alias _case-insensitive_ terhadap 51+ istilah kanonikal (mis. `py` → `Python`, `k8s` → `Kubernetes`, `postgres` → `PostgreSQL`) untuk menghasilkan himpunan keahlian kandidat $S_{\text{user}}$.
2. **Skor Leksikal ($S_{\text{lexical}}$)**:
   $$
   S_{\text{lexical}} = \frac{|S_{\text{user}} \cap S_{\text{job}}|}{|S_{\text{job}}|}
   $$
3. **Skor Semantik ($S_{\text{semantic}}$)** menggunakan _Cosine Similarity_ vektor (Neural SBERT atau TF-IDF N-Gram):
   $$
   S_{\text{semantic}} = \max\left(0, \frac{\mathbf{v}_{\text{user}} \cdot \mathbf{v}_{\text{job}}}{\|\mathbf{v}_{\text{user}}\|_2 \|\mathbf{v}_{\text{job}}\|_2}\right)
   $$
4. **Skor Akhir Hibrida ($S_{\text{final}}$)**:
   $$
   S_{\text{final}} = (\alpha \times S_{\text{lexical}}) + ((1 - \alpha) \times S_{\text{semantic}})
   $$
5. **Deteksi Celah Keahlian (_Skill-Gap_)**:
   $$
   \text{MissingSkills} = S_{\text{job}} \setminus S_{\text{user}}
   $$

---

## 3. Struktur Monorepo Proyek

```text
Sistem_Cerdas_Rekomendasi_karir_berbasisNLP/
├── .github/workflows/ci.yml                       # GitHub Actions CI 3-Job (Backend, Frontend, Mobile)
├── docker-compose.yml                             # Stack Docker (Backend + Frontend Nginx + profil Postgres)
├── .env.example                                   # Template konfigurasi environment root Docker
├── README.md                                      # Panduan operasional monorepo
│
├── backend/                                       # 1. REST API & MESIN NLP (FastAPI + SQLAlchemy + Alembic)
│   ├── Dockerfile & docker-entrypoint.sh          # Container non-root + auto Alembic migrate & seed
│   ├── alembic.ini & alembic/versions/            # Migrasi skema 0001 s.d. 0004 (SQLite & PostgreSQL)
│   ├── app/
│   │   ├── api/                                   # 23 Path URI / 32 Operasi HTTP OpenAPI
│   │   │   ├── auth.py                            # Login, Register, Demo Guard, Profile, Change PW, Admin Users
│   │   │   ├── analyze.py                         # Upload PDF, Skill Manual, & Riwayat Analisis (Anti-IDOR)
│   │   │   ├── roles.py                           # Full CRUD Jabatan (Soft/Hard Delete FK + Cache Invalidation)
│   │   │   ├── courses.py                         # Full CRUD Katalog Kursus + Pagination
│   │   │   ├── taxonomies.py                      # Full CRUD Kamus Skill + Cache Invalidation
│   │   │   ├── analytics.py                       # Analitik HRD/Admin & Public Counts
│   │   │   └── audit.py                           # Endpoint Audit Trail (Admin-Only)
│   │   ├── engine/                                # pdf_parser, taxonomy_matcher, embedding_engine, hybrid_matcher
│   │   ├── models/                                # SQLAlchemy 2.0 ORM (6 Tabel 3NF + 8 Indeks Performa)
│   │   ├── schemas/                               # Pydantic v2 Schemas (ConfigDict & Validasi Ketat)
│   │   ├── services/audit.py                      # Pencatatan Audit Trail permanen & terstruktur
│   │   └── logging_config.py                      # Structured JSON Logger + X-Request-ID
│   ├── tests/
│   │   ├── test_hardening_pytest.py               # 12 Pytest Hardening Tests (Sprint 1–3)
│   │   ├── test_api_endpoints.py                  # Validasi OpenAPI & Controller CRUD
│   │   └── run_full_system_tests.py               # 45 Skenario Multi-Metode (White/Black-Box, Security, Load)
│   └── seed.py                                    # Seeder SQLite career_ai.db (Structured Logging)
│
├── frontend/                                      # 2. APLIKASI WEB (React 18 + TypeScript + Tailwind + Vite)
│   ├── Dockerfile & nginx.conf                    # Multi-stage Build -> Nginx Reverse Proxy (6MB upload limit)
│   ├── vitest.config.ts                           # Konfigurasi Vitest + jsdom
│   └── src/
│       ├── pages/                                 # Halaman Lazy-Loaded (EmployeeDashboard, Analysis, CareerPath, Courses)
│       ├── components/common/                     # ToastProvider, ErrorBoundary, SparkDecor
│       ├── components/profile/ProfileModal.tsx    # Edit Profil & Ganti Kata Sandi
│       ├── components/admin/                      # RolesCrudView, TaxonomyCrudView, UsersCrudView
│       ├── components/dashboard/                  # HRDAnalyticsView & AdminSystemView (Live NLP/Cache Status)
│       ├── services/api.ts                        # Axios Client + 401 Auto-Logout Interceptor
│       └── __tests__/api_and_ui.test.tsx          # Vitest + React Testing Library Suite
│
└── mobile/                                        # 3. APLIKASI MOBILE (Flutter 3 Android/iOS)
    ├── lib/
    │   ├── screens/candidate/                     # Tab modular Kandidat (CV Wizard, Results, Explore, History, IDP)
    │   ├── screens/admin/                         # Tab modular Admin/HRD (Analytics, Roles, Courses, Taxonomy, Users)
    │   ├── widgets/profile_settings_sheet.dart    # Edit Profil & Ganti Kata Sandi
    │   ├── services/api_service.dart              # HTTP Client + 401 Handler Terpusat + Auto 10.0.2.2
    │   └── services/session_storage.dart          # Persistensi Sesi & URL Server
    └── test/widget_test.dart                      # 9 Flutter Widget Tests (Auth, Empty/Error States, RBAC)
```

---

## 4. Akun Demo Bawaan (Mode Development)

Setelah menjalankan `python backend/seed.py`, tersedia 3 akun demo bawaan (kata sandi default: **`talenta123`**). Endpoint `POST /api/auth/demo` otomatis dinonaktifkan ketika `APP_ENV=production` kecuali `ENABLE_DEMO_AUTH=true`.

| Peran (_Role_)                       | Email Login           |  Kata Sandi  | Akses Utama                                                                |
| :----------------------------------- | :-------------------- | :----------: | :------------------------------------------------------------------------- |
| **Kandidat / Karyawan** (`employee`) | `karyawan@talenta.ai` | `talenta123` | Cek CV PDF, Edit Skill, Top-3 Karier, Radar, IDP, Riwayat Pribadi          |
| **Manajer HRD & L&D** (`hrd`)        | `hrd@talenta.ai`      | `talenta123` | Analitik Kesiapan Tim, Skill-Gap, Evaluasi Kandidat, CRUD Jabatan & Kursus |
| **Administrator Sistem** (`admin`)   | `admin@talenta.ai`    | `talenta123` | Seluruh Akses HRD + CRUD Kamus Skill, Manajemen Akun RBAC, Audit Trail     |

---

## 5. Panduan Menjalankan Ekosistem

### Opsi A — Satu Perintah dengan Docker Compose (Disarankan untuk Deployment)

```bash
cp .env.example .env
# Edit .env (wajib ganti TALENTA_SECRET_KEY jika APP_ENV=production)
docker compose up --build
```

- Web Frontend (Nginx Reverse Proxy): `http://localhost:8080`
- Backend FastAPI & Swagger UI: `http://localhost:8000/docs`
- Healthcheck Produksi: `http://localhost:8000/api/health`
- Profil PostgreSQL 16 (opsional): `docker compose --profile postgres up --build`
- Build dengan Neural SBERT (`sentence-transformers`): `INSTALL_NEURAL=true docker compose up --build`

### Opsi B — Menjalankan Secara Lokal (Development)

#### 1. Backend FastAPI (`backend/`)

```bash
cd backend
python -m alembic upgrade head
python seed.py
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

#### 2. Web Frontend React (`frontend/`)

```bash
cd frontend
npm install
npm run dev
```

Buka di browser: `http://localhost:5173` (proxy otomatis `/api` ke `http://127.0.0.1:8000`).

#### 3. Mobile Flutter (`mobile/`)

```bash
cd mobile
flutter pub get
flutter run
```

---

## 6. Menjalankan Pengujian Otomatis Lintas Platform

```bash
# 1. Backend (Pytest + Controller Validation + 45 Full System & Load Scenarios)
python -m pytest backend/tests -v
python backend/tests/test_api_endpoints.py
python backend/tests/run_full_system_tests.py

# 2. Frontend Web (Vitest + TypeScript Check + Vite Production Build)
npm --prefix frontend run test
npm --prefix frontend run build

# 3. Mobile Flutter (Static Analysis + 9 Widget Tests)
cd mobile && flutter analyze && flutter test
```
