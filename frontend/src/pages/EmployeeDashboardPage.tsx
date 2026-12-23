import React from 'react';
import {
  FileUp,
  CheckCircle2,
  Briefcase,
  GraduationCap,
  Layers,
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { AnalysisHistoryItem, JobRole, UserProfile } from '../types';
import { SparkAsterisk } from '../components/common/SparkDecor';

export interface DemoPresetItem {
  label: string;
  name: string;
  skills: string[];
}

interface EmployeeDashboardPageProps {
  currentUser: UserProfile;
  roles: JobRole[];
  totalRolesCount: number;
  totalCoursesCount: number;
  totalTaxCount: number;
  historyCount: number;
  latestHistory?: AnalysisHistoryItem | null;
  learningProgress?: { in_progress: number; completed: number };
  defaultPreset: DemoPresetItem;
  onNavigateTab: (tab: string) => void;
  onRunPreset: (preset: DemoPresetItem) => void;
}

export const EmployeeDashboardPage: React.FC<EmployeeDashboardPageProps> = ({
  currentUser,
  roles,
  totalRolesCount,
  totalCoursesCount,
  totalTaxCount,
  historyCount,
  latestHistory,
  learningProgress = { in_progress: 0, completed: 0 },
  defaultPreset,
  onNavigateTab,
  onRunPreset,
}) => {
  return (
    <div className="space-y-6">
      {/* FULL-WIDTH SPARK WELCOME HERO BANNER */}
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#051C12] via-[#072F1F] to-[#0C3B28] text-white p-7 sm:p-9 shadow-spark-lg border border-white/10 group">
        <SparkAsterisk className="w-[220px] h-[220px] absolute -bottom-16 -right-12 rotate-12 opacity-15 transition-transform duration-700 group-hover:rotate-45 pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/10 text-xs font-bold text-[#B4F105]">
              <span className="w-2 h-2 rounded-full bg-[#B4F105] spark-pulse-dot" />
              <span>Talenta &bull; Pemetaan Karier &amp; Pelatihan</span>
            </div>

            <h2 className="text-2xl sm:text-[1.85rem] font-extrabold text-white leading-[1.2] tracking-tight">
              Temukan Karier Paling Cocok &amp; Tutup Celah Keahlian Anda Secara Cerdas
            </h2>

            <p className="text-sm text-[#C7D6CE] leading-relaxed max-w-2xl">
              Halo, <strong className="text-white">{currentUser.full_name}</strong>. Platform ini
              membantu membaca CV PDF Anda secara otomatis untuk merekomendasikan 3 posisi
              karier paling sesuai, memetakan keahlian yang masih perlu ditingkatkan, dan memberikan
              kursus gratis yang tepat sasaran.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigateTab('analysis')}
                className="spark-btn-lime !py-3 !px-5 !text-sm shadow-spark-lime"
              >
                <FileUp className="w-4 h-4" />
                <span>Mulai Cek Kecocokan CV</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  onNavigateTab('analysis');
                  onRunPreset(defaultPreset);
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-[14px] bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-bold transition-all cursor-pointer"
              >
                <Zap className="w-4 h-4 text-[#B4F105]" />
                <span>Coba Simulasi 1-Klik</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-[#879A91] font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#B4F105]" />
                Email, HP &amp; NIK disensor otomatis
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
                Hasil instan &le; 1 detik
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#051C12]/65 backdrop-blur-sm border border-white/10 rounded-[20px] p-5 space-y-3.5">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#B4F105]">
                Cara Kerja Dalam 3 Langkah
              </span>
              <span className="text-[11px] font-semibold text-[#879A91]">
                Mudah &amp; Transparan
              </span>
            </div>

            <div className="flex items-start gap-3">
              <span className="w-7 h-7 rounded-[10px] bg-[#B4F105] text-[#051C12] text-xs font-extrabold flex items-center justify-center flex-shrink-0 mt-0.5">
                01
              </span>
              <div>
                <div className="text-xs font-extrabold text-white">
                  Unggah CV PDF atau Pilih Sampel
                </div>
                <p className="text-[11px] text-[#879A91] mt-0.5 leading-relaxed">
                  Sistem membaca seluruh keahlian dari CV Anda dan melindungi privasi data kontak
                  pribadi.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="w-7 h-7 rounded-[10px] bg-[#1A3E30] text-[#B4F105] border border-[#B4F105]/30 text-xs font-extrabold flex items-center justify-center flex-shrink-0 mt-0.5">
                02
              </span>
              <div>
                <div className="text-xs font-extrabold text-white">
                  Cek &amp; Sesuaikan Keahlian Anda
                </div>
                <p className="text-[11px] text-[#879A91] mt-0.5 leading-relaxed">
                  Tambahkan skill baru secara interaktif dan atur prioritas penilaian karier.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="w-7 h-7 rounded-[10px] bg-[#1A3E30] text-[#B4F105] border border-[#B4F105]/30 text-xs font-extrabold flex items-center justify-center flex-shrink-0 mt-0.5">
                03
              </span>
              <div>
                <div className="text-xs font-extrabold text-white">
                  Lihat Top-3 Karier &amp; Rencana Belajar
                </div>
                <p className="text-[11px] text-[#879A91] mt-0.5 leading-relaxed">
                  Dapatkan skor kecocokan, grafik keahlian, kursus gratis &amp; rencana belajar siap
                  cetak.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PERSONAL CAREER PROGRESS ROW (Consumer-First) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div
          onClick={() => onNavigateTab(latestHistory ? 'history' : 'analysis')}
          className="spark-card p-6 flex flex-col justify-between cursor-pointer hover:border-[#072F1F]/30 transition-all"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[0.875rem] font-semibold text-[#6C7E75]">
                Kecocokan Karier Terakhir
              </span>
              <div className="w-9 h-9 rounded-[12px] bg-[#F4F6F5] text-[#072F1F] flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            {latestHistory ? (
              <>
                <div className="text-[2rem] font-extrabold text-[#0B130F] tracking-tight leading-none mb-2">
                  {Math.round(latestHistory.overall_match_score)}%
                </div>
                <div className="inline-flex items-center gap-1 text-xs font-bold text-[#15803D] truncate max-w-full">
                  <ArrowUpRight className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">{latestHistory.top_role_title}</span>
                </div>
              </>
            ) : (
              <>
                <div className="text-lg font-extrabold text-[#0B130F] leading-snug mb-1.5">
                  Belum Ada Analisis
                </div>
                <div className="inline-flex items-center gap-1 text-xs font-bold text-[#072F1F]">
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#22C55E]" />
                  <span>Unggah CV pertamamu sekarang</span>
                </div>
              </>
            )}
          </div>
          <div className="mt-4 pt-3.5 border-t border-[#E9EFEF]">
            <div className="h-2 w-full rounded-full bg-[#F4F6F5] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#B4F105] transition-all duration-500"
                style={{ width: `${latestHistory ? Math.min(100, latestHistory.overall_match_score) : 15}%` }}
              />
            </div>
          </div>
        </div>

        <div
          onClick={() => onNavigateTab('courses')}
          className="spark-card p-6 flex flex-col justify-between cursor-pointer hover:border-[#072F1F]/30 transition-all"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[0.875rem] font-semibold text-[#6C7E75]">
                Progres Belajar Anda
              </span>
              <div className="w-9 h-9 rounded-[12px] bg-[#F4F6F5] text-[#072F1F] flex items-center justify-center">
                <GraduationCap className="w-4 h-4" />
              </div>
            </div>
            <div className="text-[2rem] font-extrabold text-[#0B130F] tracking-tight leading-none mb-2">
              {learningProgress.completed}{' '}
              <span className="text-sm font-bold text-[#6C7E75]">Selesai</span>
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-bold text-[#072F1F]">
              <ArrowUpRight className="w-3.5 h-3.5 text-[#22C55E]" />
              <span>
                {learningProgress.in_progress > 0
                  ? `${learningProgress.in_progress} sedang dipelajari • ${totalCoursesCount} total materi`
                  : `Pilih dari ${totalCoursesCount} kursus gratis`}
              </span>
            </div>
          </div>
          <div className="mt-4 pt-3.5 border-t border-[#E9EFEF]">
            <div className="h-2 w-full rounded-full bg-[#F4F6F5] overflow-hidden">
              <div className="h-full w-[74%] rounded-full bg-[#072F1F]" />
            </div>
          </div>
        </div>

        <div
          onClick={() => onNavigateTab('history')}
          className="spark-card p-6 flex flex-col justify-between cursor-pointer hover:border-[#072F1F]/30 transition-all"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[0.875rem] font-semibold text-[#6C7E75]">
                Riwayat Evaluasi Anda
              </span>
              <div className="w-9 h-9 rounded-[12px] bg-[#F4F6F5] text-[#072F1F] flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <div className="text-[2rem] font-extrabold text-[#0B130F] tracking-tight leading-none mb-2">
              {historyCount}{' '}
              <span className="text-sm font-bold text-[#6C7E75]">Catatan</span>
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-bold text-[#6C7E75]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E]" />
              <span>Pantau perkembangan skormu kapan saja</span>
            </div>
          </div>
          <div className="mt-4 pt-3.5 border-t border-[#E9EFEF]">
            <div className="h-2 w-full rounded-full bg-[#F4F6F5] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#B4F105]"
                style={{ width: `${Math.min(100, Math.max(20, historyCount * 20))}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* MAIN ASYMMETRIC SPARK GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 spark-card p-7">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-[1.1rem] font-extrabold text-[#0B130F]">
                Pilihan Jalur Karier Populer
              </h2>
              <p className="text-xs text-[#6C7E75] mt-0.5">
                Klik Eksplorasi Karier untuk melihat seluruh {totalRolesCount} posisi lengkap
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('career-path')}
              className="spark-btn-light !py-2 !px-3.5 !text-xs"
            >
              Lihat Semua &rarr;
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {roles.slice(0, 6).map((role) => (
              <div
                key={role.id}
                onClick={() => onNavigateTab('career-path')}
                className="flex items-center justify-between gap-3 p-4 rounded-[16px] bg-[#F4F6F5] hover:bg-[#051C12]/[0.06] transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-[#051C12] text-[#B4F105] flex items-center justify-center flex-shrink-0">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#0B130F] truncate">{role.title}</div>
                    <div className="text-xs text-[#6C7E75] truncate">
                      {role.division} &bull; {role.career_level}
                    </div>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-xs font-extrabold text-[#072F1F]">
                    {role.required_skills.length} Skill
                  </div>
                  <div className="text-[10px] font-semibold text-[#6C7E75]">Wajib</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-4 flex flex-col gap-6">
          <div className="spark-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[1rem] font-extrabold text-[#0B130F]">Langkah Cepat Anda</h3>
              <Layers className="w-4 h-4 text-[#072F1F]" />
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => onNavigateTab('analysis')}
                className="w-full flex items-center justify-between p-3.5 rounded-[14px] bg-[#F4F6F5] hover:bg-[#E2E8DF] text-left transition-colors cursor-pointer"
              >
                <div>
                  <div className="text-xs font-bold text-[#0B130F]">Cek Kecocokan CV Baru</div>
                  <div className="text-[11px] text-[#6C7E75]">Unggah PDF atau isi keahlian</div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#072F1F]" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('career-path')}
                className="w-full flex items-center justify-between p-3.5 rounded-[14px] bg-[#F4F6F5] hover:bg-[#E2E8DF] text-left transition-colors cursor-pointer"
              >
                <div>
                  <div className="text-xs font-bold text-[#0B130F]">Jelajahi {totalRolesCount} Jalur Karier</div>
                  <div className="text-[11px] text-[#6C7E75]">Lihat keahlian wajib tiap posisi</div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#072F1F]" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('courses')}
                className="w-full flex items-center justify-between p-3.5 rounded-[14px] bg-[#F4F6F5] hover:bg-[#E2E8DF] text-left transition-colors cursor-pointer"
              >
                <div>
                  <div className="text-xs font-bold text-[#0B130F]">Buka Katalog Kursus Gratis</div>
                  <div className="text-[11px] text-[#6C7E75]">{totalCoursesCount} materi belajar pilihan</div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#072F1F]" />
              </button>
            </div>
          </div>

          <div className="spark-promo-card p-7 flex flex-col justify-between min-h-[240px] flex-1">
            <SparkAsterisk className="w-[140px] h-[140px] absolute -bottom-5 -right-5 opacity-95 pointer-events-none" />

            <div className="relative z-10 max-w-[85%]">
              <h3 className="text-[1.35rem] font-extrabold text-[#051C12] leading-snug mb-2">
                Tingkatkan kesiapan karier Anda ke level berikutnya.
              </h3>
              <p className="text-xs font-medium text-[#072F1F]/80 leading-relaxed">
                Coba langsung simulasi kecocokan CV 1-klik dan dapatkan rencana belajar siap
                cetak.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                onNavigateTab('analysis');
                onRunPreset(defaultPreset);
              }}
              className="relative z-10 mt-6 w-full bg-[#051C12] hover:bg-black text-white font-bold text-xs py-3.5 px-5 rounded-full transition-all cursor-pointer"
            >
              Coba Simulasi 1-Klik Sekarang
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboardPage;
