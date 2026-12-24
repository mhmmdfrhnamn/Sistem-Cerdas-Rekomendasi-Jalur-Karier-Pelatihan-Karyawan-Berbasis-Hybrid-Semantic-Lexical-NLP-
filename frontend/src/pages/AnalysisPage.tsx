import React, { useEffect, useState } from 'react';
import {
  FileUp,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Plus,
  X,
  ShieldCheck,
  RefreshCw,
  Sliders,
  Check,
  Printer,
  Download,
  ThumbsUp,
  ThumbsDown,
  Zap,
  FileText,
} from 'lucide-react';
import { AnalysisResult } from '../types';
import { apiService } from '../services/api';
import { openPrintableAnalysisReport } from '../utils/printAnalysisReport';
import { CompetencyRadar } from '../components/analysis/CompetencyRadar';
import { ExplainableScoreCard } from '../components/analysis/ExplainableScoreCard';
import { IDPPrintReport } from '../components/analysis/IDPPrintReport';
import { DemoPresetItem } from './EmployeeDashboardPage';

interface AnalysisPageProps {
  demoPresets: DemoPresetItem[];
  candidateName: string;
  selectedFile: File | null;
  editableSkills: string[];
  alphaWeight: number;
  isAnalyzing: boolean;
  isRecalculating: boolean;
  analysisError: string | null;
  inspectorNotice: string | null;
  analysisResult: AnalysisResult | null;
  onLoadPreset: (preset: DemoPresetItem) => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onUploadAndAnalyzePdf: () => void;
  onRecalculateSkills: () => void;
  onAlphaChange: (newAlpha: number) => void;
  onAddSkill: (skill: string) => void;
  onRemoveSkill: (skill: string) => void;
  onExploreCourseForSkill: (skill: string) => void;
}

