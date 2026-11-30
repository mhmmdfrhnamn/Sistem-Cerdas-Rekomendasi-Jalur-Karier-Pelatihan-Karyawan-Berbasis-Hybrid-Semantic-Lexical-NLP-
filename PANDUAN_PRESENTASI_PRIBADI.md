# PANDUAN PRIBADI: ALUR PRESENTASI & DEMO LANGSUNG DI DEPAN DOSEN
*(Dokumen Catatan Internal Mahasiswa — Dipisahkan dari Dokumen Blueprint Resmi)*

---

## Urutan Demonstrasi Presentasi (Durasi Ideal: 5–7 Menit)

### 1. Menit 1 — Pembukaan & Keunggulan Arsitektur Omnichannel
- Sampaikan bahwa proyek **TALENTA Architect v2.0** dibangun sebagai ekosistem multi-platform yang utuh:
  1. **Desain UI/UX Google Stitch** dengan prinsip *Zero-Learning-Curve UX*.
  2. **Aplikasi Web (React 18 + TypeScript + Tailwind CSS)**.
  3. **Aplikasi Mobile (Flutter 3 Android/iOS)**.
  4. **Backend REST API (FastAPI + SQLite 3NF + Hybrid Semantic-Lexical NLP Engine)**.

### 2. Menit 2 — Demo Autentikasi & Prinsip *Zero-Learning-Curve UX*
- Buka halaman Login Web atau Mobile Flutter.
- Tunjukkan bahwa sistem mendukung autentikasi standar (dengan pengamanan **Salted PBKDF2-HMAC-SHA256 100.000 iterasi** berstandar OWASP) sekaligus menyediakan **Mode Demo 1-Klik** untuk 3 aktor (*Kandidat/Karyawan*, *Manajer HRD*, dan *Admin Sistem*).
- Tekankan bagaimana seluruh jargon NLP di belakang layar telah diterjemahkan menjadi bahasa yang langsung dipahami pengguna awam tanpa panduan.

### 3. Menit 3–4 — Demo Portal Kandidat (3 Langkah Mudah & Explainable AI)
- Masuk sebagai **Kandidat (Andi Pratama)**.
- Klik **1-Klik Sampel Profil** atau unggah berkas `backend/tests/sample_resume_andi.pdf`.
- Tunjukkan lencana **Privasi Aman: Email, Nomor HP & NIK Disensor Otomatis**.
- Pada **Langkah 2 (Editor Keahlian Interaktif)**, tambahkan 1 skill baru secara langsung (misalnya `Redis` atau `Kubernetes`), lalu klik **"Lihat Rekomendasi Karier Saya"** dan perlihatkan bagaimana skor kecocokan naik secara *real-time*.
- Tunjukkan **3 Pilihan Gaya Pencocokan Karier** (*Fokus Pengalaman* $\alpha=0,35$, *Seimbang* $\alpha=0,60$, *Syarat Teknis Ketat* $\alpha=0,85$), buka akordeon **"Lihat Cara AI Menghitung Skor Ini"**, perlihatkan **Grafik Radar Kompetensi 6 Sumbu**, dan klik tombol **Cetak / Unduh Rencana Belajar (IDP)**.

### 4. Menit 5–6 — Demo Portal Manajer HRD & Full CRUD Admin Sistem
- Gunakan *Role Switcher* untuk beralih ke **Manajer HRD**:
  - Tunjukkan **Grafik Keahlian yang Paling Banyak Belum Dikuasai Tim** dan **Tabel Riwayat Evaluasi Kandidat** yang ditarik langsung (*real-time*) dari database SQLite.
- Beralih ke **Admin Sistem**:
  - Tunjukkan fitur **Full CRUD Master Posisi Jabatan**, **Full CRUD Katalog Kursus**, dan **Full CRUD Kamus Kata Kunci & Sinonim Skill** (ketika Admin menambahkan variasi singkatan skill baru, mesin ekstraksi PDF langsung mengenalinya tanpa perlu mengubah kode program).
