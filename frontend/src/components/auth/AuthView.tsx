import React, { useState } from 'react';
import {
  Mail,
  Lock,
  User as UserIcon,
  Briefcase,
  ShieldCheck,
  ArrowRight,
  Eye,
  EyeOff,
  Building2,
  AlertCircle,
} from 'lucide-react';
import { UserProfile, UserRole } from '../../types';
import { apiService } from '../../services/api';
import { SparkAsterisk } from '../common/SparkDecor';

interface AuthViewProps {
  onAuthSuccess: (user: UserProfile, token: string) => void;
}

export const AuthView: React.FC<AuthViewProps> = ({ onAuthSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [currentTitle, setCurrentTitle] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fallbackUsers: Record<UserRole, UserProfile> = {
    employee: {
      id: 'usr_karyawan_01',
      full_name: 'Andi Pratama',
      email: 'karyawan@talenta.ai',
      role: 'employee',
      current_title: 'Kandidat / Karyawan',
    },
    hrd: {
      id: 'usr_hrd_01',
      full_name: 'Siti Nurhaliza, M.Psi',
      email: 'hrd@talenta.ai',
      role: 'hrd',
      current_title: 'Manajer HRD & Pelatihan',
    },
    admin: {
      id: 'usr_admin_01',
      full_name: 'Admin Sistem Talenta',
      email: 'admin@talenta.ai',
      role: 'admin',
      current_title: 'Administrator Sistem & Data',
    },
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    try {
      if (mode === 'login') {
        const res = await apiService.login(email, password);
        onAuthSuccess(res.user, res.access_token);
      } else {
        if (!fullName.trim()) {
          setErrorMsg('Harap isi nama lengkap Anda.');
          setIsLoading(false);
          return;
        }
        const res = await apiService.register(
          fullName,
          email,
          password,
          'employee',
          currentTitle || 'Kandidat / Karyawan'
        );
        onAuthSuccess(res.user, res.access_token);
      }
    } catch (err: any) {
      const rawDetail = err?.response?.data?.detail;
      let detail =
        'Gagal terhubung ke server. Anda juga dapat langsung klik Mode Demo 1-Klik di bawah.';
      if (typeof rawDetail === 'string') {
        detail = rawDetail;
      } else if (Array.isArray(rawDetail) && rawDetail.length > 0) {
        detail = rawDetail
          .map((item: any) => String(item?.msg || '').replace(/^Value error,\s*/i, ''))
          .filter(Boolean)
          .join(' • ');
      }
      setErrorMsg(detail);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemo = async (targetRole: UserRole) => {
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const res = await apiService.demoLogin(targetRole);
      onAuthSuccess(res.user, res.access_token);
    } catch {
      onAuthSuccess(fallbackUsers[targetRole], `demo_token_${targetRole}`);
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
        {/* Brand Identity */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="inline-flex items-center gap-3 mb-2">
            <SparkAsterisk className="w-8 h-8 animate-spark-spin" color="#072F1F" />
            <span className="text-[1.6rem] font-extrabold text-[#051C12] tracking-tight">
              TALENTA
            </span>
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#B4F105] text-[#051C12]">
              v2.0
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="karyawan@talenta.ai"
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="•••••••• (Demo: talenta123)"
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
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-2 bg-[#072F1F] hover:bg-[#051C12] text-white font-bold text-[0.92rem] py-3.5 rounded-[14px] shadow-spark-sm hover:shadow-spark-lime transition-all flex items-center justify-center gap-2 group cursor-pointer disabled:opacity-50"
          >
            <span>{mode === 'login' ? 'Masuk ke Dashboard' : 'Daftar & Masuk'}</span>
            <ArrowRight className="w-4 h-4 text-[#B4F105] transition-transform group-hover:translate-x-1" />
          </button>
        </form>

        {/* Spark Divider */}
        <div className="flex items-center gap-3 my-6 text-[11px] font-bold uppercase tracking-wider text-[#6C7E75]/70">
          <span className="flex-1 h-px bg-[#E9EFEF]" />
          <span>Atau Mode Demo 1-Klik</span>
          <span className="flex-1 h-px bg-[#E9EFEF]" />
        </div>

        {/* 1-Click Demo Role Cards + Akun Percobaan Manual */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => handleQuickDemo('employee')}
            disabled={isLoading}
            className="flex sm:flex-col items-center justify-between sm:justify-center gap-2 p-3 rounded-[14px] bg-white border border-[#E9EFEF] hover:bg-[#F4F6F5] hover:border-[#072F1F]/30 text-[#0B130F] shadow-spark-sm transition-all cursor-pointer group"
          >
            <div className="flex sm:flex-col items-center gap-2.5 sm:gap-1.5">
              <div className="w-9 h-9 rounded-[11px] bg-[#051C12] text-[#B4F105] flex items-center justify-center">
                <UserIcon className="w-4 h-4" />
              </div>
              <div className="text-left sm:text-center">
                <div className="text-xs font-bold text-[#0B130F]">Karyawan</div>
                <div className="text-[10px] text-[#6C7E75]">Cek CV &amp; IDP</div>
              </div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#6C7E75] sm:hidden" />
          </button>

          <button
            type="button"
            onClick={() => handleQuickDemo('hrd')}
            disabled={isLoading}
            className="flex sm:flex-col items-center justify-between sm:justify-center gap-2 p-3 rounded-[14px] bg-white border border-[#E9EFEF] hover:bg-[#F4F6F5] hover:border-[#072F1F]/30 text-[#0B130F] shadow-spark-sm transition-all cursor-pointer group"
          >
            <div className="flex sm:flex-col items-center gap-2.5 sm:gap-1.5">
              <div className="w-9 h-9 rounded-[11px] bg-[#072F1F] text-[#B4F105] flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
              <div className="text-left sm:text-center">
                <div className="text-xs font-bold text-[#0B130F]">Manajer HRD</div>
                <div className="text-[10px] text-[#6C7E75]">Analitik &amp; CRUD</div>
              </div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#6C7E75] sm:hidden" />
          </button>

          <button
            type="button"
            onClick={() => handleQuickDemo('admin')}
            disabled={isLoading}
            className="flex sm:flex-col items-center justify-between sm:justify-center gap-2 p-3 rounded-[14px] bg-white border border-[#E9EFEF] hover:bg-[#F4F6F5] hover:border-[#072F1F]/30 text-[#0B130F] shadow-spark-sm transition-all cursor-pointer group"
          >
            <div className="flex sm:flex-col items-center gap-2.5 sm:gap-1.5">
              <div className="w-9 h-9 rounded-[11px] bg-[#E2E8DF] text-[#051C12] flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </div>
              <div className="text-left sm:text-center">
                <div className="text-xs font-bold text-[#0B130F]">Admin Sistem</div>
                <div className="text-[10px] text-[#6C7E75]">Full Master Data</div>
              </div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#6C7E75] sm:hidden" />
          </button>
        </div>

        {/* Kredensial Akun Percobaan (Untuk Login Manual) */}
        <div className="mt-4 p-3.5 rounded-[14px] bg-[#F4F6F5] border border-[#E9EFEF] text-[11px] text-[#6C7E75] space-y-1">
          <div className="font-extrabold text-[#0B130F] uppercase tracking-wider text-[10px]">
            Akun Percobaan Manual (Password: talenta123)
          </div>
          <div className="flex justify-between">
            <span>Karyawan:</span>
            <span className="font-mono font-bold text-[#072F1F]">karyawan@talenta.ai</span>
          </div>
          <div className="flex justify-between">
            <span>Manajer HRD:</span>
            <span className="font-mono font-bold text-[#072F1F]">hrd@talenta.ai</span>
          </div>
          <div className="flex justify-between">
            <span>Admin Sistem:</span>
            <span className="font-mono font-bold text-[#072F1F]">admin@talenta.ai</span>
          </div>
        </div>

        {/* Privacy Assurance Footer */}
        <div className="mt-6 pt-5 border-t border-[#E9EFEF] flex items-center justify-center gap-2 text-[11px] font-medium text-[#6C7E75] text-center">
          <ShieldCheck className="w-4 h-4 text-[#072F1F] flex-shrink-0" />
          <span>Privasi CV terlindungi: Email, Nomor HP &amp; NIK disensor otomatis.</span>
        </div>
      </div>
    </div>
  );
};
