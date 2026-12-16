import React from 'react';
import {
  Briefcase,
  GraduationCap,
  Sliders,
  Users,
  ShieldCheck,
  Database,
  ArrowRight,
  Cpu,
} from 'lucide-react';
import { SparkAsterisk } from '../common/SparkDecor';

interface AdminSystemViewProps {
  stats: any;
  onNavigateTab?: (tab: string) => void;
}

export const AdminSystemView: React.FC<AdminSystemViewProps> = ({ stats, onNavigateTab }) => {
  const nlpEngine = stats?.nlp_engine;
  const roleCache = stats?.role_vector_cache;
  const isNeuralActive = Boolean(nlpEngine?.is_neural);
  const nlpBadgeLabel = nlpEngine
    ? isNeuralActive
      ? 'Neural SBERT'
      : 'TF-IDF Cached'
    : 'Memeriksa...';
  const nlpModelLabel =
    nlpEngine?.model_type || 'Hybrid Semantic-Lexical NLP (Menunggu sinkronisasi)';
  const cacheSummary = roleCache
    ? roleCache.is_warm
      ? `Cache Vektor: ${roleCache.cached_roles_count} role • ${roleCache.hits} hit (v${roleCache.version})`
      : 'Cache Vektor: Siap (cold, dibangun saat inferensi pertama)'
    : 'Thread-safe cached inference';

  return (
    <div className="space-y-6">
      {/* Dark Forest Executive Control Banner */}
      <div className="spark-hero-card p-7 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 group">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-bold mb-3.5">
            <span className="w-2 h-2 rounded-full bg-[#B4F105] spark-pulse-dot" />
            Pusat Kendali Admin Sistem
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            Kelola Master Jabatan, Kamus Sinonim &amp; Katalog Pelatihan
          </h2>
          <p className="text-xs sm:text-sm text-[#879A91] mt-2 leading-relaxed">
            Seluruh perubahan master data yang Anda simpan di sini otomatis tersinkronisasi ke
            aplikasi Web React dan Mobile Flutter melalui satu REST API FastAPI.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2.5 bg-[#051C12]/80 border border-white/10 px-4 py-2.5 rounded-full text-xs font-bold text-[#B4F105] whitespace-nowrap">
          <span className="w-2 h-2 rounded-full bg-[#22C55E] spark-pulse-dot" />
          <span>Server FastAPI &amp; SQLite Aktif</span>
        </div>

        <SparkAsterisk className="w-40 h-40 absolute -bottom-10 -right-8 rotate-12 opacity-90 transition-transform duration-500 group-hover:rotate-45 pointer-events-none" />
      </div>

      {/* 4 Primary Management Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <div className="spark-card p-7 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-[16px] bg-[#051C12] text-[#B4F105] flex items-center justify-center">
                <Briefcase className="w-5 h-5" />
              </div>
              <span className="spark-badge spark-badge-forest">
                {stats?.total_job_roles ?? 0} Posisi
              </span>
            </div>
            <h3 className="text-[1.08rem] font-extrabold text-[#0B130F]">
              Standar Posisi Jabatan
            </h3>
            <p className="text-xs text-[#6C7E75] leading-relaxed">
              Tambah posisi pekerjaan baru, perbarui deskripsi jabatan, atau sesuaikan daftar
              keahlian wajib yang menjadi acuan mesin pencocokan karier.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab && onNavigateTab('roles')}
            className="spark-btn-primary w-full"
          >
            <span>Kelola Posisi Jabatan</span>
            <ArrowRight className="w-4 h-4 text-[#B4F105]" />
          </button>
        </div>

        <div className="spark-card p-7 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-[16px] bg-[#072F1F] text-[#B4F105] flex items-center justify-center">
                <Sliders className="w-5 h-5" />
              </div>
              <span className="spark-badge spark-badge-forest">
                {stats?.total_taxonomy_terms ?? 0} Skill
              </span>
            </div>
            <h3 className="text-[1.08rem] font-extrabold text-[#0B130F]">
              Kamus Kata Kunci &amp; Sinonim
            </h3>
            <p className="text-xs text-[#6C7E75] leading-relaxed">
              Kelola daftar istilah standar keahlian beserta variasi singkatannya agar CV kandidat
              tetap terbaca presisi tanpa perlu mengubah kode program.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab && onNavigateTab('taxonomy')}
            className="spark-btn-lime w-full"
          >
            <span>Kelola Kamus Skill</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="spark-card p-7 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-[16px] bg-[#E2E8DF] text-[#051C12] flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="spark-badge spark-badge-success">
                {stats?.total_courses ?? 0} Modul
              </span>
            </div>
            <h3 className="text-[1.08rem] font-extrabold text-[#0B130F]">
              Katalog Kursus Pelatihan
            </h3>
            <p className="text-xs text-[#6C7E75] leading-relaxed">
              Kurasi materi pelatihan online gratis (Dicoding, Coursera, freeCodeCamp) yang otomatis
              direkomendasikan saat kandidat memiliki skill gap.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab && onNavigateTab('courses')}
            className="spark-btn-primary w-full"
          >
            <span>Kelola Katalog Kursus</span>
            <ArrowRight className="w-4 h-4 text-[#B4F105]" />
          </button>
        </div>

        <div className="spark-card p-7 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-[16px] bg-[#051C12] text-[#B4F105] flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <span className="spark-badge spark-badge-forest">
                {stats?.total_users ?? 0} Akun
              </span>
            </div>
            <h3 className="text-[1.08rem] font-extrabold text-[#0B130F]">
              Manajemen Pengguna &amp; RBAC
            </h3>
            <p className="text-xs text-[#6C7E75] leading-relaxed">
              Buat akun resmi Manajer HRD, Admin, atau Karyawan serta atur hak akses peran RBAC
              secara terpusat.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab && onNavigateTab('users')}
            className="spark-btn-lime w-full"
          >
            <span>Kelola Pengguna</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Infrastructure & AI Engine Health Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="spark-card p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-[#F4F6F5] text-[#072F1F] flex items-center justify-center flex-shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-extrabold text-[#0B130F]">Database SQLite 3NF</div>
            <div className="text-[11px] text-[#6C7E75] mt-0.5">
              {stats?.total_evaluations_run ?? 0} riwayat analisis tersimpan &amp; terverifikasi
            </div>
          </div>
        </div>

        <div className="spark-card p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-extrabold text-[#0B130F]">Privasi PII &amp; RBAC Aktif</div>
            <div className="text-[11px] text-[#6C7E75] mt-0.5">
              PBKDF2-SHA256 100k iterasi + sensor otomatis Email, HP &amp; NIK
            </div>
          </div>
        </div>

        <div className="spark-card p-5 flex items-center gap-4">
          <div
            className={`w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 ${
              isNeuralActive ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#E2E8DF] text-[#051C12]'
            }`}
          >
            <Cpu className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-extrabold text-[#0B130F] truncate">
                Hybrid NLP Engine
              </div>
              <span
                className={`spark-badge !text-[10px] !py-0.5 !px-2 ${
                  isNeuralActive ? 'spark-badge-success' : 'spark-badge-warning'
                }`}
              >
                {nlpBadgeLabel}
              </span>
            </div>
            <div className="text-[11px] text-[#6C7E75] mt-0.5 truncate" title={nlpModelLabel}>
              {nlpModelLabel}
            </div>
            <div className="text-[10.5px] font-semibold text-[#072F1F] mt-0.5 truncate">
              {cacheSummary}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
