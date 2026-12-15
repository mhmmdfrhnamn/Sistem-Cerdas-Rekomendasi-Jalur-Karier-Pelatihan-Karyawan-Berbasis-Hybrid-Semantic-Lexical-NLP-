import React from 'react';
import {
  LayoutGrid,
  FileText,
  Compass,
  GraduationCap,
  Briefcase,
  Sliders,
  History,
  Users,
  LogOut,
  ShieldCheck,
  X,
} from 'lucide-react';
import { UserProfile, UserRole } from '../../types';
import { SparkAsterisk } from '../common/SparkDecor';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentRole: UserRole;
  currentUser: UserProfile | null;
  onLogout: () => void;
  rolesCount?: number;
  coursesCount?: number;
  taxonomiesCount?: number;
  minimized: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  currentRole,
  currentUser,
  onLogout,
  rolesCount = 16,
  coursesCount = 36,
  taxonomiesCount = 51,
  minimized,
  mobileOpen,
  onCloseMobile,
}) => {
  // Menu dikunci ketat sesuai prosedur RBAC masing-masing peran
  const navGroups =
    currentRole === 'employee'
      ? [
          {
            title: 'MENU KARIER',
            items: [
              { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid, badge: null },
              { id: 'analysis', label: 'Cek Kecocokan CV', icon: FileText, badge: 'AI' },
              { id: 'career-path', label: 'Jalur Karier', icon: Compass, badge: `${rolesCount}` },
              {
                id: 'courses',
                label: 'Katalog Kursus',
                icon: GraduationCap,
                badge: `${coursesCount}`,
              },
              { id: 'history', label: 'Riwayat Analisis', icon: History, badge: null },
            ],
          },
        ]
      : currentRole === 'hrd'
        ? [
            {
              title: 'ANALITIK HRD',
              items: [
                { id: 'dashboard', label: 'Dashboard HRD', icon: LayoutGrid, badge: null },
                { id: 'history', label: 'Riwayat Evaluasi', icon: History, badge: null },
                { id: 'career-path', label: 'Jalur Karier', icon: Compass, badge: `${rolesCount}` },
              ],
            },
            {
              title: 'KELOLA DATA HRD',
              items: [
                { id: 'roles', label: 'Master Jabatan', icon: Briefcase, badge: 'CRUD' },
                {
                  id: 'courses',
                  label: 'Katalog Kursus',
                  icon: GraduationCap,
                  badge: 'CRUD',
                },
              ],
            },
          ]
        : [
            {
              title: 'PUSAT KENDALI',
              items: [
                { id: 'dashboard', label: 'Dashboard Admin', icon: LayoutGrid, badge: null },
                { id: 'history', label: 'Riwayat Evaluasi', icon: History, badge: null },
              ],
            },
            {
              title: 'MASTER DATA ADMIN',
              items: [
                { id: 'roles', label: 'Master Jabatan', icon: Briefcase, badge: 'CRUD' },
                { id: 'taxonomy', label: 'Kamus Skill', icon: Sliders, badge: `${taxonomiesCount}` },
                {
                  id: 'courses',
                  label: 'Katalog Kursus',
                  icon: GraduationCap,
                  badge: `${coursesCount}`,
                },
                { id: 'users', label: 'Kelola Pengguna', icon: Users, badge: 'Admin' },
              ],
            },
          ];

  const roleDisplayName: Record<UserRole, string> = {
    employee: 'Karyawan / Kandidat',
    hrd: 'Manajer HRD',
    admin: 'Admin Sistem',
  };

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    onCloseMobile();
  };

  const displayName = currentUser?.full_name || 'Pengguna';
  const displayEmail = currentUser?.email || '';
  const initials = displayName
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-[#051C12]/45 backdrop-blur-[4px] z-40 xl:hidden transition-opacity"
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-screen bg-[#051C12] border-r border-white/10 z-50 flex flex-col select-none transition-all duration-300 ease-out print:hidden ${
          minimized ? 'xl:w-[84px] xl:px-3' : 'xl:w-[280px] xl:px-6'
        } w-[280px] px-6 py-7 ${
          mobileOpen ? 'translate-x-0 shadow-spark-lg' : '-translate-x-full xl:translate-x-0'
        }`}
      >
        {/* Brand Identity */}
        <div
          className={`flex items-center mb-9 ${
            minimized ? 'xl:justify-center xl:px-0' : 'justify-between px-2'
          }`}
        >
          <button
            type="button"
            onClick={() => handleSelectTab('dashboard')}
            className="flex items-center gap-3 group cursor-pointer text-left"
          >
            <SparkAsterisk className="w-7 h-7 flex-shrink-0 transition-transform duration-300 group-hover:rotate-90 group-hover:scale-110" />
            {!minimized && (
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[1.28rem] font-extrabold text-white tracking-tight leading-none">
                    TALENTA
                  </span>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#B4F105] text-[#051C12]">
                    v2.0
                  </span>
                </div>
                <p className="text-[11px] text-[#879A91] font-medium mt-1 truncate">
                  Career &amp; NLP Architect
                </p>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Tutup Menu"
            className="xl:hidden w-8 h-8 rounded-lg bg-white/5 text-[#879A91] hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Groups */}
        <div className="flex-1 overflow-y-auto space-y-7 -mx-1 px-1">
          {navGroups.map((group) => (
            <div key={group.title}>
              {!minimized && (
                <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#879A91]/60 px-3 mb-2.5">
                  {group.title}
                </div>
              )}
              <ul className="space-y-1.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectTab(item.id)}
                        title={minimized ? item.label : undefined}
                        className={`relative w-full flex items-center rounded-[10px] text-[0.92rem] transition-all duration-200 cursor-pointer ${
                          minimized
                            ? 'xl:justify-center xl:px-0 xl:py-3 px-3.5 py-2.5 gap-3'
                            : 'px-3.5 py-2.5 gap-3'
                        } ${
                          isActive
                            ? 'bg-white/[0.06] text-white font-semibold'
                            : 'text-[#879A91] font-medium hover:text-white hover:bg-white/[0.03]'
                        }`}
                      >
                        {isActive && (
                          <span
                            className={`absolute top-[16%] h-[68%] w-[4px] bg-[#B4F105] rounded-r-[4px] ${
                              minimized ? 'xl:-left-3 -left-6' : '-left-6'
                            }`}
                          />
                        )}

                        <Icon
                          className={`w-[19px] h-[19px] flex-shrink-0 transition-colors ${
                            isActive ? 'text-[#B4F105]' : 'text-[#879A91]'
                          }`}
                        />

                        {!minimized && (
                          <>
                            <span className="truncate flex-1 text-left">{item.label}</span>
                            {item.badge && (
                              <span
                                className={`text-[11px] font-bold px-2 py-0.5 rounded-full leading-none ${
                                  isActive
                                    ? 'bg-[#B4F105] text-[#051C12]'
                                    : 'bg-white/[0.07] text-[#879A91]'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Active Role Badge (Read-Only RBAC Indicator) */}
        {!minimized && (
          <div className="mt-4 mb-3 px-3 py-2.5 rounded-[14px] bg-[#072F1F] border border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="w-4 h-4 text-[#B4F105] flex-shrink-0" />
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#879A91]">
                  Hak Akses Aktif
                </div>
                <div className="text-xs font-extrabold text-white truncate">
                  {roleDisplayName[currentRole]}
                </div>
              </div>
            </div>
            <span className="w-2 h-2 rounded-full bg-[#22C55E] spark-pulse-dot flex-shrink-0" />
          </div>
        )}

        {/* Bottom Profile Card */}
        <div
          className={`mt-auto flex items-center gap-3 rounded-[18px] transition-all ${
            minimized
              ? 'xl:justify-center xl:p-1.5 xl:bg-transparent xl:border-0 bg-white/[0.04] p-3 border border-white/10'
              : 'bg-white/[0.04] p-3 border border-white/10'
          }`}
        >
          <div className="w-10 h-10 rounded-[14px] bg-[#072F1F] border border-[#B4F105]/30 text-[#B4F105] font-extrabold text-sm flex items-center justify-center flex-shrink-0">
            {initials || 'TA'}
          </div>
          {!minimized && (
            <>
              <div className="min-w-0 flex-1">
                <div className="text-[0.85rem] font-bold text-white truncate">{displayName}</div>
                <div className="text-[0.72rem] text-[#879A91] truncate">{displayEmail}</div>
              </div>
              <button
                type="button"
                onClick={onLogout}
                title="Keluar / Ganti Akun"
                className="w-8 h-8 rounded-[10px] bg-white/[0.06] hover:bg-[#EF4444]/20 text-[#879A91] hover:text-[#FCA5A5] flex items-center justify-center transition-colors cursor-pointer flex-shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </aside>
    </>
  );
};
