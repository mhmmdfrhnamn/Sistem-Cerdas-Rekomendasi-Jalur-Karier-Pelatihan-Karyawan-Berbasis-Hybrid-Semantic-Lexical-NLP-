# TALENTA v2.0 — Mobile Flutter App (Asisten Karier & Pelatihan Cerdas)

Aplikasi Mobile Flutter resmi untuk **Sistem Cerdas Rekomendasi Karier & Pelatihan Karyawan berbasis NLP**, yang dirancang terlebih dahulu di **Google Stitch** dan terhubung langsung ke **Backend FastAPI (`backend/`)** serta selaras 100% dengan **Web React (`frontend/`)**.

---

## Fitur Utama Aplikasi Mobile (`mobile/`)

1. **Halaman Login, Registrasi & Mode Demo 1-Klik (`lib/screens/auth_screen.dart`)**
   - Masuk menggunakan Email & Kata Sandi atau Daftar Akun Baru.
   - **Mode Demo 1-Klik** untuk langsung masuk tanpa mengetik sebagai **Kandidat / Karyawan**, **Manajer HRD**, atau **Admin Sistem**.
   - Dilengkapi tombol **Pengaturan URL Server FastAPI** di pojok kanan atas (`127.0.0.1:8000`, `10.0.2.2:8000` untuk Android Emulator, atau IP Laptop di jaringan Wi-Fi).

2. **Portal Kandidat / Karyawan (`lib/screens/candidate_portal_screen.dart`)**
   - **Beranda & Cek CV (Guided 3-Step Flow)**:
     - _1-Klik Sampel Profil_ (Andi - Backend Dev, Salsabila - Data Analyst, Kevin - UI/UX Designer).
     - _Unggah CV PDF_ dari penyimpanan HP menggunakan `file_picker` (dilengkapi sensor otomatis Email, No. HP, dan NIK).
     - _Editor Chip Keahlian Interaktif_ (tambah & hapus skill secara langsung).
     - _3 Pilihan Gaya Pencocokan Karier_ (_Fokus Pengalaman Relevan_, _Seimbang (Disarankan)_, _Syarat Teknis Ketat_) — bebas jargon teknis!
   - **Hasil Rekomendasi Karier**:
     - Kartu Peringkat Top-3 Karier dengan _Progress Bar_ **Kecocokan Keahlian Wajib** & **Kecocokan Pengalaman**.
     - Daftar **Keahlian yang Sudah Dimiliki** (Hijau Emerald) dan **Keahlian yang Perlu Dipelajari** (Merah Rose — bisa diklik langsung menuju kursus).
     - Akordeon _Lihat Cara AI Menghitung Skor Ini_.
     - **Grafik Radar Kompetensi (`CompetencyRadarWidget`)** dengan `CustomPainter`.
     - **Rekomendasi Kursus Gratis** yang langsung membuka tautan materi (`url_launcher`).
   - **Katalog Kursus & Riwayat Analisis Saya**: Pencarian 36 kursus gratis dan pemuatan ulang riwayat analisis dari database.

3. **Portal Manajer HRD & Admin Sistem (`lib/screens/admin_hrd_portal_screen.dart`)**
   - **Tab Analitik HRD**: KPI Kesiapan Tim, Grafik Batang Keahlian yang Paling Banyak Kurang, dan Daftar Evaluasi Kandidat Terkini.
   - **Tab Kelola Jabatan (Full CRUD)**: Tambah, Edit, dan Hapus Posisi Jabatan beserta syarat keahliannya.
   - **Tab Kelola Kursus (Full CRUD)**: Tambah dan Hapus Modul Kursus Pelatihan.
   - **Tab Kamus Skill (Full CRUD)**: Tambah dan Hapus Kata Kunci Skill beserta variasi singkatannya di CV.

---

## Cara Menjalankan Aplikasi Flutter & Menghubungkan ke Backend FastAPI

### 1. Jalankan Backend FastAPI terlebih dahulu

Dari folder root proyek:

```bash
cd backend
python seed.py
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Jalankan Aplikasi Mobile Flutter

Dari folder `mobile/`:

```bash
cd mobile
flutter create .
flutter pub get
flutter run
```

> **Tips Koneksi Server di HP / Emulator:**
> Pada halaman Login aplikasi Flutter, klik ikon **Pengaturan Server** di pojok kanan atas:
>
> - Untuk **Windows Desktop / Web Chrome**: `http://127.0.0.1:8000/api`
> - Untuk **Android Emulator**: `http://10.0.2.2:8000/api`
> - Untuk **HP Android Fisik (Wi-Fi yang sama)**: `http://<IP_LAPTOP_ANDA>:8000/api`
