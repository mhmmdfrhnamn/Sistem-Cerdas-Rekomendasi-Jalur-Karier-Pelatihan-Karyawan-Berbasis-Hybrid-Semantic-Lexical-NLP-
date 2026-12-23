import React from 'react';
import { ArrowLeft, ShieldCheck, FileText, Lock, Trash2 } from 'lucide-react';
import { SparkAsterisk } from '../components/common/SparkDecor';

interface LegalPageProps {
  section: 'privacy' | 'terms';
  onBack: () => void;
  onSwitchSection: (next: 'privacy' | 'terms') => void;
}

export const LegalPage: React.FC<LegalPageProps> = ({
  section,
  onBack,
  onSwitchSection,
}) => {
  const isPrivacy = section === 'privacy';

  return (
    <div className="min-h-screen bg-[#F4F6F5] text-[#0B130F] flex flex-col">
      <header className="sticky top-0 z-30 bg-[#F4F6F5]/90 backdrop-blur-md border-b border-[#E9EFEF]">
        <div className="max-w-4xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-bold text-[#072F1F] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali</span>
          </button>

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-[9px] bg-[#072F1F] flex items-center justify-center">
              <SparkAsterisk className="w-3.5 h-3.5" color="#B4F105" />
            </div>
            <span className="text-sm font-bold text-[#051C12] tracking-[-0.02em]">Talenta</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSwitchSection('privacy')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                isPrivacy
                  ? 'bg-[#072F1F] text-white'
                  : 'bg-white text-[#6C7E75] border border-[#E9EFEF]'
              }`}
            >
              Privasi
            </button>
            <button
              type="button"
              onClick={() => onSwitchSection('terms')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                !isPrivacy
                  ? 'bg-[#072F1F] text-white'
                  : 'bg-white text-[#6C7E75] border border-[#E9EFEF]'
              }`}
            >
              Ketentuan
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl w-full mx-auto px-5 py-10 flex-1">
        <div className="spark-card p-7 sm:p-10 space-y-6">
          <div className="border-b border-[#E9EFEF] pb-5">
            <span className="spark-badge spark-badge-success mb-3">
              {isPrivacy ? <ShieldCheck className="w-3.5 h-3.5" /> : <FileText className="w-3.5 h-3.5" />}
              <span>{isPrivacy ? 'Perlindungan Data Pribadi (UU PDP)' : 'Syarat & Ketentuan Layanan'}</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#051C12]">
              {isPrivacy ? 'Kebijakan Privasi Talenta' : 'Syarat & Ketentuan Penggunaan'}
            </h1>
            <p className="text-xs text-[#6C7E75] mt-1.5">
              Terakhir diperbarui: Desember 2026
            </p>
          </div>

          {isPrivacy ? (
            <div className="space-y-5 text-sm text-[#334155] leading-relaxed">
              <section className="space-y-2">
                <h2 className="text-base font-bold text-[#051C12] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                  1. Penyensoran Data Pribadi Otomatis pada CV
                </h2>
                <p>
                  Setiap berkas CV (PDF maupun Word) yang Anda unggah diproses sementara di memori
                  server. Sebelum daftar keahlian dicocokkan dengan posisi karier, sistem secara
                  otomatis menyensor <strong>alamat email, nomor telepon, NIK 16 digit, tautan profil
                  pribadi, dan tanggal lahir</strong>. Berkas mentah CV tidak disimpan secara permanen.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-bold text-[#051C12] flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[#072F1F]" />
                  2. Data Akun &amp; Keamanan Sesi
                </h2>
                <p>
                  Kata sandi Anda disimpan menggunakan teknik pengacakan kuat (PBKDF2-SHA256) dan
                  tidak pernah disimpan dalam bentuk teks biasa. Sesi masuk dilindungi menggunakan
                  cookie aman (<em>HttpOnly</em>) serta pembatasan percobaan login berulang.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-bold text-[#051C12] flex items-center gap-2">
                  <Trash2 className="w-4 h-4 text-[#C2410C]" />
                  3. Hak Kendali &amp; Penghapusan Data Anda
                </h2>
                <p>
                  Anda memiliki kendali penuh untuk melihat atau menghapus riwayat analisis karier
                  Anda kapan saja melalui menu <strong>Riwayat Analisis</strong>, serta memperbarui
                  profil atau mengganti kata sandi melalui menu <strong>Pengaturan Profil</strong>.
                </p>
              </section>
            </div>
          ) : (
            <div className="space-y-5 text-sm text-[#334155] leading-relaxed">
              <section className="space-y-2">
                <h2 className="text-base font-bold text-[#051C12]">1. Ruang Lingkup Layanan</h2>
                <p>
                  Talenta menyediakan rekomendasi jalur karier dan saran kursus pembelajaran
                  berdasarkan kecocokan keahlian pada CV atau profil yang Anda masukkan. Hasil
                  analisis bersifat sebagai panduan pendukung keputusan dan tidak menggantikan
                  proses evaluasi rekrutmen resmi perusahaan.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-bold text-[#051C12]">2. Tanggung Jawab Pengguna</h2>
                <p>
                  Pengguna bertanggung jawab menjaga kerahasiaan kata sandi akunnya dan hanya
                  mengunggah dokumen CV milik sendiri atau dokumen yang telah memperoleh izin sah.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-bold text-[#051C12]">3. Tautan Kursus Pihak Ketiga</h2>
                <p>
                  Katalog kursus dapat menautkan ke platform pembelajaran eksternal (seperti Dicoding,
                  Coursera, HubSpot Academy, atau Google Skillshop). Ketersediaan materi di luar
                  situs Talenta mengikuti kebijakan masing-masing penyedia.
                </p>
              </section>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default LegalPage;
