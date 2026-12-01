import React, { useState, useEffect, useCallback } from 'react';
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
  Zap,
  FileText,
  Trash2,
  Edit3,
} from 'lucide-react';
import {
  Course,
  JobRole,
  AnalysisResult,
  AnalysisHistoryItem,
  SkillTaxonomy,
  UserProfile,
  UserRole,
} from './types';
import { apiService } from './services/api';
import { CompetencyRadar } from './components/analysis/CompetencyRadar';
import { ExplainableScoreCard } from './components/analysis/ExplainableScoreCard';
import { IDPPrintReport } from './components/analysis/IDPPrintReport';
import { HRDAnalyticsView } from './components/dashboard/HRDAnalyticsView';
import { AdminSystemView } from './components/dashboard/AdminSystemView';
import { AuthView } from './components/auth/AuthView';
import { RolesCrudView } from './components/admin/RolesCrudView';
import { TaxonomyCrudView } from './components/admin/TaxonomyCrudView';
import { HistoryView } from './components/analysis/HistoryView';

export const App: React.FC = () => {
  // Authentication & Session State
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('talenta_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Navigation & Role State
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [currentRole, setCurrentRole] = useState<UserRole>(
    currentUser?.role || 'employee'
  );
  const [roles, setRoles] = useState<JobRole[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [taxonomies, setTaxonomies] = useState<SkillTaxonomy[]>([]);
  const [historyItems, setHistoryItems] = useState<AnalysisHistoryItem[]>([]);
  const [topMissingSkills, setTopMissingSkills] = useState<Array<{ skill: string; count: number }>>(
    []
  );
  const [recentEvaluations, setRecentEvaluations] = useState<Array<any>>([]);
  const [analyticsStats, setAnalyticsStats] = useState<any>({
    total_job_roles: 16,
    total_courses: 36,
    total_taxonomy_terms: 51,
    total_evaluations_run: 4,
    avg_gap_per_candidate: 1.8,
    qualified_percentage: 75.0,
    ai_accuracy_target: '88.5%',
  });

  // Analysis & Engine Parameter States
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [candidateName, setCandidateName] = useState<string>(
    currentUser?.full_name || 'Andi Pratama'
  );
  const [alphaWeight, setAlphaWeight] = useState<number>(0.6);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [inspectorNotice, setInspectorNotice] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isIDPModalOpen, setIsIDPModalOpen] = useState(false);

  // Interactive Skill Editor
  const [editableSkills, setEditableSkills] = useState<string[]>([
    'Python',
    'FastAPI',
    'PostgreSQL',
    'Docker',
    'Git',
    'REST API',
  ]);
  const [newSkillInput, setNewSkillInput] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [roleSearch, setRoleSearch] = useState('');

  // Modal Tambah / Edit Kursus (Admin & HRD)
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCoursePlatform, setNewCoursePlatform] = useState('Dicoding');
  const [newCourseSkill, setNewCourseSkill] = useState('');
  const [newCourseLevel, setNewCourseLevel] = useState('Intermediate');
  const [newCourseHours, setNewCourseHours] = useState(12);
  const [newCourseUrl, setNewCourseUrl] = useState('https://www.dicoding.com');

  // 1-Click Demo Presets
  const demoPresets = [
    {
      label: 'Andi (Backend Dev)',
      name: 'Andi Pratama',
      skills: ['Python', 'FastAPI', 'PostgreSQL', 'Docker', 'Git', 'REST API'],
    },
    {
      label: 'Salsabila (Data Analyst)',
      name: 'Salsabila Putri',
      skills: ['Python', 'SQL', 'Tableau', 'Pandas & NumPy', 'Data Visualization', 'Statistics'],
    },
    {
      label: 'Kevin (UI/UX Designer)',
      name: 'Kevin Sanjaya',
      skills: ['UI/UX Design', 'Figma', 'User Research', 'Agile Scrum'],
    },
  ];

  // Fetch all live data from FastAPI backend
  const loadInitialData = useCallback(async () => {
    try {
      const [rolesData, coursesData, taxData, summaryData, historyData] = await Promise.all([
        apiService.getRoles().catch(() => []),
        apiService.getCourses().catch(() => []),
        apiService.getTaxonomies().catch(() => []),
        apiService.getAnalyticsSummary().catch(() => null),
        apiService.getAnalysisHistory().catch(() => []),
      ]);
      if (rolesData.length) setRoles(rolesData);
      if (coursesData.length) setCourses(coursesData);
      if (taxData.length) setTaxonomies(taxData);
      if (historyData.length) setHistoryItems(historyData);
      if (summaryData) {
        if (summaryData.stats) setAnalyticsStats(summaryData.stats);
        if (summaryData.top_missing_skills) setTopMissingSkills(summaryData.top_missing_skills);
        if (summaryData.recent_evaluations) setRecentEvaluations(summaryData.recent_evaluations);
      }
    } catch {
      console.warn('Backend API standby, using local state.');
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Handle Login / Demo Auth
  const handleAuthSuccess = (user: UserProfile, token: string) => {
    setCurrentUser(user);
    setCurrentRole(user.role);
    setCandidateName(user.full_name);
    localStorage.setItem('talenta_user', JSON.stringify(user));
    localStorage.setItem('talenta_token', token);
    loadInitialData();
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('talenta_user');
    localStorage.removeItem('talenta_token');
  };

  // Sinkronkan perpindahan peran di Sidebar dengan token Bearer resmi dari backend
  const handleRoleSwitch = async (newRole: UserRole) => {
    setCurrentRole(newRole);
    try {
      const res = await apiService.demoLogin(newRole);
      setCurrentUser(res.user);
      localStorage.setItem('talenta_user', JSON.stringify(res.user));
      localStorage.setItem('talenta_token', res.access_token);
    } catch {
      // Fallback tetap pindah tampilan jika backend sedang offline
    }
  };

  // Handle Preset Load
  const handleLoadPreset = async (preset: (typeof demoPresets)[0]) => {
    setSelectedFile(null);
    setCandidateName(preset.name);
    setEditableSkills(preset.skills);
    setInspectorNotice(`Profil sampel '${preset.name}' dimuat. Menghitung kecocokan karier...`);
    setIsRecalculating(true);
    setAnalysisError(null);

    try {
      const res = await apiService.analyzeSkills(
        preset.skills,
        preset.name,
        undefined,
        alphaWeight,
        currentUser?.id,
        true
      );
      setAnalysisResult(res);
      setInspectorNotice(`Rekomendasi karier untuk '${preset.name}' berhasil ditampilkan.`);
      loadInitialData();
    } catch (err) {
      console.warn('Backend API call failed:', err);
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

  // 1. Upload & Analyze PDF Resume
  const handleUploadAndAnalyzePdf = async () => {
    if (!selectedFile) {
      setAnalysisError('Harap pilih berkas CV PDF terlebih dahulu.');
      return;
    }

    setIsAnalyzing(true);
    setAnalysisError(null);
    setInspectorNotice(null);

    try {
      const res = await apiService.uploadResume(
        selectedFile,
        candidateName,
        alphaWeight,
        currentUser?.id
      );
      setAnalysisResult(res);
      if (res.extracted_skills && res.extracted_skills.length > 0) {
        setEditableSkills(res.extracted_skills);
        setInspectorNotice(
          `Berhasil menemukan ${res.extracted_skills.length} keahlian dari CV ${selectedFile.name}.`
        );
      } else {
        setInspectorNotice(
          'Belum ada keahlian standar yang terbaca otomatis dari PDF. Silakan tambahkan keahlian Anda secara manual di bawah.'
        );
      }
      loadInitialData();
    } catch {
      setAnalysisError(
        'Gagal memproses PDF pada server. Pastikan server backend FastAPI aktif di port 8000.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 2. Recalculate Based on Edited Skills
  const handleRecalculateSkills = async (customAlpha?: number, saveToHistory: boolean = true) => {
    if (editableSkills.length === 0) {
      setAnalysisError('Daftar keahlian Anda tidak boleh kosong.');
      return;
    }

    setIsRecalculating(true);
    setAnalysisError(null);
    const activeAlpha = customAlpha !== undefined ? customAlpha : alphaWeight;

    try {
      const res = await apiService.analyzeSkills(
        editableSkills,
        candidateName,
        undefined,
        activeAlpha,
        currentUser?.id,
        saveToHistory
      );
      setAnalysisResult(res);
      setInspectorNotice(
        `Rekomendasi karier berhasil diperbarui berdasarkan ${editableSkills.length} keahlian Anda.`
      );
      if (saveToHistory) loadInitialData();
    } catch (err) {
      console.warn('Backend call failed:', err);
    } finally {
      setIsRecalculating(false);
    }
  };

  const handleAlphaChange = (newAlpha: number) => {
    setAlphaWeight(newAlpha);
    if (analysisResult) {
      handleRecalculateSkills(newAlpha, false);
    }
  };

  const handleAddSkill = () => {
    const trimmed = newSkillInput.trim();
    if (trimmed && !editableSkills.includes(trimmed)) {
      const updated = [...editableSkills, trimmed];
      setEditableSkills(updated);
      setNewSkillInput('');
      setInspectorNotice(
        `Keahlian '${trimmed}' ditambahkan. Klik 'Perbarui Rekomendasi' untuk melihat skor terbaru.`
      );
    }
  };

  const handleRemoveSkill = (skill: string) => {
    const updated = editableSkills.filter((s) => s !== skill);
    setEditableSkills(updated);
    setInspectorNotice(
      `Keahlian '${skill}' dihapus. Klik 'Perbarui Rekomendasi' untuk melihat skor terbaru.`
    );
  };

  const handleReloadFromHistory = async (name: string, skills: string[]) => {
    setCandidateName(name);
    setEditableSkills(skills);
    setActiveTab('analysis');
    setIsRecalculating(true);
    try {
      const res = await apiService.analyzeSkills(
        skills,
        name,
        undefined,
        alphaWeight,
        currentUser?.id,
        false
      );
      setAnalysisResult(res);
      setInspectorNotice(`Memuat kembali hasil analisis milik '${name}'.`);
    } finally {
      setIsRecalculating(false);
    }
  };

  const handleDeleteHistory = async (recordId: string) => {
    try {
      await apiService.deleteAnalysisHistory(recordId);
      loadInitialData();
    } catch {
      console.warn('Gagal menghapus riwayat.');
    }
  };

  const openCreateCourseModal = () => {
    setEditingCourse(null);
    setNewCourseTitle('');
    setNewCoursePlatform('Dicoding');
    setNewCourseSkill('');
    setNewCourseLevel('Intermediate');
    setNewCourseHours(12);
    setNewCourseUrl('https://www.dicoding.com');
    setIsCourseModalOpen(true);
  };

  const openEditCourseModal = (crs: Course) => {
    setEditingCourse(crs);
    setNewCourseTitle(crs.title);
    setNewCoursePlatform(crs.platform);
    setNewCourseSkill(crs.target_skill);
    setNewCourseLevel(crs.level || 'Intermediate');
    setNewCourseHours(crs.duration_hours);
    setNewCourseUrl(crs.course_url);
    setIsCourseModalOpen(true);
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseTitle.trim() || !newCourseSkill.trim()) return;
    try {
      if (editingCourse) {
        await apiService.updateCourse(editingCourse.id, {
          title: newCourseTitle.trim(),
          platform: newCoursePlatform.trim(),
          target_skill: newCourseSkill.trim(),
          level: newCourseLevel.trim() || 'Intermediate',
          duration_hours: Number(newCourseHours) || 10,
          course_url: newCourseUrl.trim() || 'https://www.dicoding.com',
        });
      } else {
        await apiService.createCourse({
          title: newCourseTitle.trim(),
          platform: newCoursePlatform.trim(),
          target_skill: newCourseSkill.trim(),
          level: newCourseLevel.trim() || 'Intermediate',
          duration_hours: Number(newCourseHours) || 10,
          course_url: newCourseUrl.trim() || 'https://www.dicoding.com',
          is_free: true,
          rating: 4.8,
        });
      }
      setIsCourseModalOpen(false);
      setEditingCourse(null);
      setNewCourseTitle('');
      setNewCourseSkill('');
      loadInitialData();
    } catch {
      console.warn('Gagal menyimpan data kursus.');
    }
  };

  const handleDeleteCourse = async (courseId: string, title: string) => {
    if (!window.confirm(`Hapus kursus "${title}"?`)) return;
    try {
      await apiService.deleteCourse(courseId);
      loadInitialData();
    } catch {
      console.warn('Gagal menghapus kursus.');
    }
  };

  // Show Login / Register Screen if not logged in
  if (!currentUser) {
    return <AuthView onAuthSuccess={handleAuthSuccess} />;
  }

  const filteredCourses = courses.filter(
    (c) =>
      !courseFilter ||
      c.title.toLowerCase().includes(courseFilter.toLowerCase()) ||
      c.target_skill.toLowerCase().includes(courseFilter.toLowerCase()) ||
      c.platform.toLowerCase().includes(courseFilter.toLowerCase())
  );

  const filteredRoles = roles.filter(
    (r) =>
      !roleSearch ||
      r.title.toLowerCase().includes(roleSearch.toLowerCase()) ||
      r.division.toLowerCase().includes(roleSearch.toLowerCase())
  );

  return (
    <AppLayout
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      currentRole={currentRole}
      setCurrentRole={handleRoleSwitch}
      currentUser={currentUser}
      onLogout={handleLogout}
      rolesCount={roles.length || analyticsStats.total_job_roles}
      coursesCount={courses.length || analyticsStats.total_courses}
      taxonomiesCount={taxonomies.length || analyticsStats.total_taxonomy_terms}
    >
      <div className="space-y-6">
        {/* ========================================================= */}
        {/* TAB 1: BERANDA & RINGKASAN (ROLE-BASED VIEW)              */}
        {/* ========================================================= */}
        {activeTab === 'dashboard' && (
          <>
            {currentRole === 'hrd' && (
              <HRDAnalyticsView
                stats={analyticsStats}
                topMissingSkills={topMissingSkills}
                recentEvaluations={recentEvaluations}
              />
            )}

            {currentRole === 'admin' && (
              <AdminSystemView stats={analyticsStats} onNavigateTab={setActiveTab} />
            )}

            {currentRole === 'employee' && (
              <div className="space-y-6">
                {/* Friendly Metric Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-subtle hover:border-slate-300 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Pilihan Karier
                      </span>
                      <div className="p-2 rounded-lg bg-sky-50 text-sky-600">
                        <Briefcase className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-2xl font-bold font-heading text-slate-900">
                        {roles.length || analyticsStats.total_job_roles}
                      </span>
                      <span className="text-xs text-slate-500 font-medium">Posisi Jabatan</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Software, Data, AI, Cloud & Desain Produk
                    </p>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-subtle hover:border-slate-300 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Kursus Gratis
                      </span>
                      <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                        <GraduationCap className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-2xl font-bold font-heading text-slate-900">
                        {courses.length || analyticsStats.total_courses}
                      </span>
                      <span className="text-xs text-slate-500 font-medium">Materi Belajar</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Dicoding, Coursera, freeCodeCamp & Kaggle
                    </p>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-subtle hover:border-slate-300 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Kamus Keahlian
                      </span>
                      <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                        <Layers className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-2xl font-bold font-heading text-slate-900">
                        {taxonomies.length || analyticsStats.total_taxonomy_terms}
                      </span>
                      <span className="text-xs text-slate-500 font-medium">Skill Dikenali</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Otomatis mengenali berbagai singkatan di CV
                    </p>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-subtle hover:border-slate-300 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Kecepatan Analisis
                      </span>
                      <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
                        <TrendingUp className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-2xl font-bold font-heading text-slate-900">Instan</span>
                      <span className="text-xs text-emerald-600 font-medium">&le; 1 Detik</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Mencocokkan skill wajib & pengalaman kerja
                    </p>
                  </div>
                </div>

                {/* Hero Callout Banner */}
                <div className="bg-slate-900 rounded-xl p-6 text-white border border-slate-800 shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 text-[11px] font-medium border border-sky-500/30">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Halo, {currentUser.full_name} 👋 • Privasi CV Dijamin Aman</span>
                    </div>
                    <h2 className="text-lg md:text-xl font-bold font-heading text-white">
                      Cek Kecocokan CV Anda & Temukan Keahlian yang Perlu Dipelajari
                    </h2>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Cukup unggah CV PDF Anda atau pilih keahlian yang Anda miliki. Sistem akan merekomendasikan 3 posisi karier paling cocok beserta kursus gratis untuk melengkapi skill Anda.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('analysis')}
                    className="px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition-all flex items-center gap-2 whitespace-nowrap shadow-sm cursor-pointer"
                  >
                    <span>Mulai Cek Kecocokan CV</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Aggregated Roles Overview */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-subtle">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 font-heading">
                        Daftar Pilihan Karier Populer
                      </h3>
                      <p className="text-xs text-slate-500">
                        Klik menu Eksplorasi Jalur Karier untuk melihat seluruh {roles.length || 16} posisi lengkap
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab('career-path')}
                      className="text-xs font-semibold text-sky-600 hover:text-sky-700 cursor-pointer"
                    >
                      Lihat Semua &rarr;
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                    {roles.slice(0, 8).map((role) => (
                      <div
                        key={role.id}
                        className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-slate-300 transition-all"
                      >
                        <span className="text-[10px] font-semibold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-100 uppercase">
                          {role.career_level}
                        </span>
                        <h4 className="text-xs font-bold text-slate-900 font-heading mt-2">
                          {role.title}
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-0.5">{role.division}</p>
                        <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-200/80">
                          <span>Syarat Keahlian:</span>
                          <span className="font-semibold text-slate-700">
                            {role.required_skills.length} Skill
                          </span>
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
        {/* TAB 2: CEK KECOCOKAN CV & SKILL (GUIDED 3-STEP FLOW)      */}
        {/* ========================================================= */}
        {activeTab === 'analysis' && (
          <div className="space-y-6">
            {/* Visual 3-Step Guided Tracker (Zero-Learning-Curve UX) */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-subtle grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="flex items-center gap-3 p-2.5 rounded-lg bg-sky-50/80 border border-sky-200">
                <span className="w-6 h-6 rounded-full bg-sky-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                  1
                </span>
                <div>
                  <div className="text-xs font-bold text-slate-900">1. Pilih CV / Sampel</div>
                  <div className="text-[10px] text-slate-500">Unggah PDF atau klik profil sampel</div>
                </div>
              </div>

              <div className="flex items-center gap-3 p-2.5 rounded-lg bg-sky-50/80 border border-sky-200">
                <span className="w-6 h-6 rounded-full bg-sky-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                  2
                </span>
                <div>
                  <div className="text-xs font-bold text-slate-900">2. Cek & Edit Skill Anda</div>
                  <div className="text-[10px] text-slate-500">
                    Tambah atau hapus skill sesuai kemampuan
                  </div>
                </div>
              </div>

              <div
                className={`flex items-center gap-3 p-2.5 rounded-lg border ${
                  analysisResult
                    ? 'bg-emerald-50/80 border-emerald-200'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center flex-shrink-0 ${
                    analysisResult ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'
                  }`}
                >
                  3
                </span>
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    3. Lihat Rekomendasi Karier
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Top-3 karier cocok & kursus gratis
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Demo Presets Bar */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-500 flex-shrink-0" />
                <div>
                  <span className="text-xs font-bold text-slate-900 font-heading">
                    Coba Cepat Tanpa Upload File (1-Klik Sampel Profil):
                  </span>
                  <p className="text-[11px] text-slate-500">
                    Klik salah satu nama di samping untuk langsung melihat contoh hasil analisis karier
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {demoPresets.map((preset, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleLoadPreset(preset)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 cursor-pointer ${
                      candidateName === preset.name
                        ? 'bg-sky-50 border-sky-300 text-sky-800 font-semibold'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5 text-sky-600" />
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 1: Upload PDF Resume */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 font-heading">
                    Langkah 1: Unggah Berkas CV PDF Anda
                  </h3>
                  <p className="text-xs text-slate-500">
                    Sistem membaca daftar keahlian dari CV Anda dan otomatis menyensor Email serta Nomor HP demi privasi.
                  </p>
                </div>
                <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 inline-flex items-center gap-1 w-fit">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Privasi Aman: Kontak Pribadi Disensor Otomatis</span>
                </span>
              </div>

              <div className="border-2 border-dashed border-sky-300 hover:border-sky-400 rounded-xl p-7 text-center transition-colors bg-sky-50/30">
                <input
                  type="file"
                  id="resume-upload"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label htmlFor="resume-upload" className="cursor-pointer block">
                  <div className="mx-auto w-12 h-12 rounded-full bg-sky-100 flex items-center justify-center text-sky-600 mb-3">
                    <FileUp className="w-6 h-6" />
                  </div>
                  {selectedFile ? (
                    <div>
                      <p className="text-xs font-bold text-slate-900">{selectedFile.name}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {(selectedFile.size / 1024).toFixed(1)} KB &bull; Klik di sini jika ingin mengganti file PDF
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-xs font-semibold text-slate-700">
                        Klik di sini untuk memilih berkas CV PDF dari perangkat Anda
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Format: Dokumen PDF (.pdf) &bull; Ukuran maksimal 5 MB
                      </p>
                    </div>
                  )}
                </label>

                {analysisError && (
                  <div className="mt-3 text-xs text-rose-600 font-medium flex items-center justify-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    <span>{analysisError}</span>
                  </div>
                )}

                <div className="mt-4 flex items-center justify-center">
                  <button
                    onClick={handleUploadAndAnalyzePdf}
                    disabled={isAnalyzing || !selectedFile}
                    className="px-5 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-semibold shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isAnalyzing ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>Membaca Keahlian dari CV PDF...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Analisis Berkas CV PDF Sekarang</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Step 2: Interactive Skill Editor */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-sky-600" />
                    <h3 className="text-sm font-bold text-slate-900 font-heading">
                      Langkah 2: Keahlian Anda Saat Ini (Bisa Ditambah atau Dihapus)
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tambahkan keahlian lain yang Anda kuasai atau hapus yang kurang sesuai, lalu klik{' '}
                    <strong>"Lihat Rekomendasi Karier Saya"</strong>.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md">
                    {editableSkills.length} Skill Dipilih
                  </span>
                  <button
                    onClick={() => handleRecalculateSkills()}
                    disabled={isRecalculating}
                    className="text-xs px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    {isRecalculating ? (
                      <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5" />
                    )}
                    <span>Lihat Rekomendasi Karier Saya</span>
                  </button>
                </div>
              </div>

              {inspectorNotice && (
                <div className="mb-3 px-3 py-2 rounded-lg bg-sky-50 border border-sky-100 text-[11px] text-sky-800 flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-sky-600 flex-shrink-0" />
                  <span>{inspectorNotice}</span>
                </div>
              )}

              {/* Skill Chips */}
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
                  placeholder="+ Ketik keahlian tambahan (contoh: Redis, Flutter, Tableau, Kubernetes)..."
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

            {/* Step 3: Results Section */}
            {analysisResult && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 font-heading">
                      Langkah 3: 3 Posisi Karier Paling Cocok untuk Anda
                    </h3>
                    <p className="text-xs text-slate-500">
                      Kandidat: <strong className="text-slate-900">{candidateName}</strong> &bull;
                      Selesai dihitung dalam {analysisResult.inference_time_seconds} detik
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsIDPModalOpen(true)}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Cetak / Unduh Rencana Belajar (IDP)</span>
                    </button>
                  </div>
                </div>

                {/* PII Redaction Stats Banner (Paritas dengan Mobile Flutter) */}
                {analysisResult.pii_redacted_stats &&
                  ((analysisResult.pii_redacted_stats.emails_redacted || 0) +
                    (analysisResult.pii_redacted_stats.phones_redacted || 0) +
                    (analysisResult.pii_redacted_stats.nik_redacted || 0) >
                    0) && (
                    <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span>
                        <strong>Privasi CV Terlindungi:</strong>{' '}
                        {analysisResult.pii_redacted_stats.emails_redacted || 0} Email,{' '}
                        {analysisResult.pii_redacted_stats.phones_redacted || 0} Nomor HP, dan{' '}
                        {analysisResult.pii_redacted_stats.nik_redacted || 0} NIK telah disensor
                        secara otomatis sebelum analisis dilakukan.
                      </span>
                    </div>
                  )}

                {/* Top Role Cards */}
                <div className="space-y-4">
                  {analysisResult.top_recommendations.map((rec, idx) => (
                    <div
                      key={rec.role_id}
                      className={`bg-white rounded-xl border p-5 shadow-subtle transition-all ${
                        idx === 0
                          ? 'border-sky-300 ring-1 ring-sky-100'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                idx === 0
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-900 text-white'
                              }`}
                            >
                              #{idx + 1} {idx === 0 ? 'Paling Cocok' : 'Alternatif'}
                            </span>
                            <h4 className="text-base font-bold text-slate-900 font-heading">
                              {rec.role_title}
                            </h4>
                            <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium border border-slate-200">
                              {rec.career_level}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-1">{rec.division}</p>
                        </div>

                        <div className="flex items-center gap-6">
                          <div className="text-right">
                            <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
                              Tingkat Kecocokan
                            </div>
                            <div className="text-2xl font-bold font-heading text-emerald-600">
                              {rec.overall_match_percentage}% Cocok
                            </div>
                          </div>
                          <div className="hidden sm:block text-right border-l border-slate-200 pl-4 text-[11px] text-slate-500">
                            <div>
                              Skill Wajib:{' '}
                              <span className="font-semibold text-slate-800">
                                {rec.lexical_match_percentage}%
                              </span>
                            </div>
                            <div>
                              Pengalaman:{' '}
                              <span className="font-semibold text-slate-800">
                                {rec.semantic_match_percentage}%
                              </span>
                            </div>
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
                            <span>
                              Keahlian yang Sudah Anda Miliki ({rec.matched_skills.length})
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {rec.matched_skills.length > 0 ? (
                              rec.matched_skills.map((s) => (
                                <span
                                  key={s}
                                  className="px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[11px] font-medium border border-emerald-200"
                                >
                                  ✓ {s}
                                </span>
                              ))
                            ) : (
                              <span className="text-[11px] text-slate-400 italic">
                                Belum ada keahlian wajib yang cocok
                              </span>
                            )}
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-700 mb-2">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>
                              Keahlian yang Perlu Dipelajari ({rec.missing_skills.length})
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {rec.missing_skills.length > 0 ? (
                              rec.missing_skills.map((s) => (
                                <button
                                  key={s}
                                  type="button"
                                  onClick={() => {
                                    setCourseFilter(s);
                                    setActiveTab('courses');
                                  }}
                                  title={`Klik untuk mencari kursus ${s}`}
                                  className="px-2.5 py-0.5 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-800 text-[11px] font-medium border border-rose-200 transition-colors cursor-pointer"
                                >
                                  + Pelajari {s} &rarr;
                                </button>
                              ))
                            ) : (
                              <span className="text-[11px] text-emerald-600 font-semibold">
                                Semua keahlian wajib untuk jabatan ini sudah Anda kuasai!
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Radar Chart & Career Match Style Tuning */}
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
                      onAlphaChange={handleAlphaChange}
                      lexicalScore={
                        analysisResult.top_recommendations[0].lexical_match_percentage
                      }
                      semanticScore={
                        analysisResult.top_recommendations[0].semantic_match_percentage
                      }
                      overallScore={
                        analysisResult.top_recommendations[0].overall_match_percentage
                      }
                      roleTitle={analysisResult.top_recommendations[0].role_title}
                    />
                  </div>
                )}

                {/* Recommended Courses Box */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 font-heading">
                      Rekomendasi Kursus Gratis untuk Menutup Kekurangan Skill Anda
                    </h3>
                    <p className="text-xs text-slate-500">
                      Pelajari modul di bawah ini untuk melengkapi keahlian yang belum Anda kuasai
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {analysisResult.recommended_courses.map((crs) => (
                      <div
                        key={crs.id}
                        className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1.5">
                            <span className="font-semibold text-sky-800 bg-sky-50 px-2 py-0.5 rounded border border-sky-100">
                              Mempelajari: {crs.target_skill}
                            </span>
                            <span>{crs.platform}</span>
                          </div>
                          <h4 className="text-xs font-bold text-slate-900 font-heading line-clamp-2 mt-1">
                            {crs.title}
                          </h4>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between">
                          <span className="text-[11px] text-slate-500">
                            {crs.duration_hours} Jam Belajar
                          </span>
                          <a
                            href={crs.course_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-600 transition-colors"
                          >
                            <span>Mulai Belajar</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    ))}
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
        )}

        {/* ========================================================= */}
        {/* TAB 3: EKSPLORASI JALUR KARIER                            */}
        {/* ========================================================= */}
        {activeTab === 'career-path' && (
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 font-heading">
                  Eksplorasi Standar Posisi Karier ({roles.length} Jabatan)
                </h3>
                <p className="text-xs text-slate-500">
                  Pelajari keahlian wajib yang dibutuhkan untuk setiap posisi karier di industri teknologi
                </p>
              </div>
              {(currentRole === 'admin' || currentRole === 'hrd') && (
                <button
                  onClick={() => setActiveTab('roles')}
                  className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer"
                >
                  + Kelola / Tambah Jabatan
                </button>
              )}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={roleSearch}
                onChange={(e) => setRoleSearch(e.target.value)}
                placeholder="Cari nama karier atau divisi (contoh: Backend, Data, UI/UX, Cloud)..."
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs outline-none focus:border-sky-500 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {filteredRoles.map((role) => (
                <div
                  key={role.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-100 uppercase">
                      {role.division}
                    </span>
                    <span className="text-xs font-medium text-slate-500">{role.career_level}</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 font-heading mt-2">
                    {role.title}
                  </h4>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    {role.description}
                  </p>
                  <div className="mt-3 pt-3 border-t border-slate-200">
                    <div className="text-[11px] font-semibold text-slate-700 mb-1.5">
                      Keahlian Wajib ({role.required_skills.length} Skill):
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {role.required_skills.map((s) => (
                        <span
                          key={s}
                          className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-medium border border-slate-200"
                        >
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
        {/* TAB 4: KATALOG KURSUS PELATIHAN                           */}
        {/* ========================================================= */}
        {activeTab === 'courses' && (
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 font-heading">
                  Katalog Kursus & Pelatihan Gratis ({courses.length} Modul)
                </h3>
                <p className="text-xs text-slate-500">
                  Pilih materi kursus dari platform terpercaya (Dicoding, freeCodeCamp, Coursera, Kaggle)
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-full sm:w-64">
                  <input
                    type="text"
                    value={courseFilter}
                    onChange={(e) => setCourseFilter(e.target.value)}
                    placeholder="Cari kursus atau nama skill..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>
                {(currentRole === 'admin' || currentRole === 'hrd') && (
                  <button
                    onClick={openCreateCourseModal}
                    className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold flex items-center gap-1 whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Kursus</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {filteredCourses.map((crs) => (
                <div
                  key={crs.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1.5">
                      <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                        Skill: {crs.target_skill}
                      </span>
                      <span>{crs.platform}</span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 font-heading mt-1">
                      {crs.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Tingkat: {crs.level} &bull; Rating: {crs.rating}/5.0
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500">
                      {crs.duration_hours} Jam Belajar
                    </span>
                    <div className="flex items-center gap-2">
                      {(currentRole === 'admin' || currentRole === 'hrd') && (
                        <>
                          <button
                            onClick={() => openEditCourseModal(crs)}
                            title="Edit Kursus"
                            className="p-1 text-sky-600 hover:text-sky-800 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteCourse(crs.id, crs.title)}
                            title="Hapus Kursus"
                            className="p-1 text-rose-500 hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                      <a
                        href={crs.course_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-600 transition-colors"
                      >
                        <span>Buka Materi</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Modal Tambah / Edit Kursus Pelatihan */}
            {isCourseModalOpen && (
              <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="text-base font-bold text-slate-900 font-heading">
                      {editingCourse ? 'Edit Kursus Pelatihan' : 'Tambah Kursus Pelatihan Baru'}
                    </h3>
                    <button
                      onClick={() => {
                        setIsCourseModalOpen(false);
                        setEditingCourse(null);
                      }}
                      className="text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleSaveCourse} className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Judul Kursus
                      </label>
                      <input
                        type="text"
                        required
                        value={newCourseTitle}
                        onChange={(e) => setNewCourseTitle(e.target.value)}
                        placeholder="Contoh: Belajar Fundamental Aplikasi Flutter"
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Target Keahlian
                        </label>
                        <input
                          type="text"
                          required
                          value={newCourseSkill}
                          onChange={(e) => setNewCourseSkill(e.target.value)}
                          placeholder="Contoh: Flutter"
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Penyedia / Platform
                        </label>
                        <input
                          type="text"
                          required
                          value={newCoursePlatform}
                          onChange={(e) => setNewCoursePlatform(e.target.value)}
                          placeholder="Dicoding / Coursera"
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Tingkatan Level
                        </label>
                        <select
                          value={newCourseLevel}
                          onChange={(e) => setNewCourseLevel(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                        >
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Durasi (Jam)
                        </label>
                        <input
                          type="number"
                          min={1}
                          required
                          value={newCourseHours}
                          onChange={(e) => setNewCourseHours(Number(e.target.value))}
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Tautan URL Kursus
                      </label>
                      <input
                        type="url"
                        required
                        value={newCourseUrl}
                        onChange={(e) => setNewCourseUrl(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsCourseModalOpen(false);
                          setEditingCourse(null);
                        }}
                        className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        {editingCourse ? 'Perbarui Kursus' : 'Simpan Kursus'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 5: RIWAYAT ANALISIS SAYA                              */}
        {/* ========================================================= */}
        {activeTab === 'history' && (
          <HistoryView
            historyItems={historyItems}
            onReloadSkills={handleReloadFromHistory}
            onDeleteRecord={handleDeleteHistory}
            onGoToAnalyze={() => setActiveTab('analysis')}
          />
        )}

        {/* ========================================================= */}
        {/* TAB 6: KELOLA POSISI JABATAN (FULL CRUD ADMIN)            */}
        {/* ========================================================= */}
        {activeTab === 'roles' && <RolesCrudView roles={roles} onRefresh={loadInitialData} />}

        {/* ========================================================= */}
        {/* TAB 7: KELOLA KAMUS KATA KUNCI SKILL (FULL CRUD ADMIN)    */}
        {/* ========================================================= */}
        {activeTab === 'taxonomy' && (
          <TaxonomyCrudView taxonomies={taxonomies} onRefresh={loadInitialData} />
        )}
      </div>
    </AppLayout>
  );
};