export const AnalysisPage: React.FC<AnalysisPageProps> = ({
  demoPresets,
  candidateName,
  selectedFile,
  editableSkills,
  alphaWeight,
  isAnalyzing,
  isRecalculating,
  analysisError,
  inspectorNotice,
  analysisResult,
  onLoadPreset,
  onFileChange,
  onUploadAndAnalyzePdf,
  onRecalculateSkills,
  onAlphaChange,
  onAddSkill,
  onRemoveSkill,
  onExploreCourseForSkill,
}) => {
  const [newSkillInput, setNewSkillInput] = useState('');
  const [isIDPModalOpen, setIsIDPModalOpen] = useState(false);
  const [feedbackChoice, setFeedbackChoice] = useState<boolean | null>(null);
  const [feedbackNote, setFeedbackNote] = useState('');
  const [feedbackSaved, setFeedbackSaved] = useState(false);
  const [isSavingFeedback, setIsSavingFeedback] = useState(false);

  useEffect(() => {
    setFeedbackChoice(null);
    setFeedbackNote('');
    setFeedbackSaved(false);
  }, [analysisResult?.record_id]);

  const handleSaveFeedback = async (helpful: boolean, noteToSave: string = feedbackNote) => {
    setFeedbackChoice(helpful);
    if (!analysisResult?.record_id) {
      setFeedbackSaved(true);
      return;
    }
    setIsSavingFeedback(true);
    try {
      await apiService.submitAnalysisFeedback(analysisResult.record_id, helpful, noteToSave);
      setFeedbackSaved(true);
    } catch {
      // Tetap tampilkan pilihan agar UX tidak terganggu
    } finally {
      setIsSavingFeedback(false);
    }
  };

  const handleAddSkillClick = () => {
    const trimmed = newSkillInput.trim();
    if (!trimmed) return;
    onAddSkill(trimmed);
    setNewSkillInput('');
  };

  return (
    <div className="space-y-6">
      {/* 3-Step Guided Tracker */}
      <div className="spark-card p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="flex items-center gap-3.5 p-3.5 rounded-[16px] bg-[#072F1F] text-white">
          <span className="w-8 h-8 rounded-full bg-[#B4F105] text-[#051C12] text-xs font-extrabold flex items-center justify-center flex-shrink-0">
            1
          </span>
          <div>
            <div className="text-xs font-extrabold text-white">Unggah CV / Sampel</div>
            <div className="text-[11px] text-[#879A91]">PDF atau profil 1-klik</div>
          </div>
        </div>

        <div className="flex items-center gap-3.5 p-3.5 rounded-[16px] bg-[#F4F6F5] border border-[#E9EFEF]">
          <span className="w-8 h-8 rounded-full bg-[#072F1F] text-[#B4F105] text-xs font-extrabold flex items-center justify-center flex-shrink-0">
            2
          </span>
          <div>
            <div className="text-xs font-extrabold text-[#0B130F]">Edit Daftar Skill</div>
            <div className="text-[11px] text-[#6C7E75]">Sesuaikan keahlian Anda</div>
          </div>
        </div>

        <div
          className={`flex items-center gap-3.5 p-3.5 rounded-[16px] border transition-colors ${
            analysisResult
              ? 'bg-[#DCFCE7] border-[#BBF7D0]'
              : 'bg-[#F4F6F5] border-[#E9EFEF]'
          }`}
        >
          <span
            className={`w-8 h-8 rounded-full text-xs font-extrabold flex items-center justify-center flex-shrink-0 ${
              analysisResult
                ? 'bg-[#15803D] text-white'
                : 'bg-[#E2E8DF] text-[#051C12]'
            }`}
          >
            3
          </span>
          <div>
            <div className="text-xs font-extrabold text-[#0B130F]">Rekomendasi &amp; Belajar</div>
            <div className="text-[11px] text-[#6C7E75]">Top-3 karier &amp; kursus</div>
          </div>
        </div>
      </div>

      {/* 1-Click Demo Presets Bar */}
      <div className="spark-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[12px] bg-[#051C12] text-[#B4F105] flex items-center justify-center flex-shrink-0">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-[#0B130F]">
              Coba Cepat Tanpa Upload File (1-Klik Sampel Profil)
            </div>
            <p className="text-xs text-[#6C7E75]">
              Pilih salah satu profil untuk langsung melihat hasil kecocokan karier Anda
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {demoPresets.map((preset) => {
            const isSelected = candidateName === preset.name;
            return (
              <button
                key={preset.name}
                type="button"
                onClick={() => onLoadPreset(preset)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? 'bg-[#072F1F] border-[#072F1F] text-white shadow-spark-sm'
                    : 'bg-[#F4F6F5] hover:bg-[#E2E8DF] text-[#0B130F] border-[#E9EFEF]'
                }`}
              >
                <FileText
                  className={`w-3.5 h-3.5 ${isSelected ? 'text-[#B4F105]' : 'text-[#072F1F]'}`}
                />
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 1 & Step 2 */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 spark-card p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="text-[1.05rem] font-extrabold text-[#0B130F]">1. Unggah CV PDF / Word</h3>
              <span className="spark-badge spark-badge-success">
                <ShieldCheck className="w-3.5 h-3.5" />
                Privasi Aman
              </span>
            </div>

            <div className="border-2 border-dashed border-[#072F1F]/25 hover:border-[#072F1F] rounded-[20px] p-7 text-center transition-colors bg-[#F4F6F5]/70">
              <input
                type="file"
                id="resume-upload"
                accept=".pdf,.docx"
                onChange={onFileChange}
                className="hidden"
              />
              <label htmlFor="resume-upload" className="cursor-pointer block">
                <div className="mx-auto w-14 h-14 rounded-[18px] bg-[#051C12] text-[#B4F105] flex items-center justify-center mb-3.5">
                  <FileUp className="w-6 h-6" />
                </div>
                {selectedFile ? (
                  <div>
                    <p className="text-sm font-extrabold text-[#0B130F]">{selectedFile.name}</p>
                    <p className="text-xs text-[#6C7E75] mt-1">
                      {(selectedFile.size / 1024).toFixed(1)} KB &bull; Klik untuk ganti file
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm font-bold text-[#0B130F]">
                      Klik untuk memilih berkas CV PDF atau Word
                    </p>
                    <p className="text-xs text-[#6C7E75] mt-1">
                      Format .pdf atau .docx &bull; Maksimal 5 MB &bull; Data pribadi otomatis disensor
                    </p>
                  </div>
                )}
              </label>
            </div>

            {analysisError && (
              <div className="mt-3 p-3 rounded-[12px] bg-[#FEF2F2] border border-[#FECACA] text-xs font-semibold text-[#DC2626] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{analysisError}</span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onUploadAndAnalyzePdf}
            disabled={isAnalyzing || !selectedFile}
            className="spark-btn-primary w-full mt-5 py-3"
          >
            {isAnalyzing ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-[#B4F105] rounded-full animate-spin" />
                <span>Mengekstrak Keahlian CV...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#B4F105]" />
                <span>Analisis Berkas CV PDF</span>
              </>
            )}
          </button>
        </div>

        <div className="xl:col-span-7 spark-card p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[#072F1F]" />
                  <h3 className="text-[1.05rem] font-extrabold text-[#0B130F]">
                    2. Editor Keahlian Interaktif ({editableSkills.length} Skill)
                  </h3>
                </div>
                <p className="text-xs text-[#6C7E75] mt-0.5">
                  Tambahkan atau hapus keahlian, lalu hitung kecocokan secara instan.
                </p>
              </div>

              <button
                type="button"
                onClick={onRecalculateSkills}
                disabled={isRecalculating}
                className="spark-btn-lime whitespace-nowrap"
              >
                {isRecalculating ? (
                  <div className="w-3.5 h-3.5 border-2 border-[#051C12]/30 border-t-[#051C12] rounded-full animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
                <span>Lihat Rekomendasi Karier Saya</span>
              </button>
            </div>

            {inspectorNotice && (
              <div className="mb-4 px-4 py-2.5 rounded-[12px] bg-[#F4F6F5] border border-[#E9EFEF] text-xs font-semibold text-[#072F1F] flex items-center gap-2">
                <Check className="w-4 h-4 text-[#22C55E] flex-shrink-0" />
                <span>{inspectorNotice}</span>
              </div>
            )}

            <div className="flex flex-wrap gap-2 py-2">
              {editableSkills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#E2E8DF] text-[#051C12] text-xs font-bold"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveSkill(skill)}
                    className="text-[#072F1F]/70 hover:text-[#EF4444] transition-colors cursor-pointer"
                    title={`Hapus ${skill}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2.5 pt-4 mt-4 border-t border-[#E9EFEF]">
            <input
              type="text"
              value={newSkillInput}
              onChange={(e) => setNewSkillInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddSkillClick()}
              placeholder="+ Ketik keahlian tambahan (Redis, Flutter, Kubernetes, SQL)..."
              className="spark-input flex-1"
            />
            <button
              type="button"
              onClick={handleAddSkillClick}
              className="spark-btn-primary whitespace-nowrap"
            >
              <Plus className="w-4 h-4 text-[#B4F105]" />
              <span>Tambah</span>
            </button>
          </div>
        </div>
      </div>

      {/* Step 3: Results Section */}
      {analysisResult && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-extrabold text-[#0B130F]">
                3. Top-3 Posisi Karier Paling Cocok
              </h3>
              <p className="text-xs text-[#6C7E75]">
                Kandidat: <strong className="text-[#0B130F]">{candidateName}</strong> &bull; Waktu
                inferensi {analysisResult.inference_time_seconds} detik
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsIDPModalOpen(true)}
              className="spark-btn-primary"
            >
              <Printer className="w-4 h-4 text-[#B4F105]" />
              <span>Cetak / Unduh Rencana Belajar</span>
            </button>
          </div>

          {analysisResult.pii_redacted_stats &&
            (analysisResult.pii_redacted_stats.emails_redacted || 0) +
              (analysisResult.pii_redacted_stats.phones_redacted || 0) +
              (analysisResult.pii_redacted_stats.nik_redacted || 0) +
              (analysisResult.pii_redacted_stats.social_links_redacted || 0) +
              (analysisResult.pii_redacted_stats.dob_redacted || 0) >
              0 && (
              <div className="px-5 py-3.5 rounded-[16px] bg-[#F0FDF4] border border-[#BBF7D0] text-xs font-semibold text-[#166534] flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#22C55E] flex-shrink-0" />
                  <span>
                    <strong>Privasi CV Terlindungi:</strong>{' '}
                    {analysisResult.pii_redacted_stats.emails_redacted || 0} Email,{' '}
                    {analysisResult.pii_redacted_stats.phones_redacted || 0} Nomor HP,{' '}
                    {analysisResult.pii_redacted_stats.nik_redacted || 0} NIK
                    {(analysisResult.pii_redacted_stats.social_links_redacted || 0) > 0
                      ? `, ${analysisResult.pii_redacted_stats.social_links_redacted} Tautan Profil`
                      : ''}
                    {(analysisResult.pii_redacted_stats.dob_redacted || 0) > 0
                      ? `, ${analysisResult.pii_redacted_stats.dob_redacted} Tanggal Lahir`
                      : ''}{' '}
                    disensor otomatis sebelum analisis.
                  </span>
                </div>
                {analysisResult.experience_summary?.inferred_level &&
                  analysisResult.experience_summary.inferred_level !== 'Belum Terdeteksi' && (
                    <span className="spark-badge spark-badge-forest">
                      Estimasi Level: {analysisResult.experience_summary.inferred_level}
                      {analysisResult.experience_summary.estimated_years
                        ? ` (${analysisResult.experience_summary.estimated_years} thn)`
                        : ''}
                    </span>
                  )}
              </div>
            )}

          <div className="space-y-4">
            {analysisResult.top_recommendations.map((rec, idx) => (
              <div
                key={rec.role_id}
                className={`spark-card p-6 sm:p-7 transition-all ${
                  idx === 0 ? 'ring-2 ring-[#072F1F]' : ''
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E9EFEF] pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-extrabold ${
                          idx === 0 ? 'bg-[#B4F105] text-[#051C12]' : 'bg-[#051C12] text-white'
                        }`}
                      >
                        #{idx + 1} {idx === 0 ? 'Paling Cocok' : 'Alternatif'}
                      </span>
                      <h4 className="text-base font-extrabold text-[#0B130F]">{rec.role_title}</h4>
                      <span className="spark-badge spark-badge-forest">{rec.career_level}</span>
                    </div>
                    <p className="text-xs text-[#6C7E75] font-medium mt-1.5">{rec.division}</p>
                  </div>

                  <div className="flex items-center gap-5">
                    <div className="text-right">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#6C7E75]">
                        Skor Hibrida
                      </div>
                      <div className="text-2xl font-extrabold text-[#072F1F]">
                        {rec.overall_match_percentage}%
                      </div>
                    </div>
                    <div className="hidden sm:block border-l border-[#E9EFEF] pl-4 text-xs text-[#6C7E75] space-y-0.5">
                      <div>
                        Skill Wajib:{' '}
                        <strong className="text-[#0B130F]">{rec.lexical_match_percentage}%</strong>
                      </div>
                      <div>
                        Pengalaman:{' '}
                        <strong className="text-[#0B130F]">{rec.semantic_match_percentage}%</strong>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[#6C7E75] my-3.5 leading-relaxed">{rec.description}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3.5 border-t border-[#E9EFEF]">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#15803D] mb-2">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Keahlian Terpenuhi ({rec.matched_skills.length})</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {rec.matched_skills.length > 0 ? (
                        rec.matched_skills.map((s) => (
                          <span
                            key={s}
                            className="px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#15803D] text-[11px] font-bold"
                          >
                            ✓ {s}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-[#6C7E75] italic">
                          Belum ada skill wajib yang cocok
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#DC2626] mb-2">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>Perlu Dipelajari ({rec.missing_skills.length})</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {rec.missing_skills.length > 0 ? (
                        rec.missing_skills.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => onExploreCourseForSkill(s)}
                            className="px-2.5 py-1 rounded-full bg-[#FEE2E2] hover:bg-[#FECACA] text-[#DC2626] text-[11px] font-bold transition-colors cursor-pointer"
                          >
                            + Pelajari {s} &rarr;
                          </button>
                        ))
                      ) : (
                        <span className="text-xs font-bold text-[#15803D]">
                          Semua keahlian wajib sudah Anda kuasai!
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {analysisResult.top_recommendations.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <CompetencyRadar
                userSkills={editableSkills}
                targetRoleTitle={analysisResult.top_recommendations[0].role_title}
                targetRoleSkills={[
                  ...analysisResult.top_recommendations[0].matched_skills,
                  ...analysisResult.top_recommendations[0].missing_skills,
                ]}
              />

              <ExplainableScoreCard
                alphaWeight={alphaWeight}
                onAlphaChange={onAlphaChange}
                lexicalScore={analysisResult.top_recommendations[0].lexical_match_percentage}
                semanticScore={analysisResult.top_recommendations[0].semantic_match_percentage}
                overallScore={analysisResult.top_recommendations[0].overall_match_percentage}
                roleTitle={analysisResult.top_recommendations[0].role_title}
              />
            </div>
          )}

          <div className="spark-card p-6 sm:p-7 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-[1.05rem] font-extrabold text-[#0B130F]">
                  Rekomendasi Kursus Gratis untuk Menutup Skill Gap
                </h3>
                <p className="text-xs text-[#6C7E75]">
                  Materi pilihan untuk melengkapi kompetensi yang belum Anda kuasai
                </p>
              </div>
              <button
                type="button"
                onClick={() => openPrintableAnalysisReport(candidateName, analysisResult)}
                className="spark-btn-light !py-2 !px-3.5 !text-xs self-start sm:self-auto"
              >
                <Download className="w-3.5 h-3.5 text-[#072F1F]" />
                <span>Unduh Laporan (PDF)</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {analysisResult.recommended_courses.map((crs) => (
                <div
                  key={crs.id}
                  className="p-5 rounded-[18px] bg-[#F4F6F5] border border-[#E9EFEF] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-2">
                      <span className="spark-badge spark-badge-forest">{crs.target_skill}</span>
                      <span className="font-bold text-[#6C7E75]">{crs.platform}</span>
                    </div>
                    <h4 className="text-sm font-extrabold text-[#0B130F] line-clamp-2">
                      {crs.title}
                    </h4>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E9EFEF] flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#6C7E75]">
                      {crs.duration_hours} Jam
                    </span>
                    <a
                      href={crs.course_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-extrabold text-[#072F1F] hover:text-[#051C12]"
                    >
                      <span>Mulai Belajar</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Umpan Balik Kualitas Rekomendasi */}
          <div className="spark-card p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-extrabold text-[#0B130F]">
                Apakah rekomendasi karier ini sesuai dengan profilmu?
              </h4>
              <p className="text-xs text-[#6C7E75] mt-0.5">
                {feedbackSaved
                  ? 'Terima kasih! Masukanmu membantu Talenta menyempurnakan akurasi rekomendasi.'
                  : 'Penilaianmu membantu kami terus meningkatkan kualitas pemetaan karier.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isSavingFeedback}
                onClick={() => handleSaveFeedback(true)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  feedbackChoice === true
                    ? 'bg-[#072F1F] border-[#072F1F] text-[#B4F105]'
                    : 'bg-[#F4F6F5] border-[#E2E8DF] text-[#0B130F] hover:bg-[#E2E8DF]'
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>Ya, Membantu</span>
              </button>
              <button
                type="button"
                disabled={isSavingFeedback}
                onClick={() => handleSaveFeedback(false)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  feedbackChoice === false
                    ? 'bg-[#7F1D1D] border-[#7F1D1D] text-white'
                    : 'bg-[#F4F6F5] border-[#E2E8DF] text-[#0B130F] hover:bg-[#E2E8DF]'
                }`}
              >
                <ThumbsDown className="w-3.5 h-3.5" />
                <span>Kurang Sesuai</span>
              </button>
              {feedbackChoice !== null && (
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={feedbackNote}
                    onChange={(e) => setFeedbackNote(e.target.value)}
                    placeholder="Tambah catatan singkat (opsional)"
                    maxLength={200}
                    className="px-3 py-1.5 rounded-full border border-[#D4DFD8] text-xs bg-white focus:outline-none focus:border-[#072F1F]"
                  />
                  {feedbackNote.trim() && (
                    <button
                      type="button"
                      disabled={isSavingFeedback}
                      onClick={() => handleSaveFeedback(feedbackChoice, feedbackNote)}
                      className="px-3 py-1.5 rounded-full bg-[#072F1F] text-[#B4F105] text-xs font-bold cursor-pointer hover:bg-[#051C12]"
                    >
                      Simpan
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {analysisResult.top_recommendations.length > 0 && (
            <IDPPrintReport
              isOpen={isIDPModalOpen}
              onClose={() => setIsIDPModalOpen(false)}
              candidateName={candidateName}
              recommendation={analysisResult.top_recommendations[0]}
              courses={analysisResult.recommended_courses}
              alphaWeight={alphaWeight}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default AnalysisPage;
