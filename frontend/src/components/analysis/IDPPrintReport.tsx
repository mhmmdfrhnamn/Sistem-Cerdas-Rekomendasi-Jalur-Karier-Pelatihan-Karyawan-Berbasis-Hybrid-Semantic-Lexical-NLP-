import React from 'react';
import { Printer, X, Download, ShieldCheck, Building2, Calendar, User } from 'lucide-react';
import { RoleRecommendation, Course } from '../../types';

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
    year: 'numeric'
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
        {/* Top Control Bar (Hidden during print) */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-sky-400" />
            <span className="font-heading font-bold text-sm">Dokumen Individual Development Plan (IDP)</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak / Simpan PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Formal Printable Document Content */}
        <div className="p-8 sm:p-10 space-y-6 text-slate-900 bg-white" id="printable-idp">
          {/* Document Header */}
          <div className="flex items-start justify-between border-b-2 border-slate-900 pb-5">
            <div>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                TALENTA ARCHITECT ENTERPRISE &bull; SISTEM CERDAS
              </div>
              <h1 className="text-2xl font-bold font-heading text-slate-900 tracking-tight mt-1">
                LAPORAN RENCANA PENGEMBANGAN INDIVIDU
              </h1>
              <p className="text-xs text-slate-600 mt-0.5">
                Individual Development Plan (IDP) Berbasis Evaluasi Kompetensi NLP
              </p>
            </div>
            <div className="text-right text-xs font-mono text-slate-500">
              <div>Ref: IDP-{Math.floor(100000 + Math.random() * 900000)}</div>
              <div>Tanggal: {currentDate}</div>
              <div className="text-[10px] text-emerald-700 font-semibold mt-1">Status: Terverifikasi Sistem AI</div>
            </div>
          </div>

          {/* Candidate & Assessment Meta */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <div>
              <span className="text-slate-500 block text-[11px]">Nama Kandidat:</span>
              <strong className="text-slate-900 font-semibold text-sm">{candidateName}</strong>
            </div>
            <div>
              <span className="text-slate-500 block text-[11px]">Target Posisi Karir:</span>
              <strong className="text-slate-900 font-semibold text-sm">{recommendation.role_title}</strong>
            </div>
            <div>
              <span className="text-slate-500 block text-[11px]">Divisi / Jenjang:</span>
              <span className="text-slate-800 font-medium">{recommendation.division} ({recommendation.career_level})</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[11px]">Skor Keselarasan:</span>
              <strong className="text-emerald-700 font-bold text-base">{recommendation.overall_match_percentage}%</strong>
            </div>
          </div>

          {/* Competency Gap Analysis Table */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-heading">
              1. Analisis Kesenjangan Kompetensi (Skill-Gap Analysis)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* Matched */}
              <div className="p-4 rounded-lg border border-emerald-200 bg-emerald-50/40">
                <div className="font-semibold text-emerald-800 mb-2">
                  ✓ Keahlian Terpenuhi ({recommendation.matched_skills.length}):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {recommendation.matched_skills.map((s) => (
                    <span key={s} className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 text-[11px] font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Missing / Gap */}
              <div className="p-4 rounded-lg border border-rose-200 bg-rose-50/40">
                <div className="font-semibold text-rose-800 mb-2">
                  ✗ Celah Keahlian yang Perlu Ditingkatkan ({recommendation.missing_skills.length}):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {recommendation.missing_skills.map((s) => (
                    <span key={s} className="px-2 py-0.5 rounded bg-rose-100 text-rose-900 text-[11px] font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Action Plan Courses Table */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-heading">
              2. Rencana Aksi Pelatihan & Upskilling (Action Plan)
            </h3>
            <div className="border border-slate-200 rounded-lg overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">No</th>
                    <th className="py-2.5 px-3">Target Keahlian</th>
                    <th className="py-2.5 px-3">Judul Modul Pelatihan</th>
                    <th className="py-2.5 px-3">Penyedia Platform</th>
                    <th className="py-2.5 px-3">Estimasi Durasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {courses.map((crs, idx) => (
                    <tr key={crs.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono">{idx + 1}</td>
                      <td className="py-2.5 px-3 font-semibold text-sky-800">{crs.target_skill}</td>
                      <td className="py-2.5 px-3 text-slate-900">{crs.title}</td>
                      <td className="py-2.5 px-3 text-slate-600">{crs.platform}</td>
                      <td className="py-2.5 px-3 font-mono">{crs.duration_hours} Jam</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Methodology Notes */}
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-500 leading-relaxed">
            <strong>Catatan Metodologi:</strong> Evaluasi ini dikomputasikan menggunakan Hybrid Semantic Matching Engine dengan bobot α = {alphaWeight.toFixed(2)} (Leksikal {Math.round(alphaWeight * 100)}% + Semantik {Math.round((1 - alphaWeight) * 100)}%). Dokumen ini menjadi rujukan alokasi anggaran pelatihan dan rencana pengembangan karir tahunan.
          </div>

          {/* Signatures Row */}
          <div className="pt-8 border-t border-slate-200 grid grid-cols-2 text-center text-xs">
            <div>
              <div className="text-slate-500 mb-16">Disetujui oleh Karyawan / Kandidat:</div>
              <div className="font-bold underline text-slate-900">{candidateName}</div>
              <div className="text-slate-400 text-[11px]">NIP / Identitas Kandidat</div>
            </div>

            <div>
              <div className="text-slate-500 mb-16">Mengetahui, People & L&D Lead:</div>
              <div className="font-bold underline text-slate-900">Siti Nurhaliza, M.Psi</div>
              <div className="text-slate-400 text-[11px]">Head of Learning & Development</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
