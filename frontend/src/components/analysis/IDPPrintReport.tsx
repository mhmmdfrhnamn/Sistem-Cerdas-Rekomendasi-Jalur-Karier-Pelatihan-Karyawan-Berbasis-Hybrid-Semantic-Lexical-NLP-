import React from 'react';
import { CheckCircle2, Printer, X } from 'lucide-react';
import { RoleRecommendation, Course } from '../../types';
import { SparkAsterisk } from '../common/SparkDecor';
import {
  formatCandidateDisplayName,
  openPrintableIDPReport,
} from '../../utils/printAnalysisReport';

interface IDPPrintReportProps {
  isOpen: boolean;
  onClose: () => void;
  candidateName: string;
  recommendation: RoleRecommendation;
  courses: Course[];
  alphaWeight: number;
}

export const IDPPrintReport: React.FC<IDPPrintReportProps> = ({
  isOpen,
  onClose,
  candidateName,
  recommendation,
  courses,
  alphaWeight,
}) => {
  if (!isOpen) return null;

  const displayName = formatCandidateDisplayName(candidateName);

  const handlePrint = () => {
    openPrintableIDPReport(displayName, recommendation, courses, alphaWeight);
  };

  const currentDate = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const hasMissing = recommendation.missing_skills.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#051C12]/70 backdrop-blur-sm p-3 sm:p-5">
      <div className="bg-white rounded-[24px] max-w-3xl w-full max-h-[90vh] flex flex-col border border-[#E9EFEF] shadow-spark-lg overflow-hidden">
        {/* Sticky Top Control Bar */}
        <div className="bg-[#051C12] text-white px-5 sm:px-6 py-4 flex items-center justify-between gap-3 flex-shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <SparkAsterisk className="w-5 h-5 flex-shrink-0" />
            <span className="font-bold text-sm truncate">
              Dokumen Rencana Belajar &amp; Pengembangan Karier
            </span>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="spark-btn-lime !py-2 !px-4 !text-xs"
            >
              <Printer className="w-4 h-4" />
              <span>Unduh / Cetak PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Modal"
              className="w-8 h-8 rounded-[10px] text-[#879A91] hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Document Preview */}
        <div className="p-6 sm:p-8 space-y-6 text-[#0B130F] bg-white overflow-y-auto" id="printable-idp">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b-2 border-[#051C12] pb-5">
            <div>
              <div className="text-[11px] font-bold text-[#6C7E75] uppercase tracking-widest">
                Talenta &bull; Pemetaan Karier &amp; Pelatihan
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#051C12] tracking-tight mt-1">
                LAPORAN RENCANA BELAJAR INDIVIDU
              </h1>
              <p className="text-xs text-[#6C7E75] mt-0.5">
                Rekomendasi Karier &amp; Peningkatan Keahlian Personal
              </p>
            </div>
            <div className="sm:text-right text-xs font-mono text-[#6C7E75]">
              <div>Tanggal: {currentDate}</div>
              <div className="text-[11px] text-[#15803D] font-bold mt-1">
                Status: Terverifikasi Otomatis
              </div>
            </div>
          </div>

          {/* 4-column info bar with proper wrapping (zero overlap) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-5 rounded-[18px] bg-[#F4F6F5] border border-[#E9EFEF] text-xs">
            <div className="min-w-0">
              <span className="text-[#6C7E75] block text-[11px] mb-0.5">Nama Kandidat</span>
              <strong className="text-[#0B130F] font-extrabold text-sm break-words block">
                {displayName}
              </strong>
            </div>
            <div className="min-w-0">
              <span className="text-[#6C7E75] block text-[11px] mb-0.5">Target Karier</span>
              <strong className="text-[#0B130F] font-extrabold text-sm break-words block">
                {recommendation.role_title}
              </strong>
            </div>
            <div className="min-w-0">
              <span className="text-[#6C7E75] block text-[11px] mb-0.5">Divisi / Level</span>
              <span className="text-[#0B130F] font-semibold break-words block">
                {recommendation.division} ({recommendation.career_level})
              </span>
            </div>
            <div className="min-w-0">
              <span className="text-[#6C7E75] block text-[11px] mb-0.5">Skor Kecocokan</span>
              <strong className="text-[#072F1F] font-extrabold text-base block">
                {recommendation.overall_match_percentage}%
              </strong>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#051C12]">
              1. Ringkasan Kecocokan Keahlian
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-[16px] border border-[#BBF7D0] bg-[#F0FDF4]">
                <div className="font-bold text-[#166534] mb-2">
                  ✓ Keahlian Terpenuhi ({recommendation.matched_skills.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {recommendation.matched_skills.map((s) => (
                    <span
                      key={s}
                      className="px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] text-[11px] font-bold"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div
                className={`p-4 rounded-[16px] border ${
                  hasMissing
                    ? 'border-[#FDE68A] bg-[#FFFBEB]'
                    : 'border-[#BBF7D0] bg-[#F0FDF4]'
                }`}
              >
                <div
                  className={`font-bold mb-2 ${
                    hasMissing ? 'text-[#92400E]' : 'text-[#166534]'
                  }`}
                >
                  {hasMissing ? '•' : '✓'} Perlu Ditingkatkan ({recommendation.missing_skills.length})
                </div>
                {hasMissing ? (
                  <div className="flex flex-wrap gap-1.5">
                    {recommendation.missing_skills.map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] text-[11px] font-bold"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-[#15803D] font-semibold">
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                    <span>Semua keahlian utama untuk posisi ini sudah terpenuhi!</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#051C12]">
              2. Rencana Pelatihan &amp; Kursus Gratis
            </h3>
            <div className="border border-[#E9EFEF] rounded-[16px] overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead className="bg-[#F8FAF9] text-[#6C7E75] border-b border-[#E9EFEF]">
                  <tr>
                    <th className="py-3 px-4 font-bold">No</th>
                    <th className="py-3 px-4 font-bold">Target Skill</th>
                    <th className="py-3 px-4 font-bold">Judul Modul Pelatihan</th>
                    <th className="py-3 px-4 font-bold">Platform</th>
                    <th className="py-3 px-4 font-bold">Durasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9EFEF]">
                  {courses.map((crs, idx) => (
                    <tr key={crs.id}>
                      <td className="py-3 px-4 font-mono">{idx + 1}</td>
                      <td className="py-3 px-4 font-bold text-[#072F1F]">{crs.target_skill}</td>
                      <td className="py-3 px-4 font-semibold text-[#0B130F]">{crs.title}</td>
                      <td className="py-3 px-4 text-[#6C7E75]">{crs.platform}</td>
                      <td className="py-3 px-4 font-mono whitespace-nowrap">
                        {crs.duration_hours} Jam
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-4 rounded-[14px] bg-[#F4F6F5] border border-[#E9EFEF] text-[11px] text-[#6C7E75] leading-relaxed">
            <strong className="text-[#0B130F]">Catatan Penilaian:</strong> Skor kecocokan dihitung
            dari perbandingan daftar keahlian ({Math.round(alphaWeight * 100)}%) dan kesesuaian
            konteks profil ({Math.round((1 - alphaWeight) * 100)}%) terhadap standar posisi target.
          </div>
        </div>
      </div>
    </div>
  );
};
