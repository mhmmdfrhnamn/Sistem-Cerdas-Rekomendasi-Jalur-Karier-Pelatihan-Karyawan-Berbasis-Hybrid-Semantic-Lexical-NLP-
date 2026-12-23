import React, { useState } from 'react';
import {
  Briefcase,
  Plus,
  Search,
  Edit3,
  Trash2,
  Check,
  X,
  AlertCircle,
} from 'lucide-react';
import { JobRole } from '../../types';
import { apiService, extractApiError } from '../../services/api';
import { useToast } from '../common/ToastProvider';

interface RolesCrudViewProps {
  roles: JobRole[];
  onRefresh: () => void;
  externalSearch?: string;
}

export const RolesCrudView: React.FC<RolesCrudViewProps> = ({
  roles,
  onRefresh,
  externalSearch = '',
}) => {
  const { showToast, confirmAction } = useToast();
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<JobRole | null>(null);

  const [title, setTitle] = useState('');
  const [division, setDivision] = useState('Software Engineering');
  const [careerLevel, setCareerLevel] = useState('Mid-Senior');
  const [description, setDescription] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const closeModal = () => {
    setIsModalOpen(false);
    setModalError(null);
  };

  const openCreateModal = () => {
    setEditingRole(null);
    setTitle('');
    setDivision('Software Engineering');
    setCareerLevel('Mid-Senior');
    setDescription('');
    setSkillsInput('Python, FastAPI, PostgreSQL, Docker');
    setModalError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (role: JobRole) => {
    setEditingRole(role);
    setTitle(role.title);
    setDivision(role.division);
    setCareerLevel(role.career_level);
    setDescription(role.description);
    setSkillsInput(role.required_skills.join(', '));
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedSkills = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (!title.trim() || parsedSkills.length === 0) {
      setModalError('Nama jabatan dan minimal 1 keahlian wajib harus diisi.');
      return;
    }

    setIsSaving(true);
    setModalError(null);
    try {
      if (editingRole) {
        await apiService.updateRole(editingRole.id, {
          title,
          division,
          career_level: careerLevel,
          description,
          required_skills: parsedSkills,
        });
        const msg = `Posisi jabatan "${title}" berhasil diperbarui.`;
        setNotice(msg);
        showToast(msg, 'success');
      } else {
        await apiService.createRole({
          title,
          division,
          career_level: careerLevel,
          description: description || `Standar posisi ${title} pada divisi ${division}.`,
          required_skills: parsedSkills,
          is_active: true,
        });
        const msg = `Posisi jabatan baru "${title}" berhasil ditambahkan.`;
        setNotice(msg);
        showToast(msg, 'success');
      }
      closeModal();
      onRefresh();
    } catch (err: any) {
      setModalError(extractApiError(err, 'Gagal menyimpan data jabatan.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (role: JobRole) => {
    const confirmed = await confirmAction({
      title: 'Hapus Posisi Jabatan?',
      message: `Hapus posisi jabatan "${role.title}"? Jika sudah memiliki riwayat analisis, jabatan akan dinonaktifkan otomatis (soft delete).`,
      confirmLabel: 'Ya, Hapus',
      danger: true,
    });
    if (!confirmed) return;

    setErrorMsg(null);
    try {
      const res = await apiService.deleteRole(role.id);
      const msg = res?.message || `Posisi jabatan "${role.title}" telah dihapus.`;
      setNotice(msg);
      showToast(msg, 'success');
      onRefresh();
    } catch (err: any) {
      const msg = extractApiError(err, 'Gagal menghapus posisi jabatan.');
      setErrorMsg(msg);
      showToast(msg, 'error');
    }
  };

  const activeQuery = (search || externalSearch).toLowerCase();
  const filtered = roles.filter(
    (r) =>
      !activeQuery ||
      r.title.toLowerCase().includes(activeQuery) ||
      r.division.toLowerCase().includes(activeQuery) ||
      r.required_skills.some((s) => s.toLowerCase().includes(activeQuery))
  );

  return (
    <div className="space-y-6">
      {notice && (
        <div className="p-4 rounded-[14px] bg-[#F0FDF4] border border-[#BBF7D0] text-xs font-semibold text-[#166534] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-[#22C55E]" />
            <span>{notice}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-[#166534] hover:opacity-70 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-[14px] bg-[#FEF2F2] border border-[#FECACA] text-xs font-semibold text-[#991B1B] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#EF4444]" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="text-[#991B1B] hover:opacity-70 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Spark Premium Table Card */}
      <div className="spark-table-card">
        {/* Table Header Controls */}
        <div className="p-5 border-b border-[#0B130F]/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#6C7E75] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama jabatan, divisi, atau syarat skill..."
              className="w-full pl-10 pr-4 py-2.5 text-xs font-medium bg-[#FDFDFD] border border-[#0B130F]/10 focus:border-[#072F1F] rounded-[14px] outline-none transition-all"
            />
          </div>

          <div className="flex items-center gap-3">
            <span className="spark-badge spark-badge-forest">
              <Briefcase className="w-3.5 h-3.5" />
              {filtered.length} / {roles.length} Jabatan
            </span>
            <button type="button" onClick={openCreateModal} className="spark-btn-primary">
              <Plus className="w-4 h-4 text-[#B4F105]" />
              <span>Tambah Jabatan</span>
            </button>
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAF9] border-b border-[#0B130F]/[0.08] text-[11px] font-bold uppercase tracking-wider text-[#6C7E75]">
                <th className="py-3.5 px-5">Posisi Jabatan</th>
                <th className="py-3.5 px-5">Divisi &amp; Level</th>
                <th className="py-3.5 px-5">Keahlian Wajib</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0B130F]/[0.05] text-sm">
              {filtered.map((role) => (
                <tr key={role.id} className="hover:bg-[#B4F105]/[0.05] transition-colors">
                  <td className="py-4 px-5 max-w-xs">
                    <div className="font-bold text-[#0B130F]">{role.title}</div>
                    <div className="text-xs text-[#6C7E75] line-clamp-2 mt-0.5">
                      {role.description}
                    </div>
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <div className="text-xs font-bold text-[#072F1F]">{role.division}</div>
                    <div className="text-[11px] text-[#6C7E75] mt-0.5">{role.career_level}</div>
                  </td>
                  <td className="py-4 px-5 max-w-sm">
                    <div className="flex flex-wrap gap-1.5">
                      {role.required_skills.map((s) => (
                        <span
                          key={s}
                          className="px-2.5 py-0.5 rounded-full bg-[#F4F6F5] border border-[#E9EFEF] text-[#0B130F] text-[11px] font-semibold"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <span className="spark-badge spark-badge-success">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
                      Aktif
                    </span>
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(role)}
                        title="Edit Jabatan"
                        className="spark-icon-action"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(role)}
                        title="Hapus Jabatan"
                        className="spark-icon-action spark-icon-action-danger"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-xs text-[#6C7E75]">
                    Tidak ada jabatan yang cocok dengan pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3.5 border-t border-[#0B130F]/[0.06] flex items-center justify-between text-xs text-[#6C7E75]">
          <span>Menampilkan {filtered.length} posisi jabatan standar</span>
          <span className="font-bold text-[#072F1F]">Data Posisi Jabatan</span>
        </div>
      </div>

      {/* Spark Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-[#051C12]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-[#E9EFEF] shadow-spark-lg w-full max-w-lg p-7 space-y-5">
            <div className="flex items-center justify-between border-b border-[#E9EFEF] pb-4">
              <h3 className="text-base font-extrabold text-[#0B130F]">
                {editingRole ? `Edit Jabatan: ${editingRole.title}` : 'Tambah Posisi Jabatan Baru'}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="w-8 h-8 rounded-[10px] hover:bg-[#F4F6F5] text-[#6C7E75] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="p-3.5 rounded-[14px] bg-[#FEF2F2] border border-[#FECACA] text-xs font-semibold text-[#991B1B] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-[#EF4444]" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                  Nama Posisi Jabatan
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Mobile Flutter Developer"
                  className="spark-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                    Divisi / Bidang
                  </label>
                  <input
                    type="text"
                    required
                    value={division}
                    onChange={(e) => setDivision(e.target.value)}
                    placeholder="Mobile Engineering"
                    className="spark-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                    Tingkatan Level
                  </label>
                  <input
                    type="text"
                    required
                    value={careerLevel}
                    onChange={(e) => setCareerLevel(e.target.value)}
                    placeholder="Junior-Mid / Senior"
                    className="spark-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                  Deskripsi Tugas &amp; Peran
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan tanggung jawab utama posisi jabatan ini..."
                  className="spark-input"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                  Daftar Keahlian Wajib (Pisahkan koma)
                </label>
                <input
                  type="text"
                  required
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  placeholder="Flutter, Dart, REST API, Git, Firebase"
                  className="spark-input"
                />
              </div>

              <div className="pt-3 border-t border-[#E9EFEF] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={closeModal}
                  className="spark-btn-light"
                >
                  Batal
                </button>
                <button type="submit" disabled={isSaving} className="spark-btn-primary">
                  {isSaving ? 'Menyimpan...' : 'Simpan Jabatan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
