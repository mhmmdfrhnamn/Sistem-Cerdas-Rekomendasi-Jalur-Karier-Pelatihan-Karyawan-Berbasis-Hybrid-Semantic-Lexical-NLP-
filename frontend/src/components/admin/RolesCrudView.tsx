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
import { apiService } from '../../services/api';

interface RolesCrudViewProps {
  roles: JobRole[];
  onRefresh: () => void;
}

export const RolesCrudView: React.FC<RolesCrudViewProps> = ({ roles, onRefresh }) => {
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

  const openCreateModal = () => {
    setEditingRole(null);
    setTitle('');
    setDivision('Software Engineering');
    setCareerLevel('Mid-Senior');
    setDescription('');
    setSkillsInput('Python, FastAPI, PostgreSQL, Docker');
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const openEditModal = (role: JobRole) => {
    setEditingRole(role);
    setTitle(role.title);
    setDivision(role.division);
    setCareerLevel(role.career_level);
    setDescription(role.description);
    setSkillsInput(role.required_skills.join(', '));
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedSkills = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (!title.trim() || parsedSkills.length === 0) {
      setErrorMsg('Nama jabatan dan minimal 1 keahlian wajib harus diisi.');
      return;
    }

    setIsSaving(true);
    setErrorMsg(null);
    try {
      if (editingRole) {
        await apiService.updateRole(editingRole.id, {
          title,
          division,
          career_level: careerLevel,
          description,
          required_skills: parsedSkills,
        });
        setNotice(`Posisi jabatan "${title}" berhasil diperbarui.`);
      } else {
        await apiService.createRole({
          title,
          division,
          career_level: careerLevel,
          description: description || `Standar posisi ${title} pada divisi ${division}.`,
          required_skills: parsedSkills,
          is_active: true,
        });
        setNotice(`Posisi jabatan baru "${title}" berhasil ditambahkan.`);
      }
      setIsModalOpen(false);
      onRefresh();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.detail || 'Gagal menyimpan data jabatan.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (role: JobRole) => {
    if (!window.confirm(`Hapus posisi jabatan "${role.title}"?`)) return;
    try {
      await apiService.deleteRole(role.id);
      setNotice(`Posisi jabatan "${role.title}" telah dihapus.`);
      onRefresh();
    } catch {
      setErrorMsg('Gagal menghapus posisi jabatan.');
    }
  };

  const filtered = roles.filter(
    (r) =>
      !search ||
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.division.toLowerCase().includes(search.toLowerCase()) ||
      r.required_skills.some((s) => s.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 text-[11px] font-semibold border border-sky-200 mb-1.5">
            <Briefcase className="w-3.5 h-3.5" />
            <span>Manajemen Master Data Jabatan ({roles.length} Posisi)</span>
          </div>
          <h2 className="text-base font-bold text-slate-900 font-heading">
            Daftar Standar Posisi Jabatan & Syarat Keahlian
          </h2>
          <p className="text-xs text-slate-500">
            Kelola daftar jabatan yang menjadi acuan saat sistem mencocokkan CV kandidat.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-sm flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Jabatan Baru</span>
        </button>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>{notice}</span>
          </div>
          <button onClick={() => setNotice(null)} className="text-emerald-600 hover:text-emerald-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-subtle">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama jabatan, divisi, atau syarat skill (contoh: Backend, Data, Python)..."
            className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-sky-500 focus:bg-white"
          />
        </div>
      </div>

      {/* Role Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((role) => (
          <div
            key={role.id}
            className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle hover:border-slate-300 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-md border border-sky-100 uppercase">
                  {role.division}
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                    {role.career_level}
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Aktif
                  </span>
                </div>
              </div>

              <h3 className="text-sm font-bold text-slate-900 font-heading mt-2.5">{role.title}</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{role.description}</p>

              <div className="mt-3 pt-3 border-t border-slate-100">
                <div className="text-[11px] font-semibold text-slate-700 mb-1.5">
                  Keahlian Wajib ({role.required_skills.length} Skill):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {role.required_skills.map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium border border-slate-200"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-400">ID: {role.id}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openEditModal(role)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-sky-50 text-slate-700 hover:text-sky-700 text-xs font-semibold border border-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Jabatan</span>
                </button>
                <button
                  onClick={() => handleDelete(role)}
                  className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold border border-rose-200 flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Form Tambah / Edit Jabatan */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 font-heading">
                {editingRole ? `Edit Posisi Jabatan: ${editingRole.title}` : 'Tambah Posisi Jabatan Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Posisi Jabatan
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Mobile Flutter Developer"
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Divisi / Bidang
                  </label>
                  <input
                    type="text"
                    required
                    value={division}
                    onChange={(e) => setDivision(e.target.value)}
                    placeholder="Contoh: Mobile Engineering"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tingkatan Level
                  </label>
                  <input
                    type="text"
                    required
                    value={careerLevel}
                    onChange={(e) => setCareerLevel(e.target.value)}
                    placeholder="Contoh: Junior-Mid / Senior"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Deskripsi Singkat Tugas & Peran
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan tanggung jawab utama posisi jabatan ini..."
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Daftar Keahlian Wajib (Pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  required
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  placeholder="Contoh: Flutter, Dart, REST API, Git, Firebase"
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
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
