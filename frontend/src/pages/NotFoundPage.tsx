import React from 'react';
import { ArrowLeft, Compass, Home } from 'lucide-react';
import { SparkAsterisk } from '../components/common/SparkDecor';

interface NotFoundPageProps {
  onGoHome: () => void;
  onGoLogin?: () => void;
  isAuthenticated?: boolean;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  onGoHome,
  onGoLogin,
  isAuthenticated = false,
}) => {
  return (
    <div className="min-h-screen bg-[#F4F6F5] flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full bg-white rounded-[24px] border border-[#E6ECE8] shadow-spark p-8 sm:p-10 space-y-6">
        <div className="flex items-center justify-center gap-2.5">
          <div className="w-9 h-9 rounded-[11px] bg-[#072F1F] flex items-center justify-center">
            <SparkAsterisk className="w-[18px] h-[18px]" color="#B4F105" />
          </div>
          <span className="text-lg font-bold text-[#051C12] tracking-[-0.03em]">Talenta</span>
        </div>

        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#EEF3EE] flex items-center justify-center text-[#072F1F]">
          <Compass className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="inline-block text-xs font-extrabold tracking-widest uppercase text-[#6C7E75]">
            Error 404
          </span>
          <h1 className="text-2xl font-extrabold text-[#051C12] tracking-[-0.02em]">
            Halaman tidak ditemukan
          </h1>
          <p className="text-sm text-[#5A6D64] leading-relaxed">
            Alamat yang kamu buka tidak tersedia atau mungkin sudah dipindahkan. Silakan kembali ke
            halaman utama untuk melanjutkan.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={onGoHome}
            className="w-full sm:w-auto spark-btn-primary !py-2.5 !px-5 !text-sm"
          >
            <Home className="w-4 h-4 text-[#B4F105]" />
            <span>{isAuthenticated ? 'Kembali ke Dashboard' : 'Kembali ke Beranda'}</span>
          </button>
          {!isAuthenticated && onGoLogin && (
            <button
              type="button"
              onClick={onGoLogin}
              className="w-full sm:w-auto spark-btn-light !py-2.5 !px-5 !text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Masuk Akun</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
