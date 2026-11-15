import React from 'react';
import { UserRole } from '../../types';
import { User, Bell, Search, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  currentRole: UserRole;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, currentRole }) => {
  const getPageInfo = () => {
    switch (activeTab) {
      case 'dashboard':
        return { title: 'Ringkasan Eksekutif & Statistik', subtitle: 'Distribusi kompetensi, tren skill-gap organisasi, dan performa inferensi' };
      case 'analysis':
        return { title: 'Evaluasi Resume & Analisis Gap', subtitle: 'Ekstraksi otomatis teks PDF, sensor data pribadi (PII), dan pemetaan keahlian' };
      case 'career-path':
        return { title: 'Peta Rekomendasi Jalur Karir', subtitle: 'Perankingan 3 posisi paling relevan dengan radar visualisasi keselarasan kompetensi' };
      case 'courses':
        return { title: 'Katalog Pelatihan Terkurasi', subtitle: 'Rekomendasi modul peningkatan keahlian (upskilling/reskilling) penutup celah skill' };
      case 'roles':
        return { title: 'Master Standar Posisi Jabatan', subtitle: 'Katalog acuan kualifikasi keahlian wajib tiap posisi industri teknologi dan bisnis' };
      case 'taxonomy':
        return { title: 'Kamus Taksonomi Keahlian NLP', subtitle: 'Daftar istilah kanonikal dan aturan normalisasi sinonim pada pipeline ekstraksi' };
      default:
        return { title: 'Sistem Informasi Cerdas', subtitle: 'Talenta Architect v2.0' };
    }
  };

  const getProfileByRole = () => {
    switch (currentRole) {
      case 'hrd':
        return { name: 'Siti Nurhaliza, M.Psi', title: 'People & L&D Lead', badge: 'HR Specialist', badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
      case 'admin':
        return { name: 'Super Administrator', title: 'AI & System Architect', badge: 'System Admin', badgeColor: 'bg-purple-50 text-purple-700 border-purple-200' };
      default:
        return { name: 'Rizky Pratama', title: 'Kandidat / Karyawan', badge: 'User Mode', badgeColor: 'bg-sky-50 text-sky-700 border-sky-200' };
    }
  };

  const info = getPageInfo();
  const profile = getProfileByRole();

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20">
      <div>
        <h1 className="text-base font-bold text-slate-900 font-heading tracking-tight leading-tight">
          {info.title}
        </h1>
        <p className="text-xs text-slate-500 hidden sm:block">
          {info.subtitle}
        </p>
      </div>

      <div className="flex items-center gap-4">
        {/* Role Badge */}
        <div className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${profile.badgeColor}`}>
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{profile.badge}</span>
        </div>

        {/* Profile Card */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-semibold text-xs shadow-sm">
            {profile.name.charAt(0)}
          </div>
          <div className="text-left hidden lg:block">
            <div className="text-xs font-semibold text-slate-900 leading-tight">{profile.name}</div>
            <div className="text-[10px] text-slate-500">{profile.title}</div>
          </div>
        </div>
      </div>
    </header>
  );
};
