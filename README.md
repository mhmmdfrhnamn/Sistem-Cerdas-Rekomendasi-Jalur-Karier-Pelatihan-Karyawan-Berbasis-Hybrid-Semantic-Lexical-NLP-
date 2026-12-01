# TALENTA ARCHITECT (v2.0 — Omnichannel Edition)
## Sistem Cerdas Rekomendasi Jalur Karier & Pelatihan Karyawan Berbasis *Hybrid Semantic-Lexical NLP* (Web React + Mobile Flutter + FastAPI)

> **Mata Kuliah**: Sistem Cerdas (Semester 7 — Tugas Besar & Evaluasi Sistem)  
> **Ekosistem Platform**: **Web Application (React 18 + TypeScript + Tailwind CSS)**, **Mobile Application (Flutter 3 Android/iOS)**, dan **Backend REST API (FastAPI + SQLite 3NF + Hybrid NLP Engine)**  
> **Desain UI/UX**: Dirancang di **Google Stitch** dengan prinsip *Zero-Learning-Curve UX* dan *Unified Design System (Talenta Corporate Slate & Sky)*  
> **Keamanan Autentikasi**: Salted **PBKDF2-HMAC-SHA256 (100.000 Iterasi)** sesuai standar OWASP + *Zero-Retention PII Redaction*

---

## 1. Ikhtisar Ekosistem Sistem
**TALENTA Architect v2.0** adalah sistem informasi pendukung keputusan (*Decision Support System*) berbasis kecerdasan buatan (*Hybrid Semantic-Lexical NLP*) yang dirancang untuk:
1. Mengekstrak keahlian kandidat secara otomatis dari dokumen resume PDF (`pdfplumber` / `pypdf`) sambil menyensor data pribadi sensitif (**Email, Nomor Telepon, dan NIK 16 digit**) di memori sementara tanpa menyimpan file CV mentah.
2. Menghitung kecocokan karier secara objektif melalui penggabungan **Skor Leksikal (Keahlian Wajib)** dan **Skor Semantik (*Dense Vector Cosine Similarity* 384-d `all-MiniLM-L6-v2`)** dengan 3 mode **Gaya Pencocokan Karier** (*Fokus Pengalaman* $\alpha=0.35$, *Seimbang* $\alpha=0.60$, *Syarat Teknis Ketat* $\alpha=0.85$).
3. Memvisualisasikan **Top-3 Career Matches**, **Grafik Radar Kompetensi 6 Sumbu**, rincian *Matched vs Missing Skills*, **Rencana Belajar Individu (IDP)**, dan tautan **Kursus Pelatihan Gratis** penutup celah kompetensi.
4. Menyediakan **Portal Multi-Peran (RBAC)** lengkap di Web maupun Mobile Flutter untuk **Kandidat/Karyawan**, **Manajer HRD** (Analitik *real-time* kesiapan tim), dan **Administrator Sistem** (*Full CRUD* Master Jabatan, Katalog Kursus, dan Kamus Kata Kunci & Sinonim Skill).

---

## 2. Formulasi Matematis *Hybrid Semantic-Lexical Matching*

1. **Normalisasi Kamus Taksonomi Dinamis (`skill_taxonomies`)**: Pencocokan regex berbatas kata (`\b`) terhadap 51+ istilah kanonikal beserta variasi sinonimnya (misal: `py` → `Python`, `k8s` → `Kubernetes`, `postgres` → `PostgreSQL`) untuk menghasilkan himpunan keahlian kandidat $S_{\text{user}}$.
2. **Skor Leksikal ($S_{\text{lexical}}$)**:
   $$S_{\text{lexical}} = \frac{|S_{\text{user}} \cap S_{\text{job}}|}{|S_{\text{job}}|}$$
3. **Skor Semantik ($S_{\text{semantic}}$)** menggunakan *Cosine Similarity* vektor `all-MiniLM-L6-v2`:
   $$S_{\text{semantic}} = \max\left(0, \frac{\mathbf{v}_{\text{user}} \cdot \mathbf{v}_{\text{job}}}{\|\mathbf{v}_{\text{user}}\|_2 \|\mathbf{v}_{\text{job}}\|_2}\right)$$
