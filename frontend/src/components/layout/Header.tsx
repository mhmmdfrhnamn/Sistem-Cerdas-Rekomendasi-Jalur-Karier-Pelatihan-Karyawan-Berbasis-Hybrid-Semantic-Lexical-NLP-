import React from 'react';
import { UserProfile, UserRole } from '../../types';
import { ShieldCheck, LogOut } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  currentRole: UserRole;
  currentUser: UserProfile | null;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  currentRole,
  currentUser,
  onLogout,
}) => {
  const getPageInfo = () => {
    switch (activeTab) {
      case 'dashboard':
        return {
          title: 'Beranda & Ringkasan Karier',
          subtitle: 'Lihat ringkasan peluang jabatan, rekomendasi pelatihan, dan kesiapan keahlian',
        };
      case 'analysis':
        return {
          title: 'Cek Kecocokan CV & Rekomendasi Karier',
          subtitle:
            'Ikuti 3 langkah mudah: Unggah CV PDF -> Sesuaikan Keahlian Anda -> Lihat Rekomendasi Karier & Kursus',
        };
      case 'career-path':
        return {
          title: 'Eksplorasi Jalur Karier & Standar Jabatan',
          subtitle: 'Temukan posisi karier impian beserta daftar keahlian wajib yang dibutuhkan industri',
        };
      case 'courses':
        return {
          title: 'Katalog Kursus & Pelatihan Gratis',
          subtitle: 'Kumpulan materi belajar terkurasi untuk menutup kekurangan keahlian Anda',
        };
      case 'history':
        return {
          title: 'Riwayat Analisis Karier Saya',
          subtitle: 'Daftar pengecekan CV dan simulasi keahlian yang pernah Anda lakukan',
        };
      case 'roles':
        return {
          title: 'Kelola Daftar Posisi Jabatan (Admin & HRD)',
          subtitle: 'Tambah, ubah, atau hapus standar posisi jabatan dan syarat keahliannya',
        };
      case 'taxonomy':
        return {
          title: 'Kelola Kamus Kata Kunci & Sinonim Skill',
          subtitle: 'Atur daftar keahlian utama beserta variasi kata yang dikenali otomatis dari CV',
        };
      default:
        return { title: 'Talenta Architect v2.0', subtitle: 'Asisten Karier & Pelatihan Cerdas' };
    }
  };

  const getRoleBadge = () => {
    switch (currentRole) {
      case 'hrd':
        return {
          badge: 'Mode Manajer HRD',
          badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        };
      case 'admin':
        return {
          badge: 'Mode Admin Sistem',
          badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
        };
      default:
        return {
          badge: 'Mode Kandidat / Karyawan',
          badgeColor: 'bg-sky-50 text-sky-700 border-sky-200',
        };
    }
  };

  const info = getPageInfo();
  const roleBadge = getRoleBadge();
  const displayName = currentUser?.full_name || 'Andi Pratama';
  const displayTitle = currentUser?.current_title || 'Kandidat / Karyawan';

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20">
      <div>
        <h1 className="text-base font-bold text-slate-900 font-heading tracking-tight leading-tight">
          {info.title}
        </h1>
        <p className="text-xs text-slate-500 hidden sm:block">{info.subtitle}</p>
      </div>

      <div className="flex items-center gap-3">
        {/* Role Badge */}
        <div
          className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${roleBadge.badgeColor}`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{roleBadge.badge}</span>
        </div>

        {/* Profile Card */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-700 font-bold text-xs shadow-sm">
            {displayName.charAt(0)}
          </div>
          <div className="text-left hidden lg:block">
            <div className="text-xs font-semibold text-slate-900 leading-tight">{displayName}</div>
            <div className="text-[10px] text-slate-500">{displayTitle}</div>
          </div>
          <button
            onClick={onLogout}
            title="Ganti Akun / Keluar"
            className="ml-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 text-[11px] font-medium border border-slate-200 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <LogOut className="w-3 h-3" />
            <span className="hidden sm:inline">Ganti Akun</span>
          </button>
        </div>
      </div>
    </header>
  );
};
