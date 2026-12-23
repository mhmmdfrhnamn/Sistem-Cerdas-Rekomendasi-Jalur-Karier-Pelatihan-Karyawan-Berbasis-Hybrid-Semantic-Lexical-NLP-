import React, { useState } from 'react';
import {
  Mail,
  Lock,
  User as UserIcon,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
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
    <div className="min-h-screen bg-white grid grid-cols-1 lg:grid-cols-12 font-sans">
      {/* LEFT PANEL: Ultra-Clean Minimalist Brand Canvas */}
      <div className="hidden lg:flex lg:col-span-5 bg-[#072F1F] text-white p-12 flex-col justify-between relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-28 -left-28 w-[380px] h-[380px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(180, 241, 5, 0.14) 0%, rgba(180, 241, 5, 0) 70%)',
          }}
        />
        <SparkAsterisk className="w-[260px] h-[260px] absolute -bottom-24 -right-24 opacity-[0.07] pointer-events-none" />

        {/* Top Logo */}
        <button
          type="button"
          onClick={onBackToLanding}
          className="relative z-10 inline-flex items-center gap-2.5 w-fit cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-[11px] bg-white/10 border border-white/15 flex items-center justify-center">
            <SparkAsterisk className="w-[18px] h-[18px]" color="#B4F105" />
          </div>
          <span className="text-[1.25rem] font-bold tracking-[-0.03em] text-white">
            Talenta
          </span>
        </button>

        {/* Minimal Editorial Statement */}
        <div className="relative z-10 max-w-sm space-y-4">
          <h2 className="text-[2rem] font-bold leading-[1.18] tracking-[-0.03em] text-white">
            Temukan arah karier yang paling sesuai dengan potensimu.
          </h2>
          <p className="text-sm text-[#A7C4B5] leading-relaxed">
            Pemetaan karier cerdas dengan perlindungan privasi CV otomatis.
          </p>
        </div>

        {/* Subtle Minimal Footer */}
        <div className="relative z-10 text-xs text-[#6C8A7C]">
          &copy; {new Date().getFullYear()} Talenta
        </div>
      </div>

      {/* RIGHT PANEL: Clean, Focused Auth Form */}
      <div className="lg:col-span-7 flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-20">
        {/* Top Back Link */}
        <div className="flex items-center justify-between">
          {onBackToLanding ? (
            <button
              type="button"
              onClick={onBackToLanding}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6C7E75] hover:text-[#072F1F] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Beranda</span>
            </button>
          ) : (
            <div />
          )}

          {/* Mobile Logo */}
          <div className="flex lg:hidden items-center gap-2">
            <div className="w-8 h-8 rounded-[10px] bg-[#072F1F] flex items-center justify-center">
              <SparkAsterisk className="w-4 h-4" color="#B4F105" />
            </div>
            <span className="text-base font-bold text-[#051C12] tracking-[-0.03em]">
              Talenta
            </span>
          </div>
        </div>

        {/* Centered Narrow Form Column */}
        <div className="w-full max-w-[400px] mx-auto my-auto py-8">
          <div className="mb-7">
            <h1 className="text-[1.65rem] font-bold text-[#051C12] tracking-[-0.03em]">
              {mode === 'login'
                ? 'Masuk ke Talenta'
                : mode === 'register'
                  ? 'Buat akun baru'
                  : 'Atur ulang kata sandi'}
            </h1>
            <p className="text-sm text-[#6C7E75] mt-1">
              {mode === 'login'
                ? 'Masukkan email dan kata sandi Anda.'
                : mode === 'register'
                  ? 'Gratis dan hanya butuh kurang dari satu menit.'
                  : 'Masukkan email akun Anda untuk menerima kode reset.'}
            </p>
          </div>

          {errorMsg && (
            <div className="mb-5 p-3.5 rounded-[12px] bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B] flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-[#EF4444] flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleFormSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                    Nama Lengkap
                  </label>
                  <div className="relative flex items-center">
                    <UserIcon className="w-4 h-4 text-[#94A3B8] absolute left-3.5 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Andi Pratama"
                      className="w-full bg-white border border-[#DCE5E0] focus:border-[#072F1F] focus:ring-4 focus:ring-[#072F1F]/8 rounded-[12px] py-2.5 pl-10 pr-3.5 text-sm text-[#0B130F] outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                    Posisi Saat Ini <span className="text-[#94A3B8] font-normal">(opsional)</span>
                  </label>
                  <input
                    type="text"
                    value={currentTitle}
                    onChange={(e) => setCurrentTitle(e.target.value)}
                    placeholder="Mahasiswa / Staf / Developer"
                    className="w-full bg-white border border-[#DCE5E0] focus:border-[#072F1F] focus:ring-4 focus:ring-[#072F1F]/8 rounded-[12px] py-2.5 px-3.5 text-sm text-[#0B130F] outline-none transition-all"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                Email
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3.5 pointer-events-none" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full bg-white border border-[#DCE5E0] focus:border-[#072F1F] focus:ring-4 focus:ring-[#072F1F]/8 rounded-[12px] py-2.5 pl-10 pr-4 text-sm text-[#0B130F] outline-none transition-all"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-[#334155]">Kata Sandi</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setErrorMsg(null);
                        setResetNotice(null);
                      }}
                      className="text-xs font-semibold text-[#072F1F] hover:underline cursor-pointer"
                    >
                      Lupa sandi?
                    </button>
                  )}
                </div>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === 'login' ? '••••••••' : 'Min. 8 karakter (huruf & angka)'
                    }
                    className="w-full bg-white border border-[#DCE5E0] focus:border-[#072F1F] focus:ring-4 focus:ring-[#072F1F]/8 rounded-[12px] py-2.5 pl-10 pr-11 text-sm text-[#0B130F] outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Tampilkan sandi"
                    className="absolute right-3.5 text-[#94A3B8] hover:text-[#072F1F] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'register' && (
              <label className="flex items-start gap-2.5 text-xs text-[#64748B] cursor-pointer pt-1">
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
                    className="font-semibold text-[#072F1F] hover:underline cursor-pointer"
                  >
                    Kebijakan Privasi
                  </button>{' '}
                  dan{' '}
                  <button
                    type="button"
                    onClick={() => onOpenLegal?.('terms')}
                    className="font-semibold text-[#072F1F] hover:underline cursor-pointer"
                  >
                    Ketentuan
                  </button>
                  .
                </span>
              </label>
            )}

            {mode === 'forgot' && (
              <div className="space-y-3 pt-1">
                {resetNotice && (
                  <div className="p-3 rounded-[12px] bg-[#ECFDF5] border border-[#A7F3D0] text-xs text-[#166534] flex items-start gap-2 break-all">
                    <CheckCircle2 className="w-4 h-4 text-[#15803D] flex-shrink-0 mt-0.5" />
                    <span>{resetNotice}</span>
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
                        setResetNotice(`${res.message} (Kode lokal otomatis terisi.)`);
                      } else {
                        setResetNotice(res.message);
                      }
                    } catch (err) {
                      setErrorMsg(extractApiError(err, 'Gagal meminta kode reset.'));
                    } finally {
                      setIsLoading(false);
                    }
                  }}
                  className="spark-btn-light w-full !py-2.5 !text-xs"
                >
                  Kirim Kode Reset
                </button>
                <input
                  type="text"
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  placeholder="Kode reset"
                  className="w-full bg-white border border-[#DCE5E0] focus:border-[#072F1F] rounded-[12px] py-2.5 px-3.5 text-xs outline-none"
                />
                <input
                  type="password"
                  value={resetNewPassword}
                  onChange={(e) => setResetNewPassword(e.target.value)}
                  placeholder="Kata sandi baru (min. 8 karakter)"
                  className="w-full bg-white border border-[#DCE5E0] focus:border-[#072F1F] rounded-[12px] py-2.5 px-3.5 text-xs outline-none"
                />
                <div className="flex gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setErrorMsg(null);
                    }}
                    className="spark-btn-light flex-1 !py-2.5 !text-xs"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={isLoading || !resetToken.trim() || !resetNewPassword.trim()}
                    onClick={async () => {
                      setErrorMsg(null);
                      setIsLoading(true);
                      try {
                        const res = await apiService.resetPassword(
                          resetToken.trim(),
                          resetNewPassword
                        );
                        setResetNotice(res.message);
                        setPassword(resetNewPassword);
                        setMode('login');
                      } catch (err) {
                        setErrorMsg(extractApiError(err, 'Gagal mengatur ulang kata sandi.'));
                      } finally {
                        setIsLoading(false);
                      }
                    }}
                    className="spark-btn-primary flex-1 !py-2.5 !text-xs"
                  >
                    Simpan Sandi
                  </button>
                </div>
              </div>
            )}

            {mode !== 'forgot' && (
              <button
                type="submit"
                disabled={isLoading || (mode === 'register' && !acceptedPrivacy)}
                className="w-full mt-2 bg-[#072F1F] hover:bg-[#051C12] text-white font-semibold text-sm py-3 rounded-[12px] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45"
              >
                <span>
                  {isLoading
                    ? 'Memproses...'
                    : mode === 'login'
                      ? 'Masuk'
                      : 'Buat Akun'}
                </span>
                <ArrowRight className="w-4 h-4 text-[#B4F105]" />
              </button>
            )}
          </form>

          {/* Clean Mode Switch Link */}
          {mode !== 'forgot' && (
            <p className="mt-6 text-center text-xs text-[#64748B]">
              {mode === 'login' ? (
                <>
                  Belum punya akun?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setErrorMsg(null);
                    }}
                    className="font-bold text-[#072F1F] hover:underline cursor-pointer"
                  >
                    Daftar gratis
                  </button>
                </>
              ) : (
                <>
                  Sudah punya akun?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setErrorMsg(null);
                    }}
                    className="font-bold text-[#072F1F] hover:underline cursor-pointer"
                  >
                    Masuk
                  </button>
                </>
              )}
            </p>
          )}
        </div>

        {/* Bottom Spacer for Vertical Balance */}
        <div className="h-4" />
      </div>
    </div>
  );
};
