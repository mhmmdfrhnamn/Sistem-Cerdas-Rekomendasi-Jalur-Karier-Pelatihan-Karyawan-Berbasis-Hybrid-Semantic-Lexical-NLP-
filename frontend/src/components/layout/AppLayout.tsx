import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { UserProfile, UserRole } from '../../types';
import { SparkAsterisk } from '../common/SparkDecor';
import { Calendar } from 'lucide-react';

interface AppLayoutProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentRole: UserRole;
  currentUser: UserProfile | null;
  onLogout: () => void;
  onOpenProfileModal: () => void;
  rolesCount?: number;
  coursesCount?: number;
  taxonomiesCount?: number;
  globalSearch: string;
  onGlobalSearchChange: (val: string) => void;
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  activeTab,
  setActiveTab,
  currentRole,
  currentUser,
  onLogout,
  onOpenProfileModal,
  rolesCount,
  coursesCount,
  taxonomiesCount,
  globalSearch,
  onGlobalSearchChange,
  children,
}) => {
  const [sidebarMinimized, setSidebarMinimized] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const getPageMeta = () => {
    switch (activeTab) {
      case 'dashboard':
        if (currentRole === 'hrd') {
          return {
            title: 'Dashboard Manajer HRD',
            subtitle: 'Pantau kesiapan kompetensi tim dan prioritas pelatihan berbasis data real-time.',
          };
        }
        if (currentRole === 'admin') {
          return {
            title: 'Pusat Kendali Admin',
            subtitle: 'Kelola standar jabatan, kamus sinonim NLP, dan katalog pelatihan terpadu.',
          };
        }
        return {
          title: 'Dashboard Karier',
          subtitle: 'Cara mudah memetakan kecocokan CV, kekuatan skill, dan jalur pelatihan Anda.',
        };
      case 'analysis':
        return {
          title: 'Cek Kecocokan CV & Skill',
          subtitle: 'Unggah CV PDF atau pilih keahlian untuk rekomendasi Top-3 karier & kursus gratis.',
        };
      case 'career-path':
        return {
          title: 'Eksplorasi Jalur Karier',
          subtitle: 'Telusuri standar posisi industri beserta daftar kompetensi wajib per divisi.',
        };
      case 'courses':
        return {
          title: 'Katalog Kursus Pelatihan',
          subtitle: 'Materi pembelajaran terkurasi untuk menutup kesenjangan keahlian Anda.',
        };
      case 'history':
        return {
          title: 'Riwayat Analisis Karier',
          subtitle: 'Lihat kembali dan muat ulang hasil evaluasi CV maupun simulasi keahlian Anda.',
        };
      case 'roles':
        return {
          title: 'Master Posisi Jabatan',
          subtitle: 'Tambah, perbarui, atau hapus standar posisi jabatan acuan mesin NLP.',
        };
      case 'taxonomy':
        return {
          title: 'Kamus Kata Kunci & Sinonim',
          subtitle: 'Kelola normalisasi variasi penulisan dan singkatan keahlian pada CV.',
        };
      case 'users':
        return {
          title: 'Manajemen Pengguna & Hak Akses',
          subtitle: 'Buat akun resmi HRD/Admin/Karyawan serta atur otorisasi peran RBAC.',
        };
      default:
        return {
          title: 'TALENTA Architect v2.0',
          subtitle: 'Sistem Cerdas Pemetaan Karier & Pelatihan Karyawan Berbasis NLP.',
        };
    }
  };

  const pageMeta = getPageMeta();
  const formattedToday = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-[#F4F6F5] text-[#0B130F] font-sans">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentRole={currentRole}
        currentUser={currentUser}
        onLogout={onLogout}
        rolesCount={rolesCount}
        coursesCount={coursesCount}
        taxonomiesCount={taxonomiesCount}
        minimized={sidebarMinimized}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Content Wrapper (Adapts smoothly to 280px or 84px Sidebar) */}
      <div
        className={`min-h-screen flex flex-col transition-all duration-300 ease-out ${
          sidebarMinimized ? 'xl:ml-[84px]' : 'xl:ml-[280px]'
        }`}
      >
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          currentRole={currentRole}
          currentUser={currentUser}
          onLogout={onLogout}
          onOpenProfileModal={onOpenProfileModal}
          sidebarMinimized={sidebarMinimized}
          onToggleMinimize={() => setSidebarMinimized((prev) => !prev)}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          globalSearch={globalSearch}
          onGlobalSearchChange={onGlobalSearchChange}
        />

        <main className="flex-1 px-5 sm:px-8 lg:px-10 pt-6 pb-8">
          <div className="max-w-[1440px] mx-auto">
            {/* Spark Page Title & Date Pill Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7 print:hidden">
              <div>
                <h1 className="text-[1.65rem] sm:text-[1.75rem] font-extrabold text-[#0B130F] tracking-tight leading-tight">
                  {pageMeta.title}
                </h1>
                <p className="text-[0.875rem] text-[#6C7E75] font-medium mt-1">
                  {pageMeta.subtitle}
                </p>
              </div>

              <div className="inline-flex items-center gap-2.5 bg-white border border-[#E9EFEF] rounded-full px-4 py-2.5 text-[0.82rem] font-semibold text-[#0B130F] shadow-spark-sm self-start sm:self-auto">
                <Calendar className="w-4 h-4 text-[#072F1F]" />
                <span>{formattedToday}</span>
              </div>
            </div>

            {children}
          </div>
        </main>

        {/* Spark Footer Component */}
        <footer className="mt-auto px-5 sm:px-8 lg:px-10 py-5 border-t border-[#0B130F]/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-[0.82rem] text-[#6C7E75] print:hidden">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
            <span className="font-bold text-[#0B130F] inline-flex items-center gap-1.5">
              <SparkAsterisk className="w-4 h-4 animate-spark-spin" color="#072F1F" />
              <span>TALENTA Architect</span>
            </span>
            <span className="text-[#E9EFEF]">|</span>
            <span>Sistem Cerdas Rekomendasi Karier &amp; Pelatihan Berbasis Hybrid NLP</span>
          </div>

          <div className="flex items-center gap-5 font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="hover:text-[#051C12] transition-colors cursor-pointer"
            >
              Dashboard
            </button>
            {currentRole === 'employee' && (
              <button
                type="button"
                onClick={() => setActiveTab('analysis')}
                className="hover:text-[#051C12] transition-colors cursor-pointer"
              >
                Analisis CV
              </button>
            )}
            <span className="inline-flex items-center gap-1.5 text-[#072F1F]">
              API Status
              <span className="w-2 h-2 rounded-full bg-[#22C55E] spark-pulse-dot" />
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
};
