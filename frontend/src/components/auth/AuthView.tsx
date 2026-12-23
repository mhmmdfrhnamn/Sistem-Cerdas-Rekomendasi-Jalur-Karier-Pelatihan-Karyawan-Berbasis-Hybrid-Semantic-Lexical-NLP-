import React, { useState } from 'react';
import {
  Mail,
  Lock,
  User as UserIcon,
  ShieldCheck,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
} from 'lucide-react';
import { UserProfile } from '../../types';
import { apiService, extractApiError } from '../../services/api';
import { SparkAsterisk } from '../common/SparkDecor';

interface AuthViewProps {
  onAuthSuccess: (user: UserProfile, token: string) => void;
  initialMode?: 'login' | 'register';
  onBackToLanding?: () => void;
  onOpenLegal?: (section: 'privacy' | 'terms') => void;
}

export const AuthView: React.FC<AuthViewProps> = ({
  onAuthSuccess,
  initialMode = 'login',
  onBackToLanding,
  onOpenLegal,
}) => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [currentTitle, setCurrentTitle] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    try {
      if (mode === 'login') {
        const res = await apiService.login(email.trim(), password);
        onAuthSuccess(res.user, res.access_token);
      } else {
        if (!fullName.trim()) {
          setErrorMsg('Harap isi nama lengkap Anda.');
          setIsLoading(false);
          return;
        }
        const res = await apiService.register(
          fullName.trim(),
          email.trim(),
          password,
          'employee',
          currentTitle.trim() || 'Kandidat / Karyawan'
        );
        onAuthSuccess(res.user, res.access_token);
      }
    } catch (err: unknown) {
      setErrorMsg(
        extractApiError(
          err,
          'Gagal terhubung ke server. Periksa koneksi jaringan atau coba beberapa saat lagi.'
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F5] flex items-center justify-center p-5 sm:p-8 relative overflow-hidden font-sans">
      {/* Spark Admin Signature Ambient Radial Lime Glows */}
      <div
        className="pointer-events-none fixed -top-16 -left-16 w-[340px] h-[340px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(180, 241, 5, 0.22) 0%, rgba(180, 241, 5, 0) 70%)',
        }}
      />
      <div
        className="pointer-events-none fixed -bottom-24 -right-16 w-[440px] h-[440px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(7, 47, 31, 0.12) 0%, rgba(7, 47, 31, 0) 70%)',
        }}
      />

      {/* Centered Spark Login Card */}
      <div className="relative z-10 w-full max-w-[470px] bg-white border border-[#E9EFEF] rounded-[24px] p-7 sm:p-10 shadow-spark-lg transition-all">
        {onBackToLanding && (
          <button
            type="button"
            onClick={onBackToLanding}
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#6C7E75] hover:text-[#072F1F] transition-colors cursor-pointer"
          >
            <span>&larr; Kembali ke Beranda</span>
          </button>
        )}
        {/* Brand Identity */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="inline-flex items-center gap-3 mb-2.5">
            <div className="w-10 h-10 rounded-[12px] bg-[#072F1F] flex items-center justify-center shadow-spark-sm">
              <SparkAsterisk className="w-5 h-5 animate-spark-spin" color="#B4F105" />
            </div>
            <span className="text-[1.68rem] font-bold text-[#051C12] tracking-[-0.03em] leading-none">
              Talenta
            </span>
          </div>
          <p className="text-[0.875rem] text-[#6C7E75] font-medium">
            {mode === 'login'
              ? 'Masuk ke portal pemetaan karier & pelatihan cerdas Anda'
              : 'Buat akun baru untuk menyimpan riwayat analisis karier Anda'}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 p-1 bg-[#F4F6F5] rounded-[14px] border border-[#E9EFEF] mb-6">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg(null);
            }}
            className={`py-2.5 text-xs font-bold rounded-[10px] transition-all cursor-pointer ${
              mode === 'login'
                ? 'bg-[#072F1F] text-white shadow-spark-sm'
                : 'text-[#6C7E75] hover:text-[#0B130F]'
            }`}
          >
            Masuk Akun
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMsg(null);
            }}
            className={`py-2.5 text-xs font-bold rounded-[10px] transition-all cursor-pointer ${
              mode === 'register'
                ? 'bg-[#072F1F] text-white shadow-spark-sm'
                : 'text-[#6C7E75] hover:text-[#0B130F]'
            }`}
          >
            Daftar Baru
          </button>
        </div>

        {errorMsg && (
          <div className="mb-5 p-3.5 rounded-[14px] bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B] flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-[#EF4444] flex-shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-[0.8rem] font-bold text-[#0B130F] mb-1.5">
                  Nama Lengkap
                </label>
                <div className="relative flex items-center">
                  <UserIcon className="w-[18px] h-[18px] text-[#6C7E75] absolute left-4 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Andi Pratama"
                    className="w-full bg-[#F4F6F5] border border-[#E9EFEF] focus:bg-white focus:border-[#072F1F] focus:ring-4 focus:ring-[#B4F105]/20 rounded-[14px] py-3 pl-11 pr-4 text-[0.88rem] font-semibold text-[#0B130F] outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[0.8rem] font-bold text-[#0B130F] mb-1.5">
                  Posisi / Profesi Saat Ini
                </label>
                <input
                  type="text"
                  value={currentTitle}
                  onChange={(e) => setCurrentTitle(e.target.value)}
                  placeholder="Contoh: Mahasiswa / Junior Developer / Staf"
                  className="w-full bg-[#F4F6F5] border border-[#E9EFEF] focus:bg-white focus:border-[#072F1F] focus:ring-4 focus:ring-[#B4F105]/20 rounded-[14px] py-3 px-4 text-[0.88rem] font-semibold text-[#0B130F] outline-none transition-all"
                />
                <p className="text-[11px] text-[#6C7E75] mt-1">
                  Akun pendaftaran baru otomatis berperan sebagai <strong>Karyawan / Kandidat</strong>.
                </p>
              </div>
            </>
          )}

          <div>
            <label className="block text-[0.8rem] font-bold text-[#0B130F] mb-1.5">
              Alamat Email
            </label>
            <div className="relative flex items-center">
              <Mail className="w-[18px] h-[18px] text-[#6C7E75] absolute left-4 pointer-events-none" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@perusahaan.com"
                className="w-full bg-[#F4F6F5] border border-[#E9EFEF] focus:bg-white focus:border-[#072F1F] focus:ring-4 focus:ring-[#B4F105]/20 rounded-[14px] py-3 pl-11 pr-4 text-[0.88rem] font-semibold text-[#0B130F] outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-[0.8rem] font-bold text-[#0B130F] mb-1.5">
              Kata Sandi
            </label>
            <div className="relative flex items-center">
              <Lock className="w-[18px] h-[18px] text-[#6C7E75] absolute left-4 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'login' ? 'Masukkan kata sandi' : 'Minimal 8 karakter'}
                className="w-full bg-[#F4F6F5] border border-[#E9EFEF] focus:bg-white focus:border-[#072F1F] focus:ring-4 focus:ring-[#B4F105]/20 rounded-[14px] py-3 pl-11 pr-11 text-[0.88rem] font-semibold text-[#0B130F] outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Tampilkan sandi"
                className="absolute right-4 text-[#6C7E75] hover:text-[#072F1F] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
              </button>
            </div>
            {mode === 'login' && (
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot');
                    setErrorMsg(null);
                    setResetNotice(null);
                  }}
                  className="text-xs font-bold text-[#072F1F] hover:underline cursor-pointer"
                >
                  Lupa kata sandi?
                </button>
              </div>
            )}
            {mode === 'register' && (
              <p className="text-[11px] text-[#6C7E75] mt-1">
                Gunakan minimal 8 karakter dengan kombinasi huruf dan angka.
              </p>
            )}
          </div>

          {mode === 'register' && (
            <label className="flex items-start gap-2.5 text-[11.5px] text-[#4A5D54] cursor-pointer pt-1">
              <input
                type="checkbox"
                required
                checked={acceptedPrivacy}
                onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                className="mt-0.5 accent-[#072F1F]"
              />
              <span>
                Saya menyetujui{' '}
                <button
                  type="button"
                  onClick={() => onOpenLegal?.('privacy')}
                  className="font-bold text-[#072F1F] underline cursor-pointer"
                >
                  Kebijakan Privasi
                </button>{' '}
                dan{' '}
                <button
                  type="button"
                  onClick={() => onOpenLegal?.('terms')}
                  className="font-bold text-[#072F1F] underline cursor-pointer"
                >
                  Syarat &amp; Ketentuan
                </button>{' '}
                pengolahan CV oleh Talenta.
              </span>
            </label>
          )}

          {mode === 'forgot' && (
            <div className="space-y-3 p-4 rounded-[16px] bg-[#F4F6F5] border border-[#E9EFEF]">
              <div className="text-xs font-bold text-[#072F1F]">
                Reset Kata Sandi via Token Keamanan
              </div>
              {resetNotice && (
                <div className="p-2.5 rounded-[10px] bg-[#ECFDF5] border border-[#A7F3D0] text-[11.5px] text-[#166534] font-medium break-all">
                  {resetNotice}
                </div>
              )}
              <button
                type="button"
                disabled={isLoading || !email.trim()}
                onClick={async () => {
                  setErrorMsg(null);
                  setIsLoading(true);
                  try {
                    const res = await apiService.forgotPassword(email.trim());
                    if (res.dev_reset_token) {
                      setResetToken(res.dev_reset_token);
                      setResetNotice(`${res.message} (Token lokal otomatis diisi di bawah.)`);
                    } else {
                      setResetNotice(res.message);
                    }
                  } catch (err) {
                    setErrorMsg(extractApiError(err, 'Gagal meminta token reset kata sandi.'));
                  } finally {
                    setIsLoading(false);
                  }
                }}
                className="spark-btn-light w-full !py-2 !text-xs"
              >
                1. Kirim Permintaan Reset
              </button>
              <input
                type="text"
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                placeholder="Tempel kode/token reset"
                className="spark-input !text-xs"
              />
              <input
                type="password"
                value={resetNewPassword}
                onChange={(e) => setResetNewPassword(e.target.value)}
                placeholder="Kata sandi baru (min. 8 karakter, huruf & angka)"
                className="spark-input !text-xs"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMsg(null);
                  }}
                  className="spark-btn-light flex-1 !py-2 !text-xs"
                >
                  Kembali Login
                </button>
                <button
                  type="button"
                  disabled={isLoading || !resetToken.trim() || !resetNewPassword.trim()}
                  onClick={async () => {
                    setErrorMsg(null);
                    setIsLoading(true);
                    try {
                      const res = await apiService.resetPassword(resetToken.trim(), resetNewPassword);
                      setResetNotice(res.message);
                      setPassword(resetNewPassword);
                      setMode('login');
                    } catch (err) {
                      setErrorMsg(extractApiError(err, 'Gagal mengatur ulang kata sandi.'));
                    } finally {
                      setIsLoading(false);
                    }
                  }}
                  className="spark-btn-primary flex-1 !py-2 !text-xs"
                >
                  2. Simpan Sandi Baru
                </button>
              </div>
            </div>
          )}

          {mode !== 'forgot' && (
            <button
              type="submit"
              disabled={isLoading || (mode === 'register' && !acceptedPrivacy)}
              className="w-full mt-2 bg-[#072F1F] hover:bg-[#051C12] text-white font-bold text-[0.92rem] py-3.5 rounded-[14px] shadow-spark-sm hover:shadow-spark-lime transition-all flex items-center justify-center gap-2 group cursor-pointer disabled:opacity-50"
            >
              <span>
                {isLoading
                  ? 'Memproses...'
                  : mode === 'login'
                    ? 'Masuk ke Portal'
                    : 'Daftar & Masuk'}
              </span>
              <ArrowRight className="w-4 h-4 text-[#B4F105] transition-transform group-hover:translate-x-1" />
            </button>
          )}
        </form>

        {/* Privacy Assurance Footer */}
        <div className="mt-6 pt-5 border-t border-[#E9EFEF] flex items-center justify-center gap-2 text-[11px] font-medium text-[#6C7E75] text-center">
          <ShieldCheck className="w-4 h-4 text-[#072F1F] flex-shrink-0" />
          <span>Privasi CV terlindungi: Email, Nomor HP &amp; NIK disensor otomatis.</span>
        </div>
      </div>
    </div>
  );
};
