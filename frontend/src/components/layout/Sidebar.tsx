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
  ShieldCheck,
  Building2
} from 'lucide-react';
import { UserRole } from '../../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  currentRole,
  setCurrentRole,
}) => {
  const navItems = [
    {
      group: 'UTAMA & INFERENSI',
      items: [
        { id: 'dashboard', label: 'Ringkasan Dasbor', icon: LayoutDashboard, badge: null },
        { id: 'analysis', label: 'Analisis CV & Gap', icon: FileText, badge: 'Core' },
        { id: 'career-path', label: 'Peta Jalur Karir', icon: Compass, badge: null },
        { id: 'courses', label: 'Katalog Pelatihan', icon: GraduationCap, badge: null },
      ]
    },
    {
      group: 'BASIS PENGETAHUAN & TATA KELOLA',
      items: [
        { id: 'roles', label: 'Master Posisi Jabatan', icon: Briefcase, badge: '16 Roles' },
        { id: 'taxonomy', label: 'Kamus Taksonomi NLP', icon: Sliders, badge: '51 Terms' },
      ]
    }
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col h-screen border-r border-slate-800 select-none flex-shrink-0 z-30">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 font-bold text-lg font-heading shadow-inner">
            <Cpu className="w-5 h-5 text-sky-400" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-heading font-bold text-base text-white tracking-tight">TALENTA</span>
              <span className="text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">v2.0</span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">Sistem Cerdas Karir & L&D</p>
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
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all group ${
                      isActive
                        ? 'bg-sky-500/15 text-sky-400 font-semibold shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-sky-400' : 'text-slate-400 group-hover:text-slate-300'}`} />
                      <span>{item.label}</span>
                    </div>

                    {item.badge ? (
                      <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                        isActive 
                          ? 'bg-sky-500/30 text-sky-300' 
                          : 'bg-slate-800 text-slate-400 border border-slate-700/60'
                      }`}>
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

      {/* Academic Project Context Pill */}
      <div className="mx-3 mb-2 px-3 py-2 rounded-lg bg-slate-950/60 border border-slate-800 text-[11px] text-slate-400">
        <div className="flex items-center gap-1.5 text-slate-300 font-medium">
          <Building2 className="w-3.5 h-3.5 text-amber-400" />
          <span>Sistem Cerdas (Sem 7)</span>
        </div>
        <div className="flex items-center justify-between mt-1 text-[10px] text-slate-500">
          <span>Engine Model:</span>
          <span className="font-mono text-slate-400">Hybrid (MiniLM+Set)</span>
        </div>
      </div>

      {/* Footer Role Switcher & User Session */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/40">
        <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5 px-1">
          <span className="flex items-center gap-1">
            <UserCheck className="w-3.5 h-3.5 text-slate-400" />
            Mode Peran Demo:
          </span>
          <span className="flex items-center gap-1 text-[10px] text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Online
          </span>
        </div>

        <select
          value={currentRole}
          onChange={(e) => setCurrentRole(e.target.value as UserRole)}
          aria-label="Mode Peran Demo"
          className="w-full bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs rounded-md border border-slate-700 px-2.5 py-1.5 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 cursor-pointer transition-colors"
        >
          <option value="employee">Karyawan / Kandidat</option>
          <option value="hrd">Manajer HRD & L&D</option>
          <option value="admin">System Administrator</option>
        </select>
      </div>
    </aside>
  );
};
