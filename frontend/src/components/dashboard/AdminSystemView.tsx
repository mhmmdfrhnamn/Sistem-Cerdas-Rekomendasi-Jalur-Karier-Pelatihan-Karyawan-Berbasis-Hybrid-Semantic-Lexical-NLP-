import React from 'react';
import {
  Briefcase,
  GraduationCap,
  Sliders,
  ShieldCheck,
  Database,
  ArrowRight,
  Cpu,
} from 'lucide-react';

interface AdminSystemViewProps {
  stats: any;
  onNavigateTab?: (tab: string) => void;
}

export const AdminSystemView: React.FC<AdminSystemViewProps> = ({ stats, onNavigateTab }) => {
  return (
    <div className="space-y-6">
      {/* Admin Control Banner */}
      <div className="p-6 rounded-xl bg-slate-900 text-white border border-slate-800 shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[11px] font-semibold border border-purple-500/30 mb-2">
            <Cpu className="w-3.5 h-3.5" />
            <span>Pusat Kendali Admin Sistem</span>
          </div>
          <h2 className="text-xl font-bold font-heading text-white">
            Kelola Data Jabatan, Katalog Kursus & Kamus Kata Kunci Skill
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl">
            Seluruh perubahan data yang Anda lakukan di sini akan langsung berlaku secara otomatis di aplikasi Web maupun aplikasi Mobile Flutter.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs font-mono text-emerald-400 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Server & Database Aktif
          </span>
        </div>
      </div>

      {/* 3 Main Admin Management Cards (Direct Action Shortcuts) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Briefcase className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 font-heading">
              1. Standar Posisi Jabatan ({stats.total_job_roles || 16} Posisi)
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Tambah posisi pekerjaan baru, ubah deskripsi jabatan, atau perbarui daftar keahlian wajib untuk masing-masing jabatan.
            </p>
          </div>
          <button
            onClick={() => onNavigateTab && onNavigateTab('roles')}
            className="w-full py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>Kelola Posisi Jabatan</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Sliders className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 font-heading">
              2. Kamus Kata Kunci Skill ({stats.total_taxonomy_terms || 51} Skill)
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Atur daftar nama keahlian beserta variasi singkatannya agar CV kandidat tetap terbaca akurat meskipun memakai istilah berbeda.
            </p>
          </div>
          <button
            onClick={() => onNavigateTab && onNavigateTab('taxonomy')}
            className="w-full py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>Kelola Kamus Skill</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 font-heading">
              3. Katalog Kursus Pelatihan ({stats.total_courses || 36} Modul)
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Kelola daftar kursus online gratis (Dicoding, Coursera, freeCodeCamp) yang direkomendasikan saat kandidat kekurangan skill tertentu.
            </p>
          </div>
          <button
            onClick={() => onNavigateTab && onNavigateTab('courses')}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>Kelola Katalog Kursus</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* System Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle flex items-start gap-3">
          <div className="p-2.5 rounded-lg bg-sky-50 text-sky-600">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900">Penyimpanan Database</div>
            <div className="text-xs text-slate-500 mt-0.5">
              SQLite Relasional Aktif ({stats.total_evaluations_run || 4} Riwayat Analisis Tersimpan)
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle flex items-start gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900">Perlindungan Privasi CV</div>
            <div className="text-xs text-slate-500 mt-0.5">
              Sensor otomatis Nomor Telepon, Email, dan NIK pada setiap berkas PDF
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle flex items-start gap-3">
          <div className="p-2.5 rounded-lg bg-purple-50 text-purple-600">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900">Mesin Pencocokan Cerdas</div>
            <div className="text-xs text-slate-500 mt-0.5">
              Kombinasi Keahlian Wajib & Kemiripan Pengalaman (Kecepatan &le; 0.05 detik)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
