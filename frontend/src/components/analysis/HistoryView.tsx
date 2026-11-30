import React from 'react';
import {
  History,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Trash2,
  Clock,
} from 'lucide-react';
import { AnalysisHistoryItem } from '../../types';

interface HistoryViewProps {
  historyItems: AnalysisHistoryItem[];
  onReloadSkills: (candidateName: string, skills: string[]) => void;
  onDeleteRecord: (recordId: string) => void;
  onGoToAnalyze: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  historyItems,
  onReloadSkills,
  onDeleteRecord,
  onGoToAnalyze,
}) => {
  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 text-[11px] font-semibold border border-sky-200 mb-1.5">
            <History className="w-3.5 h-3.5" />
            <span>Riwayat Tersimpan ({historyItems.length} Evaluasi)</span>
          </div>
          <h2 className="text-base font-bold text-slate-900 font-heading">
            Riwayat Cek Kecocokan CV & Simulasi Keahlian
          </h2>
          <p className="text-xs text-slate-500">
            Klik <strong>"Muat Ulang Analisis"</strong> pada salah satu riwayat untuk melihat kembali detail karier dan kursusnya.
          </p>
        </div>

        <button
          onClick={onGoToAnalyze}
          className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-sm flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all"
        >
          <span>Cek CV Baru</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {historyItems.length === 0 ? (
        <div className="bg-white p-12 rounded-xl border border-slate-200 text-center space-y-3">
          <Clock className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-800">Belum Ada Riwayat Analisis</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Unggah CV PDF Anda atau gunakan tombol sampel profil pada halaman Cek Kecocokan CV untuk menyimpan hasil pertama Anda.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {historyItems.map((item) => (
            <div
              key={item.id}
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle hover:border-slate-300 transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 font-heading">
                      {item.candidate_name}
                    </span>
                    <span className="text-xs text-slate-400">&rarr;</span>
                    <span className="text-sm font-bold text-sky-700 font-heading">
                      {item.top_role_title}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Waktu Evaluasi:{' '}
                    {item.created_at
                      ? new Date(item.created_at).toLocaleString('id-ID')
                      : 'Tersimpan di Database'}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-[10px] text-slate-400 uppercase font-semibold">
                      Tingkat Kecocokan
                    </div>
                    <div className="text-lg font-bold font-heading text-emerald-600">
                      {item.overall_match_score}% Cocok
                    </div>
                  </div>

                  <button
                    onClick={() => onReloadSkills(item.candidate_name, item.extracted_skills)}
                    className="px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-semibold border border-sky-200 flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Muat Ulang Analisis</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => onDeleteRecord(item.id)}
                    title="Hapus Riwayat"
                    className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3">
                <div>
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Keahlian Dimiliki ({item.extracted_skills.length}):</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {item.extracted_skills.map((s) => (
                      <span
                        key={s}
                        className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-[10px] font-medium border border-emerald-200"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-rose-700 mb-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Perlu Dipelajari ({item.missing_skills.length}):</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {item.missing_skills.length > 0 ? (
                      item.missing_skills.map((s) => (
                        <span
                          key={s}
                          className="px-2 py-0.5 rounded bg-rose-50 text-rose-800 text-[10px] font-medium border border-rose-200"
                        >
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-[11px] text-emerald-600 font-medium">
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
