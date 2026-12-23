import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FileUp,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import { SparkAsterisk } from '../components/common/SparkDecor';

interface LandingPageProps {
  onStartLogin: () => void;
  onStartRegister: () => void;
  onOpenLegal?: (section: 'privacy' | 'terms') => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartLogin,
  onStartRegister,
  onOpenLegal,
}) => {
  return (
    <div className="min-h-screen bg-[#F4F6F5] text-[#0B130F] flex flex-col">
      {/* Clean Public Navbar */}
      <header className="sticky top-0 z-40 bg-[#F4F6F5]/90 backdrop-blur-md border-b border-[#E9EFEF]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-18 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[11px] bg-[#072F1F] flex items-center justify-center shadow-spark-sm">
              <SparkAsterisk className="w-[18px] h-[18px]" color="#B4F105" />
            </div>
            <div>
              <span className="block text-[1.15rem] font-bold text-[#051C12] tracking-[-0.03em] leading-none">
                Talenta
              </span>
              <span className="block text-[10px] font-medium text-[#6C7E75] mt-0.5 leading-none">
                Pemetaan Karier
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#6C7E75]">
            <a href="#cara-kerja" className="hover:text-[#072F1F] transition-colors">
              Cara Kerja
            </a>
            <a href="#keunggulan" className="hover:text-[#072F1F] transition-colors">
              Keunggulan
            </a>
            <a href="#privasi" className="hover:text-[#072F1F] transition-colors">
              Privasi Data
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onStartLogin}
              className="spark-btn-light !py-2 !px-4 !text-xs sm:!text-sm"
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={onStartRegister}
              className="spark-btn-primary !py-2 !px-4 !text-xs sm:!text-sm"
            >
              <span>Mulai Gratis</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#B4F105]" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 sm:pt-18 sm:pb-22">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E2E8DF] text-xs font-bold text-[#072F1F] shadow-spark-sm">
              <span className="w-2 h-2 rounded-full bg-[#22C55E] spark-pulse-dot" />
              <span>Gratis untuk Pencari Kerja, Karyawan &amp; Tim HRD</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#051C12] leading-[1.12] tracking-[-0.03em]">
              Kenali Karier Paling Cocok &amp; Rencana Belajarmu dalam Hitungan Detik
            </h1>

            <p className="text-sm sm:text-base text-[#4A5D54] leading-relaxed max-w-xl">
              Cukup unggah CV atau pilih keahlianmu. Talenta membantu memetakan posisi karier yang
              paling sesuai dengan profilmu, menunjukkan keahlian yang perlu ditingkatkan, dan
              merekomendasikan kursus gratis yang tepat sasaran.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStartRegister}
                className="spark-btn-primary !py-3.5 !px-6 !text-sm shadow-spark-sm"
              >
                <FileUp className="w-4 h-4 text-[#B4F105]" />
                <span>Cek Kecocokan CV Gratis</span>
                <ArrowRight className="w-4 h-4 text-[#B4F105]" />
              </button>
              <button
                type="button"
                onClick={onStartLogin}
                className="spark-btn-light !py-3.5 !px-6 !text-sm !bg-white"
              >
                Sudah Punya Akun? Masuk
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs font-semibold text-[#6C7E75]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                Email, No. HP &amp; NIK disensor otomatis
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                Penjelasan skor transparan
              </span>
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-[#15803D]" />
                Tautan kursus gratis siap pakai
              </span>
            </div>
          </div>

          {/* Interactive-style Preview Card */}
          <div className="lg:col-span-5">
            <div className="spark-hero-card p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#B4F105]">
                    Contoh Hasil Analisis CV
                  </span>
                  <h2 className="text-base font-bold text-white mt-0.5">
                    Backend Software Engineer
                  </h2>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-extrabold text-[#B4F105] leading-none">88.4%</div>
                  <span className="text-[10px] text-[#A7F3D0] font-medium">Sangat Cocok</span>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-white/90 mb-1.5">
                    <span>Kecocokan Keahlian Wajib</span>
                    <span className="text-[#B4F105]">90%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#051C12] overflow-hidden">
                    <div className="h-full w-[90%] rounded-full bg-[#B4F105]" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold text-white/90 mb-1.5">
                    <span>Kesesuaian Pengalaman &amp; Profil</span>
                    <span className="text-[#22C55E]">86%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#051C12] overflow-hidden">
                    <div className="h-full w-[86%] rounded-full bg-[#22C55E]" />
                  </div>
                </div>
              </div>

              <div className="bg-[#051C12]/70 rounded-[16px] p-4 border border-white/10 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#879A91] font-semibold">Keahlian Sudah Dikuasai</span>
                  <span className="text-[#22C55E] font-bold">5 Cocok</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['Python', 'FastAPI', 'SQL', 'Git', 'REST API'].map((s) => (
                    <span
                      key={s}
                      className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/10 text-white"
                    >
                      ✓ {s}
                    </span>
                  ))}
                </div>
                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-[#879A91] font-semibold">Rekomendasi Belajar</span>
                  <span className="text-[#B4F105] font-bold">Docker &amp; Kubernetes →</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cara Kerja Section */}
      <section id="cara-kerja" className="py-14 bg-white border-y border-[#E9EFEF]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-[#072F1F]">
              Mudah &amp; Cepat
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#051C12] mt-1.5">
              3 Langkah Menemukan Arah Kariermu
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                num: '01',
                title: 'Unggah CV atau Pilih Keahlian',
                desc: 'Unggah file CV PDF atau ketik keahlian yang kamu miliki. Data kontak pribadimu otomatis disensor demi keamanan.',
              },
              {
                num: '02',
                title: 'Lihat 3 Rekomendasi Karier Terbaik',
                desc: 'Sistem membandingkan profilmu dengan standar posisi industri dan menampilkan skor kecocokan secara transparan.',
              },
              {
                num: '03',
                title: 'Ikuti Rencana Belajar Terarah',
                desc: 'Ketahui keahlian apa yang masih kurang dan langsung buka materi kursus gratis untuk menutup celah tersebut.',
              },
            ].map((step) => (
              <div key={step.num} className="spark-card p-6 bg-[#F4F6F5]/60">
                <span className="inline-flex w-9 h-9 rounded-[12px] bg-[#072F1F] text-[#B4F105] text-xs font-extrabold items-center justify-center mb-4">
                  {step.num}
                </span>
                <h3 className="text-base font-bold text-[#051C12] mb-2">{step.title}</h3>
                <p className="text-xs sm:text-sm text-[#4A5D54] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Keunggulan & Privasi */}
      <section id="keunggulan" className="py-14">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Target,
                title: 'Penilaian Objektif',
                desc: 'Menggabungkan kecocokan keahlian wajib dan kesesuaian konteks pengalaman secara adil.',
              },
              {
                icon: ShieldCheck,
                title: 'Privasi Terlindungi',
                desc: 'Email, Nomor HP, dan NIK pada CV disensor otomatis sebelum diproses dan file mentah tidak disimpan.',
              },
              {
                icon: TrendingUp,
                title: 'Rencana Belajar Jelas',
                desc: 'Setiap kekurangan keahlian langsung dipasangkan dengan kursus relevan yang bisa dicetak.',
              },
              {
                icon: Users,
                title: 'Siap untuk Tim HRD',
                desc: 'Dilengkapi dasbor HRD untuk memantau kesiapan tim dan prioritas pelatihan perusahaan.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="spark-card p-6">
                  <div className="w-10 h-10 rounded-[12px] bg-[#072F1F] text-[#B4F105] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-[#051C12] mb-1.5">{item.title}</h3>
                  <p className="text-xs text-[#4A5D54] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Privacy & CTA Banner */}
          <div
            id="privasi"
            className="mt-10 spark-promo-card p-7 sm:p-9 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
          >
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#072F1F]">
                <Sparkles className="w-4 h-4" />
                <span>Siap Memetakan Langkah Karier Berikutnya?</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#051C12]">
                Buat akun gratis sekarang dan cek kecocokan CV-mu dalam 1 menit.
              </h3>
            </div>
            <button
              type="button"
              onClick={onStartRegister}
              className="spark-btn-primary !py-3.5 !px-6 !text-sm flex-shrink-0"
            >
              <span>Daftar &amp; Mulai Gratis</span>
              <ArrowRight className="w-4 h-4 text-[#B4F105]" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-6 border-t border-[#E9EFEF] bg-white">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6C7E75]">
          <div className="flex items-center gap-2 font-semibold text-[#051C12]">
            <SparkAsterisk className="w-4 h-4" color="#072F1F" />
            <span>Talenta — Platform Pemetaan Karier &amp; Pelatihan</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onOpenLegal?.('privacy')}
              className="hover:text-[#072F1F] font-semibold cursor-pointer"
            >
              Kebijakan Privasi
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal?.('terms')}
              className="hover:text-[#072F1F] font-semibold cursor-pointer"
            >
              Syarat &amp; Ketentuan
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
