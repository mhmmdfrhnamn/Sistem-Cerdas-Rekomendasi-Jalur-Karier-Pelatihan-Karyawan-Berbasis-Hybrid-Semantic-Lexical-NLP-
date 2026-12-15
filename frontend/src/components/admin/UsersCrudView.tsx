import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Trash2,
  Check,
  X,
  AlertCircle,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { UserProfile, UserRole } from '../../types';
import { apiService, extractApiError } from '../../services/api';
import { useToast } from '../common/ToastProvider';

interface UsersCrudViewProps {
  currentUserId: string;
  externalSearch?: string;
  onRefresh?: () => void;
}

const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Admin Sistem',
  hrd: 'Manajer HRD',
  employee: 'Karyawan / Kandidat',
};

const ROLE_BADGE_CLASS: Record<UserRole, string> = {
  admin: 'spark-badge-forest',
  hrd: 'spark-badge-warning',
  employee: 'spark-badge-success',
};

export const UsersCrudView: React.FC<UsersCrudViewProps> = ({
  currentUserId,
  externalSearch = '',
  onRefresh,
}) => {
  const { showToast, confirmAction } = useToast();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('hrd');
  const [currentTitle, setCurrentTitle] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [updatingRoleId, setUpdatingRoleId] = useState<string | null>(null);

  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await apiService.getUsers();
      setUsers(data);
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Gagal memuat daftar akun pengguna.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const openCreateModal = () => {
    setFullName('');
    setEmail('');
    setPassword('');
    setRole('hrd');
    setCurrentTitle('');
    setModalError(null);
    setIsModalOpen(true);
  };

  const closeCreateModal = () => {
    setIsModalOpen(false);
    setModalError(null);
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setModalError(null);
    try {
      const created = await apiService.adminCreateUser({
        full_name: fullName.trim(),
        email: email.trim(),
        password,
        role,
        current_title: currentTitle.trim() || undefined,
      });
      setIsModalOpen(false);
      setModalError(null);
      const msg = `Akun baru "${created.full_name}" (${ROLE_LABELS[created.role]}) berhasil dibuat.`;
      setNotice(msg);
      showToast(msg, 'success');
      await loadUsers();
      onRefresh?.();
    } catch (err) {
      setModalError(extractApiError(err, 'Gagal membuat akun pengguna baru.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleRoleChange = async (user: UserProfile, nextRole: UserRole) => {
    if (user.role === nextRole) return;
    setUpdatingRoleId(user.id);
    setErrorMsg(null);
    try {
      await apiService.adminUpdateUserRole(user.id, nextRole);
      const msg = `Peran "${user.full_name}" diperbarui menjadi ${ROLE_LABELS[nextRole]}.`;
      setNotice(msg);
      showToast(msg, 'success');
      await loadUsers();
      onRefresh?.();
    } catch (err) {
      const msg = extractApiError(err, 'Gagal mengubah peran pengguna.');
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setUpdatingRoleId(null);
    }
  };

  const handleDeleteUser = async (user: UserProfile) => {
    const confirmed = await confirmAction({
      title: 'Hapus Akun Pengguna?',
      message: `Hapus akun "${user.full_name}" (${user.email}) secara permanen? Tindakan ini tidak dapat dibatalkan.`,
      confirmLabel: 'Ya, Hapus Akun',
      danger: true,
    });
    if (!confirmed) return;

    setErrorMsg(null);
    try {
      const res = await apiService.adminDeleteUser(user.id);
      const msg = res?.message || `Akun "${user.email}" berhasil dihapus.`;
      setNotice(msg);
      showToast(msg, 'success');
      await loadUsers();
      onRefresh?.();
    } catch (err) {
      const msg = extractApiError(err, 'Gagal menghapus akun pengguna.');
      setErrorMsg(msg);
      showToast(msg, 'error');
    }
  };

  const query = (search || externalSearch).toLowerCase();
  const filtered = users.filter((u) => {
    const matchesQuery =
      !query ||
      u.full_name.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query) ||
      (u.current_title || '').toLowerCase().includes(query);
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesQuery && matchesRole;
  });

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

      <div className="spark-table-card">
        <div className="p-5 border-b border-[#0B130F]/[0.06] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#6C7E75] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, email, atau jabatan pengguna..."
                className="w-full pl-10 pr-4 py-2.5 text-xs font-medium bg-[#FDFDFD] border border-[#0B130F]/10 focus:border-[#072F1F] rounded-[14px] outline-none transition-all"
              />
            </div>

            <div className="flex items-center bg-[#F4F6F5] p-1 rounded-[12px] border border-[#E9EFEF] self-start">
              {(
                [
                  { id: 'all', label: 'Semua' },
                  { id: 'admin', label: 'Admin' },
                  { id: 'hrd', label: 'HRD' },
                  { id: 'employee', label: 'Karyawan' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setRoleFilter(f.id)}
                  className={`px-2.5 py-1 rounded-[8px] text-[11px] font-bold transition-all cursor-pointer ${
                    roleFilter === f.id
                      ? 'bg-[#072F1F] text-white'
                      : 'text-[#6C7E75] hover:text-[#0B130F]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="spark-badge spark-badge-forest">
              <Users className="w-3.5 h-3.5" />
              {filtered.length} / {users.length} Akun
            </span>
            <button
              type="button"
              onClick={loadUsers}
              disabled={isLoading}
              title="Muat Ulang Daftar Akun"
              className="spark-icon-action"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
            <button type="button" onClick={openCreateModal} className="spark-btn-primary">
              <UserPlus className="w-4 h-4 text-[#B4F105]" />
              <span>Tambah Pengguna</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAF9] border-b border-[#0B130F]/[0.08] text-[11px] font-bold uppercase tracking-wider text-[#6C7E75]">
                <th className="py-3.5 px-5">Pengguna</th>
                <th className="py-3.5 px-5">Jabatan</th>
                <th className="py-3.5 px-5">Peran (RBAC)</th>
                <th className="py-3.5 px-5">Ubah Peran</th>
                <th className="py-3.5 px-5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0B130F]/[0.05] text-sm">
              {filtered.map((user) => {
                const isSelf = user.id === currentUserId;
                return (
                  <tr key={user.id} className="hover:bg-[#B4F105]/[0.05] transition-colors">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-[12px] bg-[#051C12] text-[#B4F105] font-extrabold text-xs flex items-center justify-center flex-shrink-0">
                          {user.full_name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-[#0B130F] flex items-center gap-2">
                            <span className="truncate">{user.full_name}</span>
                            {isSelf && (
                              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#B4F105]/30 text-[#051C12]">
                                Akun Anda
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-[#6C7E75] truncate">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-5 text-xs font-semibold text-[#0B130F]">
                      {user.current_title || '-'}
                    </td>
                    <td className="py-4 px-5 whitespace-nowrap">
                      <span className={`spark-badge ${ROLE_BADGE_CLASS[user.role]}`}>
                        <ShieldCheck className="w-3 h-3" />
                        {ROLE_LABELS[user.role]}
                      </span>
                    </td>
                    <td className="py-4 px-5 whitespace-nowrap">
                      <select
                        value={user.role}
                        disabled={isSelf || updatingRoleId === user.id}
                        onChange={(e) => handleRoleChange(user, e.target.value as UserRole)}
                        className="text-xs font-bold bg-[#FDFDFD] border border-[#0B130F]/15 rounded-[10px] px-2.5 py-1.5 outline-none focus:border-[#072F1F] disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <option value="employee">Karyawan</option>
                        <option value="hrd">Manajer HRD</option>
                        <option value="admin">Admin Sistem</option>
                      </select>
                    </td>
                    <td className="py-4 px-5 text-center whitespace-nowrap">
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => handleDeleteUser(user)}
                        title={isSelf ? 'Tidak dapat menghapus akun sendiri' : 'Hapus Akun'}
                        className="spark-icon-action spark-icon-action-danger disabled:opacity-35 disabled:cursor-not-allowed"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {!isLoading && filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-xs text-[#6C7E75]">
                    Tidak ada akun pengguna yang cocok dengan filter pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3.5 border-t border-[#0B130F]/[0.06] flex items-center justify-between text-xs text-[#6C7E75]">
          <span>Menampilkan {filtered.length} akun terdaftar</span>
          <span className="font-bold text-[#072F1F]">Manajemen Akses RBAC</span>
        </div>
      </div>

      {/* Modal Tambah Akun Resmi (HRD / Admin / Karyawan) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-[#051C12]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-[#E9EFEF] shadow-spark-lg w-full max-w-lg p-7 space-y-5">
            <div className="flex items-center justify-between border-b border-[#E9EFEF] pb-4">
              <h3 className="text-base font-extrabold text-[#0B130F]">
                Buat Akun Pengguna Resmi Baru
              </h3>
              <button
                type="button"
                onClick={closeCreateModal}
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

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: Rina Kartika, M.Psi"
                  className="spark-input"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                  Alamat Email Resmi
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rina.hrd@talenta.ai"
                  className="spark-input"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                    Peran Akun (Role)
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="spark-input"
                  >
                    <option value="hrd">Manajer HRD</option>
                    <option value="admin">Admin Sistem</option>
                    <option value="employee">Karyawan / Kandidat</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                    Jabatan (Opsional)
                  </label>
                  <input
                    type="text"
                    value={currentTitle}
                    onChange={(e) => setCurrentTitle(e.target.value)}
                    placeholder="HRD & Talent Lead"
                    className="spark-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                  Kata Sandi Awal (min. 8 karakter, huruf &amp; angka)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter kombinasi huruf & angka"
                  className="spark-input"
                />
              </div>

              <div className="pt-3 border-t border-[#E9EFEF] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={closeCreateModal}
                  className="spark-btn-light"
                >
                  Batal
                </button>
                <button type="submit" disabled={isSaving} className="spark-btn-primary">
                  {isSaving ? 'Menyimpan...' : 'Buat Akun'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
