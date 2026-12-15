import React, { useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { JobRole, UserRole } from '../types';

interface CareerPathPageProps {
  roles: JobRole[];
  currentRole: UserRole;
  externalSearch?: string;
  onNavigateRolesCrud: () => void;
}

export const CareerPathPage: React.FC<CareerPathPageProps> = ({
  roles,
  currentRole,
  externalSearch = '',
  onNavigateRolesCrud,
}) => {
  const [roleSearch, setRoleSearch] = useState('');

  const effectiveQuery = (roleSearch || externalSearch).toLowerCase();
  const filteredRoles = roles.filter(
    (r) =>
      !effectiveQuery ||
      r.title.toLowerCase().includes(effectiveQuery) ||
      r.division.toLowerCase().includes(effectiveQuery) ||
      r.required_skills.some((s) => s.toLowerCase().includes(effectiveQuery))
  );

  return (
    <div className="spark-card p-6 sm:p-7 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#6C7E75] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={roleSearch}
            onChange={(e) => setRoleSearch(e.target.value)}
            placeholder="Cari posisi karier atau divisi (Backend, Data, UI/UX, Cloud)..."
            className="spark-input !pl-10"
          />
        </div>

        {(currentRole === 'admin' || currentRole === 'hrd') && (
          <button
            type="button"
            onClick={onNavigateRolesCrud}
            className="spark-btn-primary whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-[#B4F105]" />
            <span>Kelola Master Jabatan</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredRoles.map((role) => (
          <div
            key={role.id}
            className="p-5 rounded-[20px] bg-[#F4F6F5] hover:bg-white border border-[#E9EFEF] hover:shadow-spark-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="spark-badge spark-badge-forest">{role.division}</span>
                <span className="text-xs font-bold text-[#6C7E75]">{role.career_level}</span>
              </div>
              <h4 className="text-base font-extrabold text-[#0B130F]">{role.title}</h4>
              <p className="text-xs text-[#6C7E75] mt-1.5 leading-relaxed">{role.description}</p>
            </div>

            <div className="mt-4 pt-3.5 border-t border-[#E9EFEF]">
              <div className="text-[11px] font-bold text-[#0B130F] mb-2">
                Keahlian Wajib ({role.required_skills.length} Skill)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {role.required_skills.map((s) => (
                  <span
                    key={s}
                    className="px-2.5 py-0.5 rounded-full bg-white border border-[#E9EFEF] text-[#0B130F] text-[11px] font-semibold"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredRoles.length === 0 && (
        <div className="py-10 text-center text-xs text-[#6C7E75]">
          Tidak ada posisi karier yang cocok dengan pencarian Anda.
        </div>
      )}
    </div>
  );
};

export default CareerPathPage;
