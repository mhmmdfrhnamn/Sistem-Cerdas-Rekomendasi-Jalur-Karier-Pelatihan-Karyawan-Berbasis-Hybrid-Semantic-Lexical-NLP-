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
import { apiService, extractApiError } from '../../services/api';
import { useToast } from '../common/ToastProvider';

interface TaxonomyCrudViewProps {
  taxonomies: SkillTaxonomy[];
  onRefresh: () => void;
  externalSearch?: string;
}

export const TaxonomyCrudView: React.FC<TaxonomyCrudViewProps> = ({
  taxonomies,
  onRefresh,
  externalSearch = '',
}) => {
  const { showToast, confirmAction } = useToast();
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTax, setEditingTax] = useState<SkillTaxonomy | null>(null);

  const [canonicalName, setCanonicalName] = useState('');
  const [category, setCategory] = useState('Software & Engineering');
  const [aliasesInput, setAliasesInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const closeModal = () => {
    setIsModalOpen(false);
    setModalError(null);
  };

  const openCreateModal = () => {
    setEditingTax(null);
    setCanonicalName('');
    setCategory('Mobile & Frontend');
    setAliasesInput('');
    setModalError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (tax: SkillTaxonomy) => {
    setEditingTax(tax);
    setCanonicalName(tax.canonical_name);
    setCategory(tax.category);
    setAliasesInput(tax.aliases.join(', '));
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAliases = aliasesInput
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    if (!canonicalName.trim()) {
      setModalError('Nama keahlian utama harus diisi.');
      return;
    }

    setIsSaving(true);
    setModalError(null);
    try {
      if (editingTax) {
        await apiService.updateTaxonomy(editingTax.id, {
          canonical_name: canonicalName,
          category,
          aliases: parsedAliases.length ? parsedAliases : [canonicalName.toLowerCase()],
        });
        const msg = `Kata kunci keahlian "${canonicalName}" berhasil diperbarui.`;
        setNotice(msg);
        showToast(msg, 'success');
      } else {
        await apiService.createTaxonomy({
          canonical_name: canonicalName,
          category,
          aliases: parsedAliases.length ? parsedAliases : [canonicalName.toLowerCase()],
        });
        const msg = `Kata kunci keahlian baru "${canonicalName}" berhasil ditambahkan ke kamus.`;
        setNotice(msg);
        showToast(msg, 'success');
      }
      closeModal();
      onRefresh();
    } catch (err: any) {
      setModalError(extractApiError(err, 'Gagal menyimpan kata kunci keahlian.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (tax: SkillTaxonomy) => {
    const confirmed = await confirmAction({
      title: 'Hapus Kata Kunci Skill?',
      message: `Hapus "${tax.canonical_name}" beserta seluruh sinonimnya dari kamus keahlian?`,
      confirmLabel: 'Ya, Hapus',
      danger: true,
    });
    if (!confirmed) return;

    setErrorMsg(null);
    try {
      await apiService.deleteTaxonomy(tax.id);
      const msg = `Kata kunci "${tax.canonical_name}" telah dihapus.`;
      setNotice(msg);
      showToast(msg, 'success');
      onRefresh();
    } catch (err: any) {
      const msg = extractApiError(err, 'Gagal menghapus kata kunci keahlian.');
      setErrorMsg(msg);
      showToast(msg, 'error');
    }
  };

  const activeQuery = (search || externalSearch).toLowerCase();
  const filtered = taxonomies.filter(
    (t) =>
      !activeQuery ||
      t.canonical_name.toLowerCase().includes(activeQuery) ||
      t.category.toLowerCase().includes(activeQuery) ||
      t.aliases.some((a) => a.toLowerCase().includes(activeQuery))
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

      {/* Spark Table Card for Taxonomy Dictionary */}
      <div className="spark-table-card">
        <div className="p-5 border-b border-[#0B130F]/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#6C7E75] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari keahlian utama, kategori, atau singkatan (misal: k8s, py, sql)..."
              className="w-full pl-10 pr-4 py-2.5 text-xs font-medium bg-[#FDFDFD] border border-[#0B130F]/10 focus:border-[#072F1F] rounded-[14px] outline-none transition-all"
            />
          </div>

          <div className="flex items-center gap-3">
            <span className="spark-badge spark-badge-forest">
              <Sliders className="w-3.5 h-3.5" />
              {filtered.length} / {taxonomies.length} Istilah
            </span>
            <button type="button" onClick={openCreateModal} className="spark-btn-primary">
              <Plus className="w-4 h-4 text-[#B4F105]" />
              <span>Tambah Skill</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAF9] border-b border-[#0B130F]/[0.08] text-[11px] font-bold uppercase tracking-wider text-[#6C7E75]">
                <th className="py-3.5 px-5">Keahlian Kanonikal</th>
                <th className="py-3.5 px-5">Kategori</th>
                <th className="py-3.5 px-5">Variasi Kata / Sinonim di CV</th>
                <th className="py-3.5 px-5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0B130F]/[0.05] text-sm">
              {filtered.map((tax) => (
                <tr key={tax.id} className="hover:bg-[#B4F105]/[0.05] transition-colors">
                  <td className="py-3.5 px-5 font-extrabold text-[#0B130F] whitespace-nowrap">
                    {tax.canonical_name}
                  </td>
                  <td className="py-3.5 px-5 whitespace-nowrap">
                    <span className="spark-badge spark-badge-forest">{tax.category}</span>
                  </td>
                  <td className="py-3.5 px-5">
                    <div className="flex flex-wrap gap-1.5">
                      {tax.aliases.map((alias) => (
                        <span
                          key={alias}
                          className="px-2.5 py-0.5 rounded-full bg-[#E2E8DF]/70 text-[#051C12] font-mono text-[11px] font-semibold"
                        >
                          {alias}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 px-5 whitespace-nowrap">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(tax)}
                        title="Edit Kamus"
                        className="spark-icon-action"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(tax)}
                        title="Hapus Kamus"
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
                  <td colSpan={4} className="py-10 text-center text-xs text-[#6C7E75]">
                    Tidak ada istilah kamus yang cocok dengan pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Spark Modal Tambah / Edit Kamus */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-[#051C12]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-[#E9EFEF] shadow-spark-lg w-full max-w-md p-7 space-y-5">
            <div className="flex items-center justify-between border-b border-[#E9EFEF] pb-4">
              <h3 className="text-base font-extrabold text-[#0B130F]">
                {editingTax ? `Edit Skill: ${editingTax.canonical_name}` : 'Tambah Kata Kunci Baru'}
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
                  Nama Keahlian Utama (Standar)
                </label>
                <input
                  type="text"
                  required
                  value={canonicalName}
                  onChange={(e) => setCanonicalName(e.target.value)}
                  placeholder="Contoh: Flutter"
                  className="spark-input"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                  Kategori Keahlian
                </label>
                <input
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Contoh: Mobile Development / Data & AI"
                  className="spark-input"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                  Variasi Kata / Singkatan (Pisahkan koma)
                </label>
                <input
                  type="text"
                  value={aliasesInput}
                  onChange={(e) => setAliasesInput(e.target.value)}
                  placeholder="flutter, flutter sdk, dart flutter"
                  className="spark-input"
                />
                <p className="text-[11px] text-[#6C7E75] mt-1.5">
                  Setiap variasi yang ditulis kandidat di CV akan otomatis dinormalisasi ke nama
                  keahlian utama.
                </p>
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