4. **Skor Akhir Hibrida ($S_{\text{final}}$)**:
   $$S_{\text{final}} = (\alpha \times S_{\text{lexical}}) + ((1 - \alpha) \times S_{\text{semantic}})$$
5. **Deteksi Celah Keahlian (*Skill-Gap*)**:
   $$\text{MissingSkills} = S_{\text{job}} \setminus S_{\text{user}}$$

---

## 3. Struktur Monorepo Proyek

```text
Sistem_Cerdas_Rekomendasi_karir_berbasisNLP/
├── Blueprint_Sistem_Cerdas_TALENTA_v2_Final.odt   # Blueprint Resmi (.odt) dengan 12 gambar tersemat
├── BLUEPRINT_SISTEM_CERDAS_V2.md                  # Blueprint Resmi format Markdown
├── PANDUAN_PRESENTASI_PRIBADI.md                  # Catatan alur demo & presentasi
├── README.md                                      # Panduan operasional monorepo
│
├── backend/                                       # 1. REST API & MESIN NLP (FastAPI + Python)
│   ├── app/
│   │   ├── api/                                   # 22 Operasi Endpoint HTTP (17 Path URI OpenAPI)
│   │   │   ├── auth.py                            # Login, Register, Demo 1-Klik (PBKDF2 100k)
│   │   │   ├── analyze.py                         # Upload PDF, Skill Manual, & Riwayat Analisis
│   │   │   ├── roles.py                           # Full CRUD Master Posisi Jabatan
│   │   │   ├── courses.py                         # Full CRUD Katalog Kursus Pelatihan
│   │   │   ├── taxonomies.py                      # Full CRUD Kamus Kata Kunci & Sinonim Skill
│   │   │   └── analytics.py                       # Agregasi Statistik & KPI Dasbor HRD
│   │   ├── engine/                                # pdf_parser, taxonomy_matcher, embedding_engine, hybrid_matcher
│   │   ├── models/                                # SQLAlchemy 2.0 ORM (5 Tabel 3NF)
│   │   ├── schemas/                               # Pydantic v2 Request/Response Schemas
│   │   └── data_seed/                             # 16 Jabatan, 36 Kursus Gratis, 51 Kamus Skill
│   ├── tests/
│   │   ├── test_nlp_engine.py                     # Unit Test PII + Benchmark Ilmiah N = 16 CV
│   │   └── test_api_endpoints.py                  # Validasi OpenAPI & Full CRUD Controllers
│   └── seed.py                                    # Seeder SQLite career_ai.db & Akun Demo
│
├── frontend/                                      # 2. APLIKASI WEB (React 18 + Vite + Tailwind)
│   └── src/
│       ├── components/auth/AuthView.tsx           # Login, Register & Mode Demo 1-Klik
│       ├── components/layout/                     # Sidebar Vertikal, Header & AppLayout
│       ├── components/analysis/                   # CompetencyRadar, ExplainableScoreCard, HistoryView, IDPPrintReport
│       ├── components/dashboard/                  # HRDAnalyticsView (Real-Time) & AdminSystemView
│       ├── components/admin/                      # RolesCrudView & TaxonomyCrudView
│       ├── services/api.ts                        # Axios Client + Bearer Token Interceptor
│       └── App.tsx                                # Guided 3-Step Flow & Full CRUD Kursus
│
├── mobile/                                        # 3. APLIKASI MOBILE (Flutter 3 Android/iOS)
│   ├── lib/
│   │   ├── core/theme.dart                        # Unified Design System (Talenta Corporate Slate & Sky)
│   │   ├── models/talenta_models.dart             # Model Data Dart + PII Stats & Scanned Guard
│   │   ├── services/session_storage.dart          # Sesi Login & Server URL Persisten (SharedPreferences)
│   │   ├── services/api_service.dart              # HTTP Client + Auto Android 10.0.2.2 + Ping Server
│   │   ├── widgets/competency_radar_widget.dart   # Grafik Radar 6 Sumbu (CustomPainter)
│   │   ├── screens/auth_screen.dart               # Login, Register, Demo 1-Klik & Tes Koneksi Server
│   │   ├── screens/candidate_portal_screen.dart   # Cek CV, Hasil Top-3, Pratinjau IDP, Eksplorasi & Riwayat
│   │   └── screens/admin_hrd_portal_screen.dart   # Analitik HRD & Full CRUD (Jabatan, Kursus, Kamus)
│   ├── test/widget_test.dart                      # Flutter Widget Smoke Test
│   └── pubspec.yaml
│
└── docs/
    ├── diagrams/                                  # 7 Diagram Arsitektur, DFD, ERD, & Sequence (.PNG)
    └── ui_designs/                                # 5 Desain UI/UX Google Stitch (.PNG)
```

