import React, { useState, useRef, useEffect } from 'react';
import { UserProfile, UserRole } from '../../types';
import { SparkAsterisk } from '../common/SparkDecor';
import {
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  Plus,
  Search,
  Maximize2,
  Minimize2,
  Bell,
  ChevronDown,
  FileUp,
  Briefcase,
  GraduationCap,
  Sliders,
  LogOut,
  ShieldCheck,
  UserCheck,
  Users,
  UserCog,
  X,
} from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentRole: UserRole;
  currentUser: UserProfile | null;
  onLogout: () => void;
  onOpenProfileModal: () => void;
  sidebarMinimized: boolean;
  onToggleMinimize: () => void;
  onOpenMobileSidebar: () => void;
  globalSearch: string;
  onGlobalSearchChange: (val: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  setActiveTab,
  currentRole,
  currentUser,
  onLogout,
  onOpenProfileModal,
  sidebarMinimized,
  onToggleMinimize,
  onOpenMobileSidebar,
  globalSearch,
  onGlobalSearchChange,
}) => {
  const [quickOpen, setQuickOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setQuickOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const displayName = currentUser?.full_name || 'Pengguna';
  const initials = displayName
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  const roleLabelMap: Record<UserRole, string> = {
    employee: 'Karyawan / Kandidat',
    hrd: 'Manajer HRD',
    admin: 'Admin Sistem',
  };

  const handleQuickNav = (tab: string) => {
    setActiveTab(tab);
    setQuickOpen(false);
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-30 bg-[#F4F6F5]/85 backdrop-blur-md border-b border-[#0B130F]/[0.05] px-5 sm:px-8 lg:px-10 py-4 print:hidden"
    >
      <div className="flex flex-wrap xl:grid xl:grid-cols-[1fr_minmax(320px,480px)_1fr] items-center justify-between gap-3 xl:gap-6">
        {/* LEFT: Sidebar Toggle + Role-Aware Quick Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleMinimize}
            aria-label="Minimize Sidebar"
            className="hidden xl:flex w-[42px] h-[42px] rounded-[14px] bg-white border border-[#E9EFEF] text-[#0B130F] hover:bg-[#E9EFEF] hover:text-[#072F1F] items-center justify-center shadow-spark-sm transition-colors cursor-pointer"
          >
            {sidebarMinimized ? (
              <PanelLeftOpen className="w-5 h-5" />
            ) : (
              <PanelLeftClose className="w-5 h-5" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Buka Navigasi"
            className="xl:hidden flex w-[42px] h-[42px] rounded-[14px] bg-white border border-[#E9EFEF] text-[#0B130F] hover:bg-[#E9EFEF] items-center justify-center shadow-spark-sm transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Header Brand Identity */}
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-2.5 pr-1 group cursor-pointer"
          >
            <div className="w-9 h-9 rounded-[11px] bg-[#072F1F] flex items-center justify-center shadow-spark-sm group-hover:bg-[#051C12] transition-colors">
              <SparkAsterisk className="w-[18px] h-[18px] transition-transform duration-300 group-hover:rotate-90" color="#B4F105" />
            </div>
            <div className="hidden sm:block text-left">
              <span className="block text-[1.08rem] font-bold text-[#051C12] tracking-[-0.03em] leading-none">
                Talenta
              </span>
              <span className="block text-[10px] font-medium text-[#6C7E75] mt-0.5 leading-none">
                Pemetaan Karier
              </span>
            </div>
          </button>

          {/* Role-Aware Quick Actions */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setQuickOpen((v) => !v);
                setNotifOpen(false);
                setProfileOpen(false);
              }}
              className="group bg-[#072F1F] hover:bg-[#051C12] text-white rounded-[14px] px-4 py-2.5 text-[0.825rem] font-bold flex items-center gap-2 shadow-spark-sm hover:shadow-spark-lime transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#B4F105] transition-transform duration-200 group-hover:rotate-90" />
              <span>Aksi Cepat</span>
            </button>

            {quickOpen && (
              <div className="absolute left-0 mt-2 w-60 bg-white rounded-[18px] border border-[#E9EFEF] shadow-spark-lg py-2 z-50">
                <div className="px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6C7E75]">
                  Pintasan {roleLabelMap[currentRole]}
                </div>

                {currentRole === 'employee' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleQuickNav('analysis')}
                      className="w-full px-4 py-2.5 text-left text-[0.85rem] font-semibold text-[#0B130F] hover:bg-[#F4F6F5] hover:text-[#072F1F] flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <FileUp className="w-4 h-4 text-[#6C7E75]" />
                      <span>Analisis CV PDF Baru</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickNav('career-path')}
                      className="w-full px-4 py-2.5 text-left text-[0.85rem] font-semibold text-[#0B130F] hover:bg-[#F4F6F5] hover:text-[#072F1F] flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <Briefcase className="w-4 h-4 text-[#6C7E75]" />
                      <span>Eksplorasi Jalur Karier</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickNav('courses')}
                      className="w-full px-4 py-2.5 text-left text-[0.85rem] font-semibold text-[#0B130F] hover:bg-[#F4F6F5] hover:text-[#072F1F] flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <GraduationCap className="w-4 h-4 text-[#6C7E75]" />
                      <span>Lihat Katalog Kursus</span>
                    </button>
                  </>
                )}

                {currentRole === 'hrd' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleQuickNav('roles')}
                      className="w-full px-4 py-2.5 text-left text-[0.85rem] font-semibold text-[#0B130F] hover:bg-[#F4F6F5] hover:text-[#072F1F] flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <Briefcase className="w-4 h-4 text-[#6C7E75]" />
                      <span>Kelola Master Jabatan</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickNav('courses')}
                      className="w-full px-4 py-2.5 text-left text-[0.85rem] font-semibold text-[#0B130F] hover:bg-[#F4F6F5] hover:text-[#072F1F] flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <GraduationCap className="w-4 h-4 text-[#6C7E75]" />
                      <span>Kelola Katalog Kursus</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickNav('users')}
                      className="w-full px-4 py-2.5 text-left text-[0.85rem] font-semibold text-[#0B130F] hover:bg-[#F4F6F5] hover:text-[#072F1F] flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <Users className="w-4 h-4 text-[#6C7E75]" />
                      <span>Kelola Pengguna</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickNav('history')}
                      className="w-full px-4 py-2.5 text-left text-[0.85rem] font-semibold text-[#0B130F] hover:bg-[#F4F6F5] hover:text-[#072F1F] flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <FileUp className="w-4 h-4 text-[#6C7E75]" />
                      <span>Riwayat Evaluasi Tim</span>
                    </button>
                  </>
                )}

                {currentRole === 'admin' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleQuickNav('roles')}
                      className="w-full px-4 py-2.5 text-left text-[0.85rem] font-semibold text-[#0B130F] hover:bg-[#F4F6F5] hover:text-[#072F1F] flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <Briefcase className="w-4 h-4 text-[#6C7E75]" />
                      <span>Kelola Master Jabatan</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickNav('taxonomy')}
                      className="w-full px-4 py-2.5 text-left text-[0.85rem] font-semibold text-[#0B130F] hover:bg-[#F4F6F5] hover:text-[#072F1F] flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <Sliders className="w-4 h-4 text-[#6C7E75]" />
                      <span>Kelola Kamus Skill</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickNav('courses')}
                      className="w-full px-4 py-2.5 text-left text-[0.85rem] font-semibold text-[#0B130F] hover:bg-[#F4F6F5] hover:text-[#072F1F] flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <GraduationCap className="w-4 h-4 text-[#6C7E75]" />
                      <span>Kelola Katalog Kursus</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickNav('users')}
                      className="w-full px-4 py-2.5 text-left text-[0.85rem] font-semibold text-[#0B130F] hover:bg-[#F4F6F5] hover:text-[#072F1F] flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <Users className="w-4 h-4 text-[#6C7E75]" />
                      <span>Kelola Pengguna</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* CENTER: Pill Search Bar */}
        <div className="order-3 xl:order-none w-full xl:w-full relative">
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => onGlobalSearchChange(e.target.value)}
            placeholder="Cari jabatan, keahlian, atau kursus di TALENTA..."
            className="w-full bg-white border border-[#E9EFEF] focus:border-[#051C12]/30 rounded-full py-2.5 pl-5 pr-11 text-[0.86rem] font-medium text-[#0B130F] placeholder:text-[#6C7E75]/70 outline-none shadow-spark-sm focus:shadow-spark-md transition-all"
          />
          {globalSearch ? (
            <button
              type="button"
              onClick={() => onGlobalSearchChange('')}
              aria-label="Hapus pencarian"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6C7E75] hover:text-[#0B130F] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <Search className="w-4 h-4 text-[#6C7E75] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          )}
        </div>

        {/* RIGHT: Fullscreen + Status + Account Dropdown */}
        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="Toggle Layar Penuh"
            className="hidden sm:flex w-[42px] h-[42px] rounded-[14px] bg-white border border-[#E9EFEF] text-[#0B130F] hover:bg-[#E9EFEF] hover:text-[#072F1F] items-center justify-center shadow-spark-sm transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* System Status Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((v) => !v);
                setQuickOpen(false);
                setProfileOpen(false);
              }}
              aria-label="Notifikasi Sistem"
              className="relative w-[42px] h-[42px] rounded-[14px] bg-white border border-[#E9EFEF] text-[#0B130F] hover:bg-[#E9EFEF] hover:text-[#072F1F] flex items-center justify-center shadow-spark-sm transition-colors cursor-pointer"
            >
              <Bell className="w-[18px] h-[18px]" />
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#22C55E] border-2 border-white spark-pulse-dot" />
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-[18px] border border-[#E9EFEF] shadow-spark-lg overflow-hidden z-50">
                <div className="px-5 py-3.5 border-b border-[#E9EFEF] flex items-center justify-between">
                  <span className="text-[0.88rem] font-bold text-[#0B130F]">Keamanan &amp; Status</span>
                  <span className="spark-badge spark-badge-success text-[11px]">RBAC Aktif</span>
                </div>
                <div className="divide-y divide-[#E9EFEF]">
                  <div className="px-5 py-3.5 flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#072F1F] text-[#B4F105] flex items-center justify-center flex-shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#0B130F] leading-snug">
                        Sensor Privasi PII Aktif (Email, HP &amp; NIK otomatis disensor)
                      </p>
                      <span className="text-[11px] text-[#6C7E75]">Terverifikasi 100%</span>
                    </div>
                  </div>
                  <div className="px-5 py-3.5 flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center flex-shrink-0">
                      <UserCheck className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#0B130F] leading-snug">
                        Login sebagai: <strong>{roleLabelMap[currentRole]}</strong>
                      </p>
                      <span className="text-[11px] text-[#6C7E75]">
                        Otorisasi menu &amp; API dikunci sesuai peran
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Profile Dropdown (No Unauthorized Role Switching) */}
          <div className="relative pl-1">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((v) => !v);
                setQuickOpen(false);
                setNotifOpen(false);
              }}
              className="flex items-center gap-2.5 py-1 px-2 rounded-[14px] hover:bg-white transition-colors cursor-pointer"
            >
              <div className="w-[38px] h-[38px] rounded-[14px] bg-[#051C12] text-[#B4F105] font-extrabold text-xs flex items-center justify-center shadow-spark-sm">
                {initials || 'TA'}
              </div>
              <div className="hidden md:block text-left">
                <div className="text-[0.84rem] font-bold text-[#0B130F] leading-tight">
                  {displayName}
                </div>
                <div className="text-[0.72rem] font-medium text-[#6C7E75]">
                  {roleLabelMap[currentRole]}
                </div>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#6C7E75] hidden md:block transition-transform duration-200 ${
                  profileOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white rounded-[18px] border border-[#E9EFEF] shadow-spark-lg py-2 z-50">
                <div className="px-4 py-2.5 border-b border-[#E9EFEF]">
                  <div className="text-xs font-extrabold text-[#0B130F] truncate">
                    {displayName}
                  </div>
                  <div className="text-[11px] text-[#6C7E75] truncate">{currentUser?.email}</div>
                  <span className="inline-block mt-1.5 spark-badge spark-badge-forest !text-[10px]">
                    {roleLabelMap[currentRole]}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onOpenProfileModal();
                  }}
                  className="w-full px-4 py-2.5 text-left text-[0.84rem] font-semibold text-[#0B130F] hover:bg-[#F4F6F5] hover:text-[#072F1F] flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <UserCog className="w-4 h-4 text-[#6C7E75]" />
                  <span>Profil &amp; Ganti Sandi</span>
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full px-4 py-2.5 text-left text-[0.84rem] font-bold text-[#EF4444] hover:bg-[#FEE2E2]/60 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Keluar / Ganti Akun</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
