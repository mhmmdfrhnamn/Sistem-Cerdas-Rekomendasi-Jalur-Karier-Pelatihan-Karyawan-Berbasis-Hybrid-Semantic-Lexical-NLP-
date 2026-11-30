import React, { useState } from 'react';
import {
  Sliders,
  Plus,
  Search,
  Edit3,
  Trash2,
  Check,
  X,
  AlertCircle,
} from 'lucide-react';
import { SkillTaxonomy } from '../../types';
import { apiService } from '../../services/api';

interface TaxonomyCrudViewProps {
  taxonomies: SkillTaxonomy[];
  onRefresh: () => void;
}

export const TaxonomyCrudView: React.FC<TaxonomyCrudViewProps> = ({ taxonomies, onRefresh }) => {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTax, setEditingTax] = useState<SkillTaxonomy | null>(null);

  const [canonicalName, setCanonicalName] = useState('');
  const [category, setCategory] = useState('Software & Engineering');
  const [aliasesInput, setAliasesInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openCreateModal = () => {
    setEditingTax(null);
    setCanonicalName('');
    setCategory('Mobile & Frontend');
    setAliasesInput('');
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const openEditModal = (tax: SkillTaxonomy) => {
    setEditingTax(tax);
    setCanonicalName(tax.canonical_name);
    setCategory(tax.category);
    setAliasesInput(tax.aliases.join(', '));
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAliases = aliasesInput
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    if (!canonicalName.trim()) {
      setErrorMsg('Nama keahlian utama harus diisi.');
      return;
    }

    setIsSaving(true);
    setErrorMsg(null);
    try {
      if (editingTax) {
        await apiService.updateTaxonomy(editingTax.id, {
          canonical_name: canonicalName,
          category,
          aliases: parsedAliases.length ? parsedAliases : [canonicalName.toLowerCase()],
        });
        setNotice(`Kata kunci keahlian "${canonicalName}" berhasil diperbarui.`);
      } else {
        await apiService.createTaxonomy({
          canonical_name: canonicalName,
          category,
          aliases: parsedAliases.length ? parsedAliases : [canonicalName.toLowerCase()],
        });
        setNotice(`Kata kunci keahlian baru "${canonicalName}" berhasil ditambahkan ke kamus.`);
      }
      setIsModalOpen(false);
      onRefresh();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.detail || 'Gagal menyimpan kata kunci keahlian.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (tax: SkillTaxonomy) => {
    if (!window.confirm(`Hapus keahlian "${tax.canonical_name}" dari kamus?`)) return;
    try {
      await apiService.deleteTaxonomy(tax.id);
      setNotice(`Kata kunci "${tax.canonical_name}" telah dihapus.`);
      onRefresh();
    } catch {
      setErrorMsg('Gagal menghapus kata kunci keahlian.');
    }
  };

  const filtered = taxonomies.filter(
    (t) =>
      !search ||
      t.canonical_name.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase()) ||
      t.aliases.some((a) => a.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[11px] font-semibold border border-purple-200 mb-1.5">
            <Sliders className="w-3.5 h-3.5" />
            <span>Kamus Kata Kunci & Sinonim Skill ({taxonomies.length} Keahlian)</span>
          </div>
          <h2 className="text-base font-bold text-slate-900 font-heading">
            Daftar Keahlian & Variasi Singkatan di CV
          </h2>
          <p className="text-xs text-slate-500">
            Atur bagaimana sistem mengenali berbagai singkatan di CV (contoh: ketik "k8s" di CV otomatis dikenali sebagai "Kubernetes").
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-sm flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Kata Kunci Skill</span>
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
            placeholder="Cari nama keahlian utama, kategori, atau variasi singkatan (contoh: k8s, reactjs, sql)..."
            className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-sky-500 focus:bg-white"
          />
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {filtered.map((tax) => (
          <div
            key={tax.id}
            className="bg-white p-4 rounded-xl border border-slate-200 shadow-subtle flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-slate-900 font-heading">
                  {tax.canonical_name}
                </span>
                <span className="text-[10px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                  {tax.category}
                </span>
              </div>

              <div className="mt-3">
                <div className="text-[11px] text-slate-500 mb-1.5">
                  Variasi Kata di CV yang Dikenali Otomatis:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {tax.aliases.map((alias) => (
                    <span
                      key={alias}
                      className="px-2 py-0.5 rounded bg-sky-50 text-sky-800 border border-sky-200/80 font-mono text-[11px]"
                    >
                      {alias}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-2.5 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                onClick={() => openEditModal(tax)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-50 text-slate-700 hover:text-sky-700 text-[11px] font-semibold border border-slate-200 flex items-center gap-1 cursor-pointer"
              >
                <Edit3 className="w-3 h-3" />
                <span>Edit</span>
              </button>
              <button
                onClick={() => handleDelete(tax)}
                className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-[11px] font-semibold border border-rose-200 flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Hapus</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Tambah / Edit Kamus Skill */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 font-heading">
                {editingTax ? `Edit Keahlian: ${editingTax.canonical_name}` : 'Tambah Kata Kunci Skill Baru'}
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
                  Nama Keahlian Utama (Standar)
                </label>
                <input
                  type="text"
                  required
                  value={canonicalName}
                  onChange={(e) => setCanonicalName(e.target.value)}
                  placeholder="Contoh: Flutter"
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kategori Keahlian
                </label>
                <input
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Contoh: Mobile Development / Data & AI"
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Variasi Kata / Singkatan di CV (Pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  value={aliasesInput}
                  onChange={(e) => setAliasesInput(e.target.value)}
                  placeholder="Contoh: flutter, flutter sdk, dart flutter"
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-sky-500 focus:bg-white"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Jika kandidat menulis salah satu kata di atas di CV-nya, sistem akan otomatis mengenalinya.
                </p>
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
                  {isSaving ? 'Menyimpan...' : 'Simpan ke Kamus'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
