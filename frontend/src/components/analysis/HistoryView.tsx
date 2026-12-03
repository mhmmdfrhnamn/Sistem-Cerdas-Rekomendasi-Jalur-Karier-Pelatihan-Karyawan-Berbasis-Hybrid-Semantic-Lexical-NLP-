import React from 'react';
import {
  History,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Trash2,
  Clock,
  RotateCcw,
} from 'lucide-react';
import { AnalysisHistoryItem } from '../../types';

interface HistoryViewProps {
  historyItems: AnalysisHistoryItem[];
  onReloadSkills: (candidateName: string, skills: string[]) => void;
  onDeleteRecord: (recordId: string) => void;
  onGoToAnalyze: () => void;
  canRunAnalysis?: boolean;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  historyItems,
  onReloadSkills,
  onDeleteRecord,
  onGoToAnalyze,
  canRunAnalysis = true,
}) => {
  return (
    <div className="space-y-6">
      {/* Top Action Card */}
      <div className="spark-card p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="spark-badge spark-badge-forest mb-2">
            <History className="w-3.5 h-3.5" />
            <span>{historyItems.length} Riwayat Tersimpan</span>
          </span>
          <h2 className="text-[1.15rem] font-extrabold text-[#0B130F]">
            Riwayat Evaluasi CV &amp; Simulasi Kompetensi
          </h2>
          <p className="text-xs text-[#6C7E75] mt-0.5">
            Klik <strong className="text-[#0B130F]">Muat Ulang</strong> untuk membuka kembali hasil
            rekomendasi karier dan radar kompetensinya.
          </p>
        </div>

        {canRunAnalysis && (
          <button type="button" onClick={onGoToAnalyze} className="spark-btn-primary whitespace-nowrap">
            <span>Cek CV Baru</span>
            <ArrowRight className="w-4 h-4 text-[#B4F105]" />
          </button>
        )}
      </div>

      {historyItems.length === 0 ? (
        <div className="spark-card p-14 text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-[#F4F6F5] text-[#6C7E75] flex items-center justify-center mx-auto">
            <Clock className="w-7 h-7" />
          </div>
          <h3 className="text-base font-extrabold text-[#0B130F]">Belum Ada Riwayat Analisis</h3>
          <p className="text-xs text-[#6C7E75] max-w-md mx-auto">
            Unggah CV PDF Anda atau gunakan tombol Sampel Profil 1-Klik di halaman Cek Kecocokan CV
            untuk menyimpan hasil pertama Anda.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {historyItems.map((item) => (
            <div
              key={item.id}
              className="spark-card p-6 hover:border-[#072F1F]/20 transition-all space-y-4"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E9EFEF]">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-[14px] bg-[#051C12] text-[#B4F105] font-extrabold text-sm flex items-center justify-center flex-shrink-0">
                    {item.candidate_name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[0.95rem] font-extrabold text-[#0B130F]">
                        {item.candidate_name}
                      </span>
                      <span className="text-xs text-[#6C7E75]">&rarr;</span>
                      <span className="spark-badge spark-badge-forest font-extrabold">
                        {item.top_role_title}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#6C7E75] font-medium mt-1">
                      {item.created_at
                        ? new Date(item.created_at).toLocaleString('id-ID')
                        : 'Tersimpan di SQLite Database'}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="text-left md:text-right mr-2">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#6C7E75]">
                      Kecocokan
                    </div>
                    <div className="text-xl font-extrabold text-[#072F1F] leading-none mt-0.5">
                      {item.overall_match_score}%
                    </div>
                  </div>

                  {canRunAnalysis && (
                    <button
                      type="button"
                      onClick={() => onReloadSkills(item.candidate_name, item.extracted_skills)}
                      className="spark-btn-light !py-2 !px-3.5 !text-xs"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-[#072F1F]" />
                      <span>Muat Ulang</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onDeleteRecord(item.id)}
                    title="Hapus Riwayat"
                    className="spark-icon-action spark-icon-action-danger"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#15803D] mb-2">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Keahlian Dimiliki ({item.extracted_skills.length})</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {item.extracted_skills.map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#15803D] text-[11px] font-bold"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#DC2626] mb-2">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Perlu Dipelajari ({item.missing_skills.length})</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {item.missing_skills.length > 0 ? (
                      item.missing_skills.map((s) => (
                        <span
                          key={s}
                          className="px-2.5 py-1 rounded-full bg-[#FEE2E2] text-[#DC2626] text-[11px] font-bold"
                        >
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs font-bold text-[#15803D]">
                        Semua keahlian wajib sudah terpenuhi!
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
