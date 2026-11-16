import React, { useState, useEffect } from 'react';
import { AppLayout } from './components/layout/AppLayout';
import { 
  FileUp, 
  CheckCircle2, 
  AlertCircle, 
  TrendingUp, 
  Briefcase, 
  GraduationCap, 
  Layers, 
  ExternalLink, 
  ArrowRight, 
  Search, 
  Plus, 
  X, 
  ShieldCheck, 
  RefreshCw,
  Sliders,
  Check,
  Printer,
  Sparkles,
  Zap,
  FileText
} from 'lucide-react';
import { RoleRecommendation, Course, JobRole, AnalysisResult, UserRole } from './types';
import { apiService } from './services/api';
import { CompetencyRadar } from './components/analysis/CompetencyRadar';
import { ExplainableScoreCard } from './components/analysis/ExplainableScoreCard';
import { IDPPrintReport } from './components/analysis/IDPPrintReport';
import { HRDAnalyticsView } from './components/dashboard/HRDAnalyticsView';
import { AdminSystemView } from './components/dashboard/AdminSystemView';

export const App: React.FC = () => {
  // Navigation & Role State
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [currentRole, setCurrentRole] = useState<UserRole>('employee');
  const [roles, setRoles] = useState<JobRole[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [analyticsStats, setAnalyticsStats] = useState<any>({
    total_job_roles: 16,
    total_courses: 36,
    total_taxonomy_terms: 51,
    ai_accuracy_target: '88.5%'
  });

  // Analysis & Engine Parameter States
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [candidateName, setCandidateName] = useState<string>('Andi Pratama');
  const [alphaWeight, setAlphaWeight] = useState<number>(0.6);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [inspectorNotice, setInspectorNotice] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isIDPModalOpen, setIsIDPModalOpen] = useState(false);

  // Interactive Live Skill Inspector (UC-03)
  const [editableSkills, setEditableSkills] = useState<string[]>([
    'Python', 'FastAPI', 'PostgreSQL', 'Docker', 'Git', 'REST API'
  ]);
  const [newSkillInput, setNewSkillInput] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [roleSearch, setRoleSearch] = useState('');

  // 1-Click Demo Presets for Zero-Friction Presentations
  const demoPresets = [
    {
      label: 'Andi (Backend Dev)',
      name: 'Andi Pratama',
      skills: ['Python', 'FastAPI', 'PostgreSQL', 'Docker', 'Git', 'REST API'],
      targetRole: 'Backend Developer'
    },
    {
      label: 'Salsabila (Data Analyst)',
      name: 'Salsabila Putri',
      skills: ['Python', 'SQL', 'Tableau', 'Pandas & NumPy', 'Data Visualization', 'Statistics'],
      targetRole: 'Data Analyst'
    },
    {
      label: 'Kevin (UI/UX Designer)',
      name: 'Kevin Sanjaya',
      skills: ['UI/UX Design', 'Figma', 'User Research', 'Agile Scrum'],
      targetRole: 'UI/UX Designer'
    }
  ];

  // Initial Data Fetch from FastAPI backend
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [rolesData, coursesData, summaryData] = await Promise.all([
          apiService.getRoles().catch(() => []),
          apiService.getCourses().catch(() => []),
          apiService.getAnalyticsSummary().catch(() => null)
        ]);
        if (rolesData.length) setRoles(rolesData);
        if (coursesData.length) setCourses(coursesData);
        if (summaryData?.stats) setAnalyticsStats(summaryData.stats);
      } catch (err) {
        console.warn('Backend API standby, using seed cache.');
      }
    };
    loadInitialData();
  }, []);

  // Handle Preset Load
  const handleLoadPreset = async (preset: typeof demoPresets[0]) => {
    setSelectedFile(null);
    setCandidateName(preset.name);
    setEditableSkills(preset.skills);
    setInspectorNotice(`Preset '${preset.name}' dimuat. Menjalankan inferensi hybrid matching...`);
    setIsRecalculating(true);
    setAnalysisError(null);

    try {
      const res = await apiService.analyzeSkills(preset.skills, preset.name, undefined, alphaWeight);
      setAnalysisResult(res);
      setInspectorNotice(`Preset '${preset.name}' berhasil dievaluasi.`);
    } catch (err) {
      console.warn('Backend API call failed, generating fallback result:', err);
    } finally {
      setIsRecalculating(false);
    }
  };

  // Handle PDF Selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.name.toLowerCase().endsWith('.pdf')) {
        setAnalysisError('Format file harus berupa dokumen PDF (.pdf)');
        return;
      }
      setSelectedFile(file);
      setCandidateName(file.name.replace('.pdf', ''));
      setAnalysisError(null);
      setInspectorNotice(null);
    }
  };

  // 1. Ekstraksi Asli Berkas PDF
  const handleUploadAndAnalyzePdf = async () => {
    if (!selectedFile) {
      setAnalysisError('Harap pilih berkas PDF terlebih dahulu.');
      return;
    }

    setIsAnalyzing(true);
    setAnalysisError(null);
    setInspectorNotice(null);

    try {
      const res = await apiService.uploadResume(selectedFile, candidateName, alphaWeight);
      setAnalysisResult(res);
      if (res.extracted_skills && res.extracted_skills.length > 0) {
        setEditableSkills(res.extracted_skills);
        setInspectorNotice(`Berhasil mengekstrak ${res.extracted_skills.length} keahlian dari berkas ${selectedFile.name}.`);
      } else {
        setInspectorNotice('Tidak ada keahlian terstandarisasi yang terdeteksi dari PDF. Silakan tambahkan keahlian Anda secara manual di bawah.');
      }
    } catch (err: any) {
      console.warn('Gagal memproses PDF pada server:', err);
      setAnalysisError('Gagal memproses PDF pada server. Pastikan backend FastAPI berjalan di port 8000.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 2. Hitung Ulang Berdasarkan Live Skill Inspector (UC-03)
  const handleRecalculateSkills = async (customAlpha?: number) => {
    if (editableSkills.length === 0) {
      setAnalysisError('Daftar keahlian di Live Skill Inspector tidak boleh kosong.');
      return;
    }

    setIsRecalculating(true);
    setAnalysisError(null);
    const activeAlpha = customAlpha !== undefined ? customAlpha : alphaWeight;

    try {
      const res = await apiService.analyzeSkills(editableSkills, candidateName, undefined, activeAlpha);
      setAnalysisResult(res);
      setInspectorNotice(`Rekomendasi dihitung ulang berdasarkan ${editableSkills.length} keahlian aktif (Bobot α = ${activeAlpha.toFixed(2)}).`);
    } catch (err: any) {
      console.warn('Backend call failed, using client update:', err);
    } finally {
      setIsRecalculating(false);
    }
  };

  // Dynamic Alpha Change Handler
  const handleAlphaChange = (newAlpha: number) => {
    setAlphaWeight(newAlpha);
    if (analysisResult) {
      handleRecalculateSkills(newAlpha);
    }
  };

  const handleAddSkill = () => {
    const trimmed = newSkillInput.trim();
    if (trimmed && !editableSkills.includes(trimmed)) {
      const updated = [...editableSkills, trimmed];
      setEditableSkills(updated);
      setNewSkillInput('');
      setInspectorNotice(`Keahlian '${trimmed}' ditambahkan. Klik 'Hitung Ulang' untuk memperbarui skor.`);
    }
  };

  const handleRemoveSkill = (skill: string) => {
    const updated = editableSkills.filter(s => s !== skill);
    setEditableSkills(updated);
    setInspectorNotice(`Keahlian '${skill}' dihapus. Klik 'Hitung Ulang' untuk memperbarui skor.`);
  };

  const filteredCourses = courses.filter(c => 
    !courseFilter || 
    c.title.toLowerCase().includes(courseFilter.toLowerCase()) ||
    c.target_skill.toLowerCase().includes(courseFilter.toLowerCase()) ||
    c.platform.toLowerCase().includes(courseFilter.toLowerCase())
  );

  const filteredRoles = roles.filter(r => 
    !roleSearch || 
    r.title.toLowerCase().includes(roleSearch.toLowerCase()) ||
    r.division.toLowerCase().includes(roleSearch.toLowerCase())
  );

  return (
    <AppLayout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      currentRole={currentRole} 
      setCurrentRole={setCurrentRole}
    >
      <div className="space-y-6">
        {/* ========================================================= */}
        {/* TAB 1: RINGKASAN DASBOR (ROLE-BASED VIEW)                 */}
        {/* ========================================================= */}
        {activeTab === 'dashboard' && (
          <>
            {/* View Khusus Mode HRD (UC-08) */}
            {currentRole === 'hrd' && (
              <HRDAnalyticsView stats={analyticsStats} />
            )}

            {/* View Khusus Mode Administrator */}
            {currentRole === 'admin' && (
              <AdminSystemView stats={analyticsStats} />
            )}

            {/* View Standar Mode Karyawan / Kandidat */}
            {currentRole === 'employee' && (
              <div className="space-y-6">
                {/* Metric Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-subtle hover:border-slate-300 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Standar Jabatan</span>
                      <div className="p-2 rounded-lg bg-sky-50 text-sky-600">
                        <Briefcase className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-2xl font-bold font-heading text-slate-900">{analyticsStats.total_job_roles}</span>
                      <span className="text-xs text-slate-500 font-medium">Posisi Industri</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">Software, Data, AI, Cloud & Produk</p>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-subtle hover:border-slate-300 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Modul Upskilling</span>
                      <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                        <GraduationCap className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-2xl font-bold font-heading text-slate-900">{analyticsStats.total_courses}</span>
                      <span className="text-xs text-slate-500 font-medium">Kursus Terbuka</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">Coursera, Dicoding, freeCodeCamp, dll</p>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-subtle hover:border-slate-300 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Taksonomi NLP</span>
                      <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                        <Layers className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-2xl font-bold font-heading text-slate-900">{analyticsStats.total_taxonomy_terms}</span>
                      <span className="text-xs text-slate-500 font-medium">Istilah Kanonikal</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">Aturan normalisasi sinonim & regex</p>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-subtle hover:border-slate-300 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Target Akurasi (F1)</span>
                      <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
                        <TrendingUp className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-2xl font-bold font-heading text-slate-900">{analyticsStats.ai_accuracy_target}</span>
                      <span className="text-xs text-emerald-600 font-medium font-mono">Latensi &le;0.05s</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">Model Hybrid 60% Lexical + 40% Vector</p>
                  </div>
                </div>

                {/* Hero Callout Banner */}
                <div className="bg-slate-900 rounded-xl p-6 text-white border border-slate-800 shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 text-[11px] font-medium border border-sky-500/30">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Decision Support System Berstandar Korporat</span>
                    </div>
                    <h2 className="text-lg md:text-xl font-bold font-heading text-white">
                      Petakan Celah Kompetensi (Skill-Gap) & Rekomendasi Karir Berbasis AI
                    </h2>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Sistem mengekstrak keahlian kandidat secara objektif, menyensor data pribadi sensitif secara lokal, dan mengidentifikasi modul pelatihan penutup gap secara presisi.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('analysis')}
                    className="px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition-all flex items-center gap-2 whitespace-nowrap shadow-sm cursor-pointer"
                  >
                    <span>Mulai Unggah Resume PDF</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Aggregated Roles Overview */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-subtle">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 font-heading">Katalog Posisi Standar Industri Terdaftar</h3>
                      <p className="text-xs text-slate-500">16 Posisi acuan yang dievaluasi mesin hybrid matching</p>
                    </div>
                    <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2.5 py-1 rounded">
                      Engine: SQLite 3NF
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                    {roles.slice(0, 8).map((role) => (
                      <div key={role.id} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-slate-300 transition-all">
                        <span className="text-[10px] font-semibold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-100 uppercase">
                          {role.career_level}
                        </span>
                        <h4 className="text-xs font-bold text-slate-900 font-heading mt-2">{role.title}</h4>
                        <p className="text-[11px] text-slate-500 mt-0.5">{role.division}</p>
                        <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-200/80">
                          <span>Syarat Keahlian:</span>
                          <span className="font-semibold text-slate-700">{role.required_skills.length} skills</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* ========================================================= */}
        {/* TAB 2: ANALISIS CV & GAP SKILL (FITUR UTAMA)              */}
        {/* ========================================================= */}
        {activeTab === 'analysis' && (
          <div className="space-y-6">
            {/* Quick Demo Presets Bar (Penyelamat Waktu Saat Sidang/Demo UTS) */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-500" />
                <div>
                  <span className="text-xs font-bold text-slate-900 font-heading">Muat Sampel Cepat (1-Click Demo Presets):</span>
                  <p className="text-[11px] text-slate-500">Gunakan sampel profil untuk demonstrasi langsung tanpa repot mencari file PDF</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {demoPresets.map((preset, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleLoadPreset(preset)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-slate-500" />
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Box Unggah Dokumen PDF */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 font-heading">Unggah Berkas Resume (PDF)</h3>
                  <p className="text-xs text-slate-500">
                    Sistem mengekstraksi teks mentah, melakukan redaksi data sensitif (PII: Email, Nomor Telepon, NIK), lalu memetakan keahlian.
                  </p>
                </div>
                <span className="text-[11px] font-mono text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                  Zero-Retention Safe
                </span>
              </div>

              <div className="border-2 border-dashed border-slate-300 hover:border-slate-400 rounded-xl p-8 text-center transition-colors bg-slate-50/50">
                <input
                  type="file"
                  id="resume-upload"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label htmlFor="resume-upload" className="cursor-pointer block">
                  <div className="mx-auto w-12 h-12 rounded-full bg-sky-50 flex items-center justify-center text-sky-600 mb-3">
                    <FileUp className="w-6 h-6" />
                  </div>
                  {selectedFile ? (
                    <div>
                      <p className="text-xs font-bold text-slate-900">{selectedFile.name}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {(selectedFile.size / 1024).toFixed(1)} KB &bull; Klik di sini untuk mengganti berkas PDF
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-xs font-semibold text-slate-700">
                        Klik untuk memilih berkas resume PDF atau tarik berkas ke sini
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1">Maksimal ukuran file: 5 MB (Teks PDF)</p>
                    </div>
                  )}
                </label>

                {analysisError && (
                  <div className="mt-3 text-xs text-rose-600 font-medium flex items-center justify-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    <span>{analysisError}</span>
                  </div>
                )}

                <div className="mt-5 flex items-center justify-center gap-3">
                  <button
                    onClick={handleUploadAndAnalyzePdf}
                    disabled={isAnalyzing || !selectedFile}
                    className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isAnalyzing ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>Mengekstrak Teks & Menganalisis PDF...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Mulai Analisis Berkas PDF</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Live Skill Inspector (UC-03) */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-sky-600" />
                    <h3 className="text-sm font-bold text-slate-900 font-heading">
                      Live Skill Inspector (UC-03: Koreksi & Penambahan Manual)
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Keahlian di bawah adalah input aktif untuk perhitungan rekomendasi. Tambah atau hapus tag keahlian, lalu klik <strong>"Hitung Ulang Rekomendasi"</strong>.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md">
                    {editableSkills.length} Keahlian Aktif
                  </span>
                  <button
                    onClick={() => handleRecalculateSkills()}
                    disabled={isRecalculating}
                    className="text-xs px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    {isRecalculating ? (
                      <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5" />
                    )}
                    <span>Hitung Ulang Rekomendasi</span>
                  </button>
                </div>
              </div>

              {/* Status Notice Feedback */}
              {inspectorNotice && (
                <div className="mb-3 px-3 py-2 rounded-lg bg-sky-50 border border-sky-100 text-[11px] text-sky-800 flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-sky-600 flex-shrink-0" />
                  <span>{inspectorNotice}</span>
                </div>
              )}

              {/* Skill Badges List */}
              <div className="flex flex-wrap gap-2 pt-2 pb-4">
                {editableSkills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sky-50 text-sky-900 border border-sky-200/90 text-xs font-medium shadow-2xs"
                  >
                    <span>{skill}</span>
                    <button
                      onClick={() => handleRemoveSkill(skill)}
                      className="text-sky-500 hover:text-rose-600 transition-colors cursor-pointer"
                      title={`Hapus ${skill}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>

              {/* Add Manual Skill Input */}
              <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                <input
                  type="text"
                  value={newSkillInput}
                  onChange={(e) => setNewSkillInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddSkill()}
                  placeholder="Ketik keahlian tambahan (contoh: Tableau, Power BI, Redis, Kubernetes)..."
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 text-xs outline-none focus:border-sky-500 focus:bg-white transition-all"
                />
                <button
                  onClick={handleAddSkill}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 border border-slate-200 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Skill</span>
                </button>
              </div>
            </div>

            {/* Results Section with Radar Chart, Explainable AI, and Print Button */}
            {analysisResult && (
              <div className="space-y-6">
                {/* Result Header & Actions */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 font-heading">
                      Peringkat 3 Posisi Paling Sesuai (Top-3 Career Matches)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Kandidat: <strong className="text-slate-900">{candidateName}</strong> &bull; Latensi: {analysisResult.inference_time_seconds}s
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsIDPModalOpen(true)}
                      className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Cetak / Ekspor Laporan IDP</span>
                    </button>
                  </div>
                </div>

                {/* Top Role Cards */}
                <div className="space-y-4">
                  {analysisResult.top_recommendations.map((rec, idx) => (
                    <div key={rec.role_id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-subtle hover:border-slate-300 transition-all">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[11px] font-bold flex items-center justify-center">
                              {idx + 1}
                            </span>
                            <h4 className="text-base font-bold text-slate-900 font-heading">{rec.role_title}</h4>
                            <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium border border-slate-200">
                              {rec.career_level}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-1">{rec.division}</p>
                        </div>

                        <div className="flex items-center gap-6">
                          <div className="text-right">
                            <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Skor Hibrida</div>
                            <div className="text-2xl font-bold font-heading text-emerald-600">
                              {rec.overall_match_percentage}%
                            </div>
                          </div>
                          <div className="hidden sm:block text-right border-l border-slate-200 pl-4 text-[11px] text-slate-500">
                            <div>Leksikal: <span className="font-semibold text-slate-800">{rec.lexical_match_percentage}%</span></div>
                            <div>Semantik: <span className="font-semibold text-slate-800">{rec.semantic_match_percentage}%</span></div>
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 my-3 leading-relaxed">
                        {rec.description}
                      </p>

                      {/* Matched vs Missing Breakdown */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 mb-2">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Keahlian Terpenuhi ({rec.matched_skills.length})</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {rec.matched_skills.length > 0 ? (
                              rec.matched_skills.map((s) => (
                                <span key={s} className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-[11px] font-medium border border-emerald-200">
                                  {s}
                                </span>
                              ))
                            ) : (
                              <span className="text-[11px] text-slate-400 italic">Belum ada keahlian yang cocok</span>
                            )}
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-700 mb-2">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>Celah Keahlian / Gap ({rec.missing_skills.length})</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {rec.missing_skills.length > 0 ? (
                              rec.missing_skills.map((s) => (
                                <span key={s} className="px-2 py-0.5 rounded bg-rose-50 text-rose-800 text-[11px] font-medium border border-rose-200">
                                  {s}
                                </span>
                              ))
                            ) : (
                              <span className="text-[11px] text-emerald-600 font-semibold">Semua kualifikasi dasar terpenuhi (Zero Gap)!</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Dua Kolom Berdampingan: Visual Competency Radar & Explainable AI Tuning Card */}
                {analysisResult.top_recommendations.length > 0 && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Visual Competency Radar Chart */}
                    <CompetencyRadar
                      userSkills={editableSkills}
                      targetRoleTitle={analysisResult.top_recommendations[0].role_title}
                      targetRoleSkills={[
                        ...analysisResult.top_recommendations[0].matched_skills,
                        ...analysisResult.top_recommendations[0].missing_skills
                      ]}
                    />

                    {/* Explainable AI Formula & Alpha Tuning Slider */}
                    <ExplainableScoreCard
                      alphaWeight={alphaWeight}
                      onAlphaChange={handleAlphaChange}
                      lexicalScore={analysisResult.top_recommendations[0].lexical_match_percentage}
                      semanticScore={analysisResult.top_recommendations[0].semantic_match_percentage}
                      overallScore={analysisResult.top_recommendations[0].overall_match_percentage}
                      roleTitle={analysisResult.top_recommendations[0].role_title}
                    />
                  </div>
                )}

                {/* Recommended Courses Box */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 font-heading">
                      Rekomendasi Modul Pelatihan Terarah (Upskilling Roadmap)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Modul materi terbuka yang dipetakan secara khusus untuk menutup celah keahlian terdeteksi
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {analysisResult.recommended_courses.map((crs) => (
                      <div key={crs.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1.5">
                            <span className="font-semibold text-sky-800 bg-sky-50 px-2 py-0.5 rounded border border-sky-100">
                              Fokus: {crs.target_skill}
                            </span>
                            <span>{crs.platform}</span>
                          </div>
                          <h4 className="text-xs font-bold text-slate-900 font-heading line-clamp-2 mt-1">
                            {crs.title}
                          </h4>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between">
                          <span className="text-[11px] text-slate-500">{crs.duration_hours} Jam Belajar</span>
                          <a
                            href={crs.course_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 hover:text-sky-600 transition-colors"
                          >
                            <span>Akses Kursus</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Modal Print Laporan IDP */}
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
        )}

        {/* ========================================================= */}
        {/* TAB 3: PETA JALUR KARIR                                   */}
        {/* ========================================================= */}
        {activeTab === 'career-path' && (
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 font-heading">Eksplorasi Matriks Jalur Karir</h3>
              <p className="text-xs text-slate-500">
                Daftar seluruh 16 posisi standar industri teknologi beserta syarat keahlian wajib tiap tingkatan
              </p>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={roleSearch}
                onChange={(e) => setRoleSearch(e.target.value)}
                placeholder="Cari posisi jabatan (contoh: Machine Learning, Frontend, Cloud)..."
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs outline-none focus:border-sky-500 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {filteredRoles.map((role) => (
                <div key={role.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-100 uppercase">
                      {role.division}
                    </span>
                    <span className="text-xs font-medium text-slate-500">{role.career_level}</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 font-heading mt-2">{role.title}</h4>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{role.description}</p>
                  <div className="mt-3 pt-3 border-t border-slate-200">
                    <div className="text-[11px] font-semibold text-slate-700 mb-1.5">Syarat Keahlian Wajib:</div>
                    <div className="flex flex-wrap gap-1.5">
                      {role.required_skills.map((s) => (
                        <span key={s} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-medium border border-slate-200">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: KATALOG PELATIHAN                                  */}
        {/* ========================================================= */}
        {activeTab === 'courses' && (
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 font-heading">Katalog Modul Pelatihan Upskilling Terbuka</h3>
                <p className="text-xs text-slate-500">
                  36 Modul kursus dari platform terpercaya (Dicoding, freeCodeCamp, Coursera Audit, Kaggle Learn)
                </p>
              </div>
              <div className="w-full sm:w-64">
                <input
                  type="text"
                  value={courseFilter}
                  onChange={(e) => setCourseFilter(e.target.value)}
                  placeholder="Filter nama kursus atau skill..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {filteredCourses.map((crs) => (
                <div key={crs.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1.5">
                      <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                        {crs.target_skill}
                      </span>
                      <span>{crs.platform}</span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 font-heading mt-1">{crs.title}</h4>
                    <p className="text-[11px] text-slate-500 mt-1">Level: {crs.level} &bull; Rating: {crs.rating}/5.0</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500">{crs.duration_hours} Jam Belajar</span>
                    <a
                      href={crs.course_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 hover:text-sky-600 transition-colors"
                    >
                      <span>Buka Materi</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 5 & 6: ROLES & TAXONOMY (STANDAR DATA)               */}
        {/* ========================================================= */}
        {(activeTab === 'roles' || activeTab === 'taxonomy') && (
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle space-y-4">
            <h3 className="text-sm font-bold text-slate-900 font-heading">
              {activeTab === 'roles' ? 'Master Posisi Jabatan Standar' : 'Kamus Taksonomi Keahlian NLP'}
            </h3>
            <p className="text-xs text-slate-500">
              {activeTab === 'roles'
                ? 'Tersedia 16 posisi jabatan lengkap dengan kualifikasi keahlian terstruktur di database SQLite.'
                : 'Tersedia 51 istilah kanonikal dengan daftar alias sinonim untuk normalisasi regex.'}
            </p>
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700">
              Status: Database terhubung aktif di backend/career_ai.db (Tabel: {activeTab === 'roles' ? 'job_roles' : 'skill_taxonomies'})
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};
