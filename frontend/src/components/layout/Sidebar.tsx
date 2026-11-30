import React from 'react';
import {
  LayoutDashboard,
  FileText,
  Compass,
  GraduationCap,
  Briefcase,
  Sliders,
  UserCheck,
  Cpu,
  ChevronRight,
  History,
  LogOut,
  Building2,
} from 'lucide-react';
import { UserProfile, UserRole } from '../../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  currentUser: UserProfile | null;
  onLogout: () => void;
  rolesCount?: number;
  coursesCount?: number;
  taxonomiesCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  currentRole,
  setCurrentRole,
  currentUser,
  onLogout,
  rolesCount = 16,
  coursesCount = 36,
  taxonomiesCount = 51,
}) => {
  const navItems = [
    {
      group: 'MENU UTAMA & KARIER',
      items: [
        { id: 'dashboard', label: 'Beranda & Ringkasan', icon: LayoutDashboard, badge: null },
        { id: 'analysis', label: 'Cek Kecocokan CV', icon: FileText, badge: 'Utama' },
        { id: 'career-path', label: 'Eksplorasi Jalur Karier', icon: Compass, badge: `${rolesCount}` },
        { id: 'courses', label: 'Katalog Kursus', icon: GraduationCap, badge: `${coursesCount}` },
        { id: 'history', label: 'Riwayat Analisis Saya', icon: History, badge: null },
      ],
    },
    {
      group: 'KELOLA DATA (ADMIN & HRD)',
      items: [
        { id: 'roles', label: 'Kelola Posisi Jabatan', icon: Briefcase, badge: 'CRUD' },
        { id: 'taxonomy', label: 'Kamus Kata Kunci Skill', icon: Sliders, badge: `${taxonomiesCount}` },
      ],
    },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col h-screen border-r border-slate-800 select-none flex-shrink-0 z-30">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400 font-bold text-lg font-heading shadow-inner">
            <Cpu className="w-5 h-5 text-sky-400" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-heading font-bold text-base text-white tracking-tight">
                TALENTA
              </span>
              <span className="text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                v2.0
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">Asisten Karier & Pelatihan</p>
          </div>
        </div>
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navItems.map((group, idx) => (
          <div key={idx} className="space-y-1">
            <div className="px-3 text-[10px] font-bold text-slate-500 tracking-wider uppercase">
              {group.group}
            </div>
            <div className="space-y-0.5 pt-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all group cursor-pointer ${
                      isActive
                        ? 'bg-sky-500/15 text-sky-400 font-semibold shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className={`w-4 h-4 transition-colors ${
                          isActive ? 'text-sky-400' : 'text-slate-400 group-hover:text-slate-300'
                        }`}
                      />
                      <span>{item.label}</span>
                    </div>

                    {item.badge ? (
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                          isActive
                            ? 'bg-sky-500/30 text-sky-300'
                            : 'bg-slate-800 text-slate-400 border border-slate-700/60'
                        }`}
                      >
                        {item.badge}
                      </span>
                    ) : (
                      isActive && <ChevronRight className="w-3.5 h-3.5 text-sky-400 opacity-80" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Active User & Quick Role Switcher */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/50 space-y-2.5">
        {currentUser && (
          <div className="flex items-center justify-between px-1">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">
                {currentUser.full_name}
              </div>
              <div className="text-[10px] text-slate-400 truncate">{currentUser.email}</div>
            </div>
            <button
              onClick={onLogout}
              title="Keluar / Ganti Akun"
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/80 text-slate-300 hover:text-rose-300 border border-slate-700 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1 px-1">
            <span className="flex items-center gap-1">
              <UserCheck className="w-3 h-3 text-sky-400" />
              Tampilan Peran Aktif:
            </span>
            <span className="flex items-center gap-1 text-[10px] text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Aktif
            </span>
          </div>

          <select
            value={currentRole}
            onChange={(e) => setCurrentRole(e.target.value as UserRole)}
            aria-label="Tampilan Peran Aktif"
            className="w-full bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs rounded-md border border-slate-700 px-2.5 py-1.5 outline-none focus:border-sky-500 cursor-pointer transition-colors"
          >
            <option value="employee">Kandidat / Karyawan</option>
            <option value="hrd">Manajer HRD & Pelatihan</option>
            <option value="admin">Admin Sistem</option>
          </select>
        </div>
      </div>
    </aside>
  );
};