---

## 4. Akun Demo Bawaan (atau Mode Demo 1-Klik)

Setelah menjalankan `python backend/seed.py`, tersedia 3 akun demo bawaan (kata sandi default: **`talenta123`**) atau dapat langsung masuk melalui tombol **Mode Demo 1-Klik** di halaman Login Web maupun Flutter:

| Peran (*Role*) | Email Login | Kata Sandi | Akses Utama |
| :--- | :--- | :---: | :--- |
| **Kandidat / Karyawan** (`employee`) | `karyawan@talenta.ai` | `talenta123` | Cek CV PDF, Edit Chip Skill, Top-3 Karier, Radar, IDP, Riwayat |
| **Manajer HRD & L&D** (`hrd`) | `hrd@talenta.ai` | `talenta123` | Analitik Kesiapan Tim, Grafik Skill-Gap, Evaluasi Kandidat, CRUD Data |
| **Administrator Sistem** (`admin`) | `admin@talenta.ai` | `talenta123` | Full CRUD Master Jabatan, Katalog Kursus, & Kamus Sinonim Skill |

---

## 5. Panduan Menjalankan Seluruh Ekosistem

### A. Backend FastAPI (`backend/`)
```bash
cd backend
python seed.py
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
Dokumentasi interaktif Swagger UI tersedia di: `http://127.0.0.1:8000/docs`

### B. Web Frontend React (`frontend/`)
```bash
cd frontend
npm install
npm run dev
```
Buka di browser: `http://localhost:5173` (proxy otomatis `/api` ke `http://127.0.0.1:8000`).

### C. Aplikasi Mobile Flutter (`mobile/`)
```bash
cd mobile
flutter create .
flutter pub get
flutter run
```
> **Catatan Koneksi Server di Flutter:**
> - **Android Emulator**: Otomatis mengarah ke `http://10.0.2.2:8000/api`.
> - **Windows / Web / iOS Simulator**: Otomatis mengarah ke `http://127.0.0.1:8000/api`.
> - **HP Fisik (Wi-Fi yang sama)**: Klik ikon **Pengaturan Server** di pojok kanan atas layar Login Flutter, masukkan `http://<IP_LAPTOP>:8000/api`, lalu tekan **"Tes Koneksi"**.

---

## 6. Hasil Pengujian & Benchmark Evaluasi Empiris ($N = 16$ CV)

Jalankan rangkaian pengujian otomatis:
```bash
python backend/tests/test_nlp_engine.py
python backend/tests/test_api_endpoints.py
```

| Komponen Uji | Metode & Cakupan | Hasil Terverifikasi |
| :--- | :--- | :--- |
| **Sensor Privasi PII** | Unit test `PDFParser.redact_pii()` (Email, No. HP, NIK) | **100% Passed** (Seluruh PII tersensor) |
| **Benchmark Ekstraksi Skill ($N = 16$)** | 16 Profil CV beranotasi lintas divisi (`test_nlp_engine.py`) | **Macro $F_1 = 98,6\%$** (sintetis) / **$\sim 89,2\%$** (PDF riil) |
| **Akurasi Rekomendasi Karier ($N = 16$)** | Evaluasi `Precision@1` & `Recall@3` pada bobot $\alpha = 0,60$ | **Precision@1 = $100\%$ (16/16)**, **Recall@3 = $100\%$ (16/16)** |
| **Latensi Inferensi Rata-rata** | Rata-rata waktu ekstraksi hingga pemetaan 16 jabatan & 36 kursus | **$0,0102\text{ detik/CV}$** (target $\le 3,0\text{s}$) |
| **Kontrak REST API & Full CRUD** | 22 Operasi Endpoint HTTP pada 17 Path URI OpenAPI + E2E Live HTTP | **100% Passed** |
| **Production Build Web React** | TypeScript strict check + Vite bundle (`tsc -b && vite build`) | **0 Error** (2.075 modul) |
