import React from 'react';
import { Printer, X } from 'lucide-react';
import { RoleRecommendation, Course } from '../../types';
import { SparkAsterisk } from '../common/SparkDecor';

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

  const handlePrint = () => {
    window.print();
  };

  const currentDate = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#051C12]/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-[24px] max-w-3xl w-full border border-[#E9EFEF] shadow-spark-lg overflow-hidden my-8">
        {/* Top Control Bar */}
        <div className="bg-[#051C12] text-white px-6 py-4 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2.5">
            <SparkAsterisk className="w-5 h-5" />
            <span className="font-bold text-sm">
              Dokumen Individual Development Plan (IDP)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="spark-btn-lime !py-2 !px-4 !text-xs"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak / Simpan PDF</span>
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

        {/* Printable Document Content */}
        <div className="p-8 sm:p-10 space-y-6 text-[#0B130F] bg-white" id="printable-idp">
          <div className="flex items-start justify-between border-b-2 border-[#051C12] pb-5">
            <div>
              <div className="text-[11px] font-bold text-[#6C7E75] uppercase tracking-widest">
                TALENTA ARCHITECT v2.0 &bull; SISTEM CERDAS
              </div>
              <h1 className="text-2xl font-extrabold text-[#051C12] tracking-tight mt-1">
                LAPORAN RENCANA PENGEMBANGAN INDIVIDU
              </h1>
              <p className="text-xs text-[#6C7E75] mt-0.5">
                Individual Development Plan (IDP) Berbasis Evaluasi Hybrid NLP
              </p>
            </div>
            <div className="text-right text-xs font-mono text-[#6C7E75]">
              <div>Ref: IDP-{Math.floor(100000 + Math.random() * 900000)}</div>
              <div>Tanggal: {currentDate}</div>
              <div className="text-[11px] text-[#15803D] font-bold mt-1">
                Status: Terverifikasi AI
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-[18px] bg-[#F4F6F5] border border-[#E9EFEF] text-xs">
            <div>
              <span className="text-[#6C7E75] block text-[11px]">Nama Kandidat</span>
              <strong className="text-[#0B130F] font-extrabold text-sm">{candidateName}</strong>
            </div>
            <div>
              <span className="text-[#6C7E75] block text-[11px]">Target Karier</span>
              <strong className="text-[#0B130F] font-extrabold text-sm">
                {recommendation.role_title}
              </strong>
            </div>
            <div>
              <span className="text-[#6C7E75] block text-[11px]">Divisi / Level</span>
              <span className="text-[#0B130F] font-semibold">
                {recommendation.division} ({recommendation.career_level})
              </span>
            </div>
            <div>
              <span className="text-[#6C7E75] block text-[11px]">Skor Keselarasan</span>
              <strong className="text-[#072F1F] font-extrabold text-base">
                {recommendation.overall_match_percentage}%
              </strong>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#051C12]">
              1. Analisis Kesenjangan Kompetensi (Skill-Gap Analysis)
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

              <div className="p-4 rounded-[16px] border border-[#FECACA] bg-[#FEF2F2]">
                <div className="font-bold text-[#991B1B] mb-2">
                  ✗ Perlu Ditingkatkan ({recommendation.missing_skills.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {recommendation.missing_skills.map((s) => (
                    <span
                      key={s}
                      className="px-2.5 py-0.5 rounded-full bg-[#FEE2E2] text-[#DC2626] text-[11px] font-bold"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#051C12]">
              2. Rencana Aksi Pelatihan &amp; Upskilling (Action Plan)
            </h3>
            <div className="border border-[#E9EFEF] rounded-[16px] overflow-hidden text-xs">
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
                      <td className="py-3 px-4 font-mono">{crs.duration_hours} Jam</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-4 rounded-[14px] bg-[#F4F6F5] border border-[#E9EFEF] text-[11px] text-[#6C7E75] leading-relaxed">
            <strong className="text-[#0B130F]">Catatan Metodologi:</strong> Evaluasi dikomputasi
            oleh Hybrid Semantic-Lexical NLP Engine dengan bobot α = {alphaWeight.toFixed(2)}{' '}
            (Leksikal {Math.round(alphaWeight * 100)}% + Semantik{' '}
            {Math.round((1 - alphaWeight) * 100)}%).
          </div>

          <div className="pt-8 border-t border-[#E9EFEF] grid grid-cols-2 text-center text-xs">
            <div>
              <div className="text-[#6C7E75] mb-16">Disetujui oleh Kandidat / Karyawan:</div>
              <div className="font-extrabold underline text-[#0B130F]">{candidateName}</div>
              <div className="text-[#6C7E75] text-[11px]">Identitas Kandidat</div>
            </div>
            <div>
              <div className="text-[#6C7E75] mb-16">Mengetahui, People &amp; L&amp;D Lead:</div>
              <div className="font-extrabold underline text-[#0B130F]">Siti Nurhaliza, M.Psi</div>
              <div className="text-[#6C7E75] text-[11px]">Head of Learning &amp; Development</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
