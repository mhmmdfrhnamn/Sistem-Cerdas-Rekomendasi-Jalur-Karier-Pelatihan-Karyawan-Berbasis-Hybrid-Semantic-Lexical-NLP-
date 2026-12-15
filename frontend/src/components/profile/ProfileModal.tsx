import React, { useState, useEffect } from 'react';
import { X, User, KeyRound, Check, AlertCircle } from 'lucide-react';
import { UserProfile } from '../../types';
import { apiService, extractApiError } from '../../services/api';

interface ProfileModalProps {
  isOpen: boolean;
  user: UserProfile;
  onClose: () => void;
  onProfileUpdated: (updated: UserProfile) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  user,
  onClose,
  onProfileUpdated,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'profile' | 'password'>('profile');

  // Edit Profile State
  const [fullName, setFullName] = useState(user.full_name);
  const [currentTitle, setCurrentTitle] = useState(user.current_title || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Change Password State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setFullName(user.full_name);
      setCurrentTitle(user.current_title || '');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setNotice(null);
      setErrorMsg(null);
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setNotice(null);
    setErrorMsg(null);
    try {
      const updated = await apiService.updateProfile({
        full_name: fullName.trim(),
        current_title: currentTitle.trim(),
      });
      onProfileUpdated(updated);
      setNotice('Informasi profil Anda berhasil diperbarui.');
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Gagal memperbarui profil.'));
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setErrorMsg(null);

    if (newPassword !== confirmPassword) {
      setErrorMsg('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }

    setIsSavingPassword(true);
    try {
      const res = await apiService.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setNotice(res.message || 'Kata sandi berhasil diperbarui.');
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Gagal mengganti kata sandi.'));
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#051C12]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-[24px] border border-[#E9EFEF] shadow-spark-lg w-full max-w-md p-6 sm:p-7 space-y-5">
        <div className="flex items-center justify-between border-b border-[#E9EFEF] pb-4">
          <div>
            <h3 className="text-base font-extrabold text-[#0B130F]">Profil &amp; Keamanan Akun</h3>
            <p className="text-xs text-[#6C7E75] mt-0.5">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-[10px] hover:bg-[#F4F6F5] text-[#6C7E75] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-tab Switcher */}
        <div className="grid grid-cols-2 gap-1.5 bg-[#F4F6F5] p-1 rounded-[14px] border border-[#E9EFEF]">
          <button
            type="button"
            onClick={() => {
              setActiveSubTab('profile');
              setNotice(null);
              setErrorMsg(null);
            }}
            className={`py-2 px-3 rounded-[10px] text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'profile'
                ? 'bg-[#072F1F] text-white shadow-xs'
                : 'text-[#6C7E75] hover:text-[#0B130F]'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Edit Profil</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveSubTab('password');
              setNotice(null);
              setErrorMsg(null);
            }}
            className={`py-2 px-3 rounded-[10px] text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === 'password'
                ? 'bg-[#072F1F] text-white shadow-xs'
                : 'text-[#6C7E75] hover:text-[#0B130F]'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Ganti Sandi</span>
          </button>
        </div>

        {notice && (
          <div className="p-3.5 rounded-[14px] bg-[#F0FDF4] border border-[#BBF7D0] text-xs font-semibold text-[#166534] flex items-center gap-2">
            <Check className="w-4 h-4 flex-shrink-0 text-[#22C55E]" />
            <span>{notice}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 rounded-[14px] bg-[#FEF2F2] border border-[#FECACA] text-xs font-semibold text-[#991B1B] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-[#EF4444]" />
            <span>{errorMsg}</span>
          </div>
        )}

        {activeSubTab === 'profile' ? (
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#0B130F] mb-1.5">Nama Lengkap</label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="spark-input"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                Jabatan / Posisi Saat Ini
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={currentTitle}
                onChange={(e) => setCurrentTitle(e.target.value)}
                className="spark-input"
              />
            </div>

            <div className="pt-3 border-t border-[#E9EFEF] flex justify-end gap-2.5">
              <button type="button" onClick={onClose} className="spark-btn-light">
                Tutup
              </button>
              <button type="submit" disabled={isSavingProfile} className="spark-btn-primary">
                {isSavingProfile ? 'Menyimpan...' : 'Simpan Profil'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                Kata Sandi Saat Ini
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="spark-input"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                Kata Sandi Baru (min. 8 karakter, huruf &amp; angka)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="spark-input"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                Konfirmasi Kata Sandi Baru
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="spark-input"
              />
            </div>

            <div className="pt-3 border-t border-[#E9EFEF] flex justify-end gap-2.5">
              <button type="button" onClick={onClose} className="spark-btn-light">
                Tutup
              </button>
              <button type="submit" disabled={isSavingPassword} className="spark-btn-primary">
                {isSavingPassword ? 'Memproses...' : 'Perbarui Sandi'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
