import React, { useState, useEffect, useCallback } from 'react';
import { AppLayout } from './components/layout/AppLayout';
import {
  FileUp,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  GraduationCap,
  Layers,
  ExternalLink,
  ArrowRight,
  ArrowUpRight,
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
import { apiService, extractApiError, UNAUTHORIZED_EVENT } from './services/api';
import { useToast } from './components/common/ToastProvider';
import { CompetencyRadar } from './components/analysis/CompetencyRadar';
import { ExplainableScoreCard } from './components/analysis/ExplainableScoreCard';
import { IDPPrintReport } from './components/analysis/IDPPrintReport';
import { HRDAnalyticsView } from './components/dashboard/HRDAnalyticsView';
import { AdminSystemView } from './components/dashboard/AdminSystemView';
import { AuthView } from './components/auth/AuthView';
import { RolesCrudView } from './components/admin/RolesCrudView';
import { TaxonomyCrudView } from './components/admin/TaxonomyCrudView';
import { UsersCrudView } from './components/admin/UsersCrudView';
import { ProfileModal } from './components/profile/ProfileModal';
import { HistoryView } from './components/analysis/HistoryView';
import { SparkAsterisk } from './components/common/SparkDecor';

export const App: React.FC = () => {
  const { showToast, confirmAction } = useToast();

  // Authentication & Session State (wajib memiliki talenta_user DAN talenta_token valid)
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const savedUser = localStorage.getItem('talenta_user');
      const savedToken = localStorage.getItem('talenta_token');
      if (!savedUser || !savedToken || !savedToken.trim()) {
        localStorage.removeItem('talenta_user');
        localStorage.removeItem('talenta_token');
        return null;
      }
      return JSON.parse(savedUser);
    } catch {
      return null;
    }
  });

  // Navigation, Global Search & Role State (Single Source of Truth dari sesi login)
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [globalSearch, setGlobalSearch] = useState<string>('');
  const currentRole: UserRole = currentUser?.role || 'employee';

  const allowedTabsByRole: Record<UserRole, string[]> = {
    employee: ['dashboard', 'analysis', 'career-path', 'courses', 'history'],
    hrd: ['dashboard', 'career-path', 'courses', 'history', 'roles'],
    admin: ['dashboard', 'career-path', 'courses', 'history', 'roles', 'taxonomy', 'users'],
  };

  const handleSafeTabChange = useCallback(
    (nextTab: string) => {
      if (allowedTabsByRole[currentRole].includes(nextTab)) {
        setActiveTab(nextTab);
      } else {
        setActiveTab('dashboard');
      }
    },
    [currentRole]
  );

  useEffect(() => {
    if (!allowedTabsByRole[currentRole].includes(activeTab)) {
      setActiveTab('dashboard');
    }
  }, [currentRole, activeTab]);
  const [roles, setRoles] = useState<JobRole[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [taxonomies, setTaxonomies] = useState<SkillTaxonomy[]>([]);
  const [historyItems, setHistoryItems] = useState<AnalysisHistoryItem[]>([]);
  const [topMissingSkills, setTopMissingSkills] = useState<Array<{ skill: string; count: number }>>(
    []
  );
  const [recentEvaluations, setRecentEvaluations] = useState<Array<any>>([]);
  const [analyticsStats, setAnalyticsStats] = useState<any>({
    total_job_roles: 0,
    total_courses: 0,
    total_taxonomy_terms: 0,
    total_evaluations_run: 0,
    avg_gap_per_candidate: 0,
    qualified_percentage: 0,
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
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Interactive Skill Editor (kosong untuk akun baru; terisi otomatis saat upload CV / pilih sampel)
  const [editableSkills, setEditableSkills] = useState<string[]>(() =>
    currentUser?.id === 'usr_karyawan_01'
      ? ['Python', 'FastAPI', 'PostgreSQL', 'Docker', 'Git', 'REST API']
      : []
  );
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
  const [courseError, setCourseError] = useState<string | null>(null);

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

  const loadInitialData = useCallback(async () => {
    if (!currentUser) return;

    let firstNonAuthErr: unknown = null;
    const captureErr = (err: any) => {
      if (err?.response?.status !== 401 && firstNonAuthErr === null) {
        firstNonAuthErr = err;
      }
    };

    const isPrivileged = currentRole === 'hrd' || currentRole === 'admin';
    const historyUserId = currentRole === 'employee' ? currentUser.id : undefined;

    const [rolesData, coursesData, taxData, summaryData, historyData] = await Promise.all([
      apiService.getRoles().catch((err) => {
        captureErr(err);
        return [] as JobRole[];
      }),
      apiService.getCourses().catch((err) => {
        captureErr(err);
        return [] as Course[];
      }),
      apiService.getTaxonomies().catch((err) => {
        captureErr(err);
        return [] as SkillTaxonomy[];
      }),
      isPrivileged
        ? apiService.getAnalyticsSummary().catch((err) => {
            captureErr(err);
            return null;
          })
        : apiService.getPublicCounts().catch((err) => {
            captureErr(err);
            return null;
          }),
      apiService.getAnalysisHistory(historyUserId).catch((err) => {
        captureErr(err);
        return [] as AnalysisHistoryItem[];
      }),
    ]);

    if (rolesData.length) setRoles(rolesData);
    if (coursesData.length) setCourses(coursesData);
    if (taxData.length) setTaxonomies(taxData);
    setHistoryItems(historyData);
    if (summaryData) {
      if (summaryData.stats) {
        setAnalyticsStats((prev: any) => ({ ...prev, ...summaryData.stats }));
      }
      if (isPrivileged) {
        setTopMissingSkills(summaryData.top_missing_skills || []);
        setRecentEvaluations(summaryData.recent_evaluations || []);
      } else {
        setTopMissingSkills([]);
        setRecentEvaluations([]);
      }
    }

    if (firstNonAuthErr) {
      showToast(
        extractApiError(firstNonAuthErr, 'Sebagian data gagal dimuat dari server backend.'),
        'warning'
      );
    }
  }, [currentRole, currentUser, showToast]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Dengarkan event 401 (interceptor) & sinkronisasi logout/profil antar-tab browser
  useEffect(() => {
    const clearSessionState = () => {
      setCurrentUser(null);
      setActiveTab('dashboard');
      setIsProfileModalOpen(false);
      setAnalysisResult(null);
      setSelectedFile(null);
      setInspectorNotice(null);
      setAnalysisError(null);
      setHistoryItems([]);
      setEditableSkills([]);
    };

    const handleUnauthorized = (ev: Event) => {
      const detailMsg = (ev as CustomEvent<{ message?: string }>)?.detail?.message;
      clearSessionState();
      showToast(
        detailMsg || 'Sesi Anda telah berakhir. Silakan masuk kembali.',
        'warning'
      );
    };

    const handleStorageSync = (ev: StorageEvent) => {
      if (ev.key === 'talenta_token' && !ev.newValue) {
        clearSessionState();
        showToast('Sesi akun telah keluar dari tab lain.', 'info');
      } else if (ev.key === 'talenta_user' && ev.newValue) {
        try {
          const parsed = JSON.parse(ev.newValue) as UserProfile;
          setCurrentUser(parsed);
        } catch {
          // Abaikan JSON tidak valid
        }
      }
    };

    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    window.addEventListener('storage', handleStorageSync);
    return () => {
      window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
      window.removeEventListener('storage', handleStorageSync);
    };
  }, [showToast]);

  // Verifikasi validitas sesi tersimpan terhadap /api/auth/me saat aplikasi dibuka
  useEffect(() => {
    let token: string | null = null;
    try {
      token = localStorage.getItem('talenta_token');
    } catch {
      token = null;
    }
    if (!token) return;

    apiService
      .getMe()
      .then((freshUser) => {
        setCurrentUser(freshUser);
        setCandidateName((prev) => prev || freshUser.full_name);
        try {
          localStorage.setItem('talenta_user', JSON.stringify(freshUser));
        } catch {
          // Abaikan jika localStorage tidak tersedia
        }
      })
      .catch(() => {
        // Jika 401, interceptor sudah otomatis membersihkan sesi & memicu toast
      });
  }, []);

  const handleAuthSuccess = (user: UserProfile, token: string) => {
    localStorage.setItem('talenta_user', JSON.stringify(user));
    localStorage.setItem('talenta_token', token);
    setCurrentUser(user);
    setActiveTab('dashboard');
    setCandidateName(user.full_name);
    setAnalysisResult(null);
    setSelectedFile(null);
    setInspectorNotice(null);
    setAnalysisError(null);
    setHistoryItems([]);
    setEditableSkills(
      user.id === 'usr_karyawan_01'
        ? ['Python', 'FastAPI', 'PostgreSQL', 'Docker', 'Git', 'REST API']
        : []
    );
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab('dashboard');
    setIsProfileModalOpen(false);
    setAnalysisResult(null);
    setSelectedFile(null);
    setInspectorNotice(null);
    setAnalysisError(null);
    setHistoryItems([]);
    setEditableSkills([]);
    localStorage.removeItem('talenta_user');
    localStorage.removeItem('talenta_token');
  };

  const handleProfileUpdated = (updated: UserProfile) => {
    setCurrentUser(updated);
    setCandidateName(updated.full_name);
    localStorage.setItem('talenta_user', JSON.stringify(updated));
  };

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
      setInspectorNotice(null);
      setAnalysisError(
        extractApiError(err, 'Gagal menghitung rekomendasi karier. Pastikan server FastAPI aktif.')
      );
    } finally {
      setIsRecalculating(false);
    }
  };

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
    } catch (err) {
      setAnalysisError(
        extractApiError(
          err,
          'Gagal memproses PDF pada server. Pastikan server backend FastAPI aktif di port 8000.'
        )
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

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
      setInspectorNotice(null);
      setAnalysisError(
        extractApiError(err, 'Gagal memperbarui rekomendasi karier. Pastikan server FastAPI aktif.')
      );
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
      setEditableSkills([...editableSkills, trimmed]);
      setNewSkillInput('');
      setInspectorNotice(
        `Keahlian '${trimmed}' ditambahkan. Klik 'Lihat Rekomendasi Karier Saya' untuk skor terbaru.`
      );
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setEditableSkills(editableSkills.filter((s) => s !== skill));
    setInspectorNotice(
      `Keahlian '${skill}' dihapus. Klik 'Lihat Rekomendasi Karier Saya' untuk skor terbaru.`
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
    const confirmed = await confirmAction({
      title: 'Hapus Riwayat Analisis?',
      message: 'Riwayat analisis ini akan dihapus permanen dari database.',
      confirmLabel: 'Ya, Hapus',
      danger: true,
    });
    if (!confirmed) return;

    try {
      await apiService.deleteAnalysisHistory(recordId);
      showToast('Riwayat analisis berhasil dihapus.', 'success');
      loadInitialData();
    } catch (err) {
      showToast(extractApiError(err, 'Gagal menghapus riwayat analisis.'), 'error');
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
    setCourseError(null);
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
    setCourseError(null);
    setIsCourseModalOpen(true);
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseTitle.trim() || !newCourseSkill.trim()) {
      setCourseError('Judul kursus dan target keahlian wajib diisi.');
      return;
    }
    setCourseError(null);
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
      setCourseError(null);
      showToast(
        editingCourse ? 'Kursus pelatihan berhasil diperbarui.' : 'Kursus pelatihan baru berhasil ditambahkan.',
        'success'
      );
      loadInitialData();
    } catch (err) {
      setCourseError(extractApiError(err, 'Gagal menyimpan data kursus. Periksa kembali isian form.'));
    }
  };

  const handleDeleteCourse = async (courseId: string, title: string) => {
    const confirmed = await confirmAction({
      title: 'Hapus Kursus Pelatihan?',
      message: `Apakah Anda yakin ingin menghapus modul "${title}" dari katalog pelatihan?`,
      confirmLabel: 'Ya, Hapus',
      danger: true,
    });
    if (!confirmed) return;

    setCourseError(null);
    try {
      await apiService.deleteCourse(courseId);
      showToast(`Kursus "${title}" berhasil dihapus.`, 'success');
      loadInitialData();
    } catch (err) {
      const msg = extractApiError(err, 'Gagal menghapus kursus.');
      setCourseError(msg);
      showToast(msg, 'error');
    }
  };

  if (!currentUser) {
    return <AuthView onAuthSuccess={handleAuthSuccess} />;
  }

  const effectiveCourseQuery = (courseFilter || globalSearch).toLowerCase();
  const filteredCourses = courses.filter(
    (c) =>
      !effectiveCourseQuery ||
      c.title.toLowerCase().includes(effectiveCourseQuery) ||
      c.target_skill.toLowerCase().includes(effectiveCourseQuery) ||
      c.platform.toLowerCase().includes(effectiveCourseQuery)
  );

  const effectiveRoleQuery = (roleSearch || globalSearch).toLowerCase();
  const filteredRoles = roles.filter(
    (r) =>
      !effectiveRoleQuery ||
      r.title.toLowerCase().includes(effectiveRoleQuery) ||
      r.division.toLowerCase().includes(effectiveRoleQuery)
  );

  const totalRolesCount = roles.length || analyticsStats.total_job_roles || 16;
  const totalCoursesCount = courses.length || analyticsStats.total_courses || 36;
  const totalTaxCount = taxonomies.length || analyticsStats.total_taxonomy_terms || 51;

  return (
    <AppLayout
      activeTab={activeTab}
      setActiveTab={handleSafeTabChange}
      currentRole={currentRole}
      currentUser={currentUser}
      onLogout={handleLogout}
      onOpenProfileModal={() => setIsProfileModalOpen(true)}
      rolesCount={totalRolesCount}
      coursesCount={totalCoursesCount}
      taxonomiesCount={totalTaxCount}
      globalSearch={globalSearch}
      onGlobalSearchChange={setGlobalSearch}
    >
      <div className="space-y-6">
        {/* ========================================================= */}
        {/* TAB 1: DASHBOARD (ROLE-BASED SPARK ADMIN LAYOUT)          */}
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
                {/* FULL-WIDTH SPARK WELCOME HERO BANNER (Onboarding Pengguna Baru) */}
                <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#051C12] via-[#072F1F] to-[#0C3B28] text-white p-7 sm:p-9 shadow-spark-lg border border-white/10 group">
                  {/* Subtle Oversized Lime Asterisk Watermark */}
                  <SparkAsterisk className="w-[220px] h-[220px] absolute -bottom-16 -right-12 rotate-12 opacity-15 transition-transform duration-700 group-hover:rotate-45 pointer-events-none" />

                  <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
                    {/* Left: Purpose & Main CTAs */}
                    <div className="lg:col-span-7 space-y-4">
                      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/10 text-xs font-bold text-[#B4F105]">
                        <span className="w-2 h-2 rounded-full bg-[#B4F105] spark-pulse-dot" />
                        <span>TALENTA v2.0 &bull; Sistem Cerdas Karier &amp; Pelatihan</span>
                      </div>

                      <h2 className="text-2xl sm:text-[1.85rem] font-extrabold text-white leading-[1.2] tracking-tight">
                        Temukan Karier Paling Cocok &amp; Tutup Celah Keahlian Anda Secara Cerdas
                      </h2>

                      <p className="text-sm text-[#C7D6CE] leading-relaxed max-w-2xl">
                        Halo, <strong className="text-white">{currentUser.full_name}</strong>.
                        Platform ini menganalisis CV PDF Anda menggunakan mesin{' '}
                        <strong className="text-white">Hybrid NLP</strong> untuk merekomendasikan 3
                        posisi karier paling sesuai, memetakan keahlian yang masih kurang, dan
                        memberikan kursus gratis yang tepat sasaran.
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => setActiveTab('analysis')}
                          className="spark-btn-lime !py-3 !px-5 !text-sm shadow-spark-lime"
                        >
                          <FileUp className="w-4 h-4" />
                          <span>Mulai Cek Kecocokan CV</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('analysis');
                            handleLoadPreset(demoPresets[0]);
                          }}
                          className="inline-flex items-center gap-2 px-5 py-3 rounded-[14px] bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-bold transition-all cursor-pointer"
                        >
                          <Zap className="w-4 h-4 text-[#B4F105]" />
                          <span>Coba Simulasi 1-Klik</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-[#879A91] font-semibold">
                        <span className="inline-flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-[#B4F105]" />
                          Email, HP &amp; NIK disensor otomatis
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
                          Hasil instan &le; 1 detik
                        </span>
                      </div>
                    </div>

                    {/* Right: 3-Step Quick Onboarding Guide */}
                    <div className="lg:col-span-5 bg-[#051C12]/65 backdrop-blur-sm border border-white/10 rounded-[20px] p-5 space-y-3.5">
                      <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-[#B4F105]">
                          Cara Kerja Dalam 3 Langkah
                        </span>
                        <span className="text-[11px] font-semibold text-[#879A91]">
                          Mudah &amp; Transparan
                        </span>
                      </div>

                      <div className="flex items-start gap-3">
                        <span className="w-7 h-7 rounded-[10px] bg-[#B4F105] text-[#051C12] text-xs font-extrabold flex items-center justify-center flex-shrink-0 mt-0.5">
                          01
                        </span>
                        <div>
                          <div className="text-xs font-extrabold text-white">
                            Unggah CV PDF atau Pilih Sampel
                          </div>
                          <p className="text-[11px] text-[#879A91] mt-0.5 leading-relaxed">
                            Sistem membaca seluruh keahlian dari CV Anda dan melindungi privasi data
                            kontak pribadi.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <span className="w-7 h-7 rounded-[10px] bg-[#1A3E30] text-[#B4F105] border border-[#B4F105]/30 text-xs font-extrabold flex items-center justify-center flex-shrink-0 mt-0.5">
                          02
                        </span>
                        <div>
                          <div className="text-xs font-extrabold text-white">
                            Cek &amp; Sesuaikan Keahlian Anda
                          </div>
                          <p className="text-[11px] text-[#879A91] mt-0.5 leading-relaxed">
                            Tambahkan skill baru secara interaktif dan atur prioritas penilaian
                            karier.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <span className="w-7 h-7 rounded-[10px] bg-[#1A3E30] text-[#B4F105] border border-[#B4F105]/30 text-xs font-extrabold flex items-center justify-center flex-shrink-0 mt-0.5">
                          03
                        </span>
                        <div>
                          <div className="text-xs font-extrabold text-white">
                            Lihat Top-3 Karier &amp; Rencana Belajar
                          </div>
                          <p className="text-[11px] text-[#879A91] mt-0.5 leading-relaxed">
                            Dapatkan skor kecocokan, radar kompetensi, kursus gratis &amp; dokumen
                            IDP siap cetak.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* KPI STAT CARDS ROW (3 Balanced White Spark Cards) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Card 1: Standar Posisi Karier */}
                  <div className="spark-card p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[0.875rem] font-semibold text-[#6C7E75]">
                          Standar Posisi Karier
                        </span>
                        <div className="w-9 h-9 rounded-[12px] bg-[#F4F6F5] text-[#072F1F] flex items-center justify-center">
                          <Briefcase className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="text-[2rem] font-extrabold text-[#0B130F] tracking-tight leading-none mb-2.5">
                        {totalRolesCount}{' '}
                        <span className="text-sm font-bold text-[#6C7E75]">Jabatan</span>
                      </div>
                      <div className="inline-flex items-center gap-1 text-xs font-bold text-[#22C55E]">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        <span>Software, Data, AI, Cloud &amp; UI/UX</span>
                      </div>
                    </div>
                    <div className="mt-4 pt-3.5 border-t border-[#E9EFEF]">
                      <div className="h-2 w-full rounded-full bg-[#F4F6F5] overflow-hidden">
                        <div className="h-full w-[82%] rounded-full bg-[#B4F105]" />
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Katalog Kursus Gratis */}
                  <div className="spark-card p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[0.875rem] font-semibold text-[#6C7E75]">
                          Katalog Kursus Gratis
                        </span>
                        <div className="w-9 h-9 rounded-[12px] bg-[#F4F6F5] text-[#072F1F] flex items-center justify-center">
                          <GraduationCap className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="text-[2rem] font-extrabold text-[#0B130F] tracking-tight leading-none mb-2.5">
                        {totalCoursesCount}{' '}
                        <span className="text-sm font-bold text-[#6C7E75]">Modul</span>
                      </div>
                      <div className="inline-flex items-center gap-1 text-xs font-bold text-[#072F1F]">
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#22C55E]" />
                        <span>Dicoding, Coursera, freeCodeCamp &amp; Kaggle</span>
                      </div>
                    </div>
                    <div className="mt-4 pt-3.5 border-t border-[#E9EFEF]">
                      <div className="h-2 w-full rounded-full bg-[#F4F6F5] overflow-hidden">
                        <div className="h-full w-[74%] rounded-full bg-[#072F1F]" />
                      </div>
                    </div>
                  </div>

                  {/* Card 3: Kamus Taksonomi Skill */}
                  <div className="spark-card p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[0.875rem] font-semibold text-[#6C7E75]">
                          Kamus Taksonomi AI
                        </span>
                        <div className="w-9 h-9 rounded-[12px] bg-[#F4F6F5] text-[#072F1F] flex items-center justify-center">
                          <Layers className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="text-[2rem] font-extrabold text-[#0B130F] tracking-tight leading-none mb-2.5">
                        {totalTaxCount}{' '}
                        <span className="text-sm font-bold text-[#6C7E75]">Skill &amp; Sinonim</span>
                      </div>
                      <div className="inline-flex items-center gap-1 text-xs font-bold text-[#6C7E75]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E]" />
                        <span>Mengenali variasi singkatan CV otomatis</span>
                      </div>
                    </div>
                    <div className="mt-4 pt-3.5 border-t border-[#E9EFEF]">
                      <div className="h-2 w-full rounded-full bg-[#F4F6F5] overflow-hidden">
                        <div className="h-full w-[90%] rounded-full bg-[#B4F105]" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* MAIN ASYMMETRIC SPARK GRID: Left 8 Cols + Right 4 Cols */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                  {/* Left: Popular Career Roles in Spark Transaction-List Style */}
                  <div className="xl:col-span-8 spark-card p-7">
                    <div className="flex items-center justify-between mb-5">
                      <div>
                        <h2 className="text-[1.1rem] font-extrabold text-[#0B130F]">
                          Pilihan Jalur Karier Populer
                        </h2>
                        <p className="text-xs text-[#6C7E75] mt-0.5">
                          Klik Eksplorasi Karier untuk melihat seluruh {totalRolesCount} posisi
                          lengkap
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('career-path')}
                        className="spark-btn-light !py-2 !px-3.5 !text-xs"
                      >
                        Lihat Semua &rarr;
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {roles.slice(0, 6).map((role) => (
                        <div
                          key={role.id}
                          onClick={() => setActiveTab('career-path')}
                          className="flex items-center justify-between gap-3 p-4 rounded-[16px] bg-[#F4F6F5] hover:bg-[#051C12]/[0.06] transition-all cursor-pointer"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="w-11 h-11 rounded-full bg-[#051C12] text-[#B4F105] flex items-center justify-center flex-shrink-0">
                              <Briefcase className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-[#0B130F] truncate">
                                {role.title}
                              </div>
                              <div className="text-xs text-[#6C7E75] truncate">
                                {role.division} &bull; {role.career_level}
                              </div>
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <div className="text-xs font-extrabold text-[#072F1F]">
                              {role.required_skills.length} Skill
                            </div>
                            <div className="text-[10px] font-semibold text-[#6C7E75]">Wajib</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Panel: Engine Overview + Spark Olive-Sage Promo Card */}
                  <div className="xl:col-span-4 flex flex-col gap-6">
                    {/* Kamus & Engine Progress Overview */}
                    <div className="spark-card p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-[1rem] font-extrabold text-[#0B130F]">
                          Kesiapan Mesin AI
                        </h3>
                        <Layers className="w-4 h-4 text-[#072F1F]" />
                      </div>

                      <div className="space-y-3.5">
                        <div>
                          <div className="flex justify-between text-xs font-bold mb-1.5">
                            <span className="text-[#0B130F]">Kamus Taksonomi Skill</span>
                            <span className="text-[#6C7E75]">{totalTaxCount} Istilah</span>
                          </div>
                          <div className="h-2.5 rounded-full bg-[#F4F6F5] overflow-hidden">
                            <div className="h-full w-[90%] rounded-full bg-[#B4F105]" />
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between text-xs font-bold mb-1.5">
                            <span className="text-[#0B130F]">Kecepatan Inferensi NLP</span>
                            <span className="text-[#6C7E75]">&le; 0.05 dtk</span>
                          </div>
                          <div className="h-2.5 rounded-full bg-[#F4F6F5] overflow-hidden">
                            <div className="h-full w-[96%] rounded-full bg-[#072F1F]" />
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between text-xs font-bold mb-1.5">
                            <span className="text-[#0B130F]">Riwayat Evaluasi Anda</span>
                            <span className="text-[#6C7E75]">{historyItems.length} Catatan</span>
                          </div>
                          <div className="h-2.5 rounded-full bg-[#F4F6F5] overflow-hidden">
                            <div className="h-full w-[68%] rounded-full bg-[#F97316]" />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Spark Olive-Sage Promo CTA Card (#E2E8DF) */}
                    <div className="spark-promo-card p-7 flex flex-col justify-between min-h-[240px] flex-1">
                      <SparkAsterisk className="w-[140px] h-[140px] absolute -bottom-5 -right-5 opacity-95 pointer-events-none" />

                      <div className="relative z-10 max-w-[85%]">
                        <h3 className="text-[1.35rem] font-extrabold text-[#051C12] leading-snug mb-2">
                          Tingkatkan kesiapan karier Anda ke level berikutnya.
                        </h3>
                        <p className="text-xs font-medium text-[#072F1F]/80 leading-relaxed">
                          Coba langsung simulasi kecocokan CV 1-klik dan dapatkan rencana pelatihan
                          IDP siap cetak.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('analysis');
                          handleLoadPreset(demoPresets[0]);
                        }}
                        className="relative z-10 mt-6 w-full bg-[#051C12] hover:bg-black text-white font-bold text-xs py-3.5 px-5 rounded-full transition-all cursor-pointer"
                      >
                        Coba Simulasi 1-Klik Sekarang
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* ========================================================= */}
        {/* TAB 2: CEK KECOCOKAN CV & SKILL (3-STEP SPARK WIZARD)     */}
        {/* ========================================================= */}
        {activeTab === 'analysis' && (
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
                  <div className="text-xs font-extrabold text-[#0B130F]">Rekomendasi &amp; IDP</div>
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
                    Pilih salah satu profil untuk langsung menjalankan mesin Hybrid NLP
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
                      onClick={() => handleLoadPreset(preset)}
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

            {/* Step 1 & Step 2 Side-by-Side on XL */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              {/* Step 1: Upload PDF */}
              <div className="xl:col-span-5 spark-card p-6 sm:p-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <h3 className="text-[1.05rem] font-extrabold text-[#0B130F]">
                      1. Unggah CV PDF
                    </h3>
                    <span className="spark-badge spark-badge-success">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      PII Redacted
                    </span>
                  </div>

                  <div className="border-2 border-dashed border-[#072F1F]/25 hover:border-[#072F1F] rounded-[20px] p-7 text-center transition-colors bg-[#F4F6F5]/70">
                    <input
                      type="file"
                      id="resume-upload"
                      accept=".pdf"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <label htmlFor="resume-upload" className="cursor-pointer block">
                      <div className="mx-auto w-14 h-14 rounded-[18px] bg-[#051C12] text-[#B4F105] flex items-center justify-center mb-3.5">
                        <FileUp className="w-6 h-6" />
                      </div>
                      {selectedFile ? (
                        <div>
                          <p className="text-sm font-extrabold text-[#0B130F]">
                            {selectedFile.name}
                          </p>
                          <p className="text-xs text-[#6C7E75] mt-1">
                            {(selectedFile.size / 1024).toFixed(1)} KB &bull; Klik untuk ganti file
                          </p>
                        </div>
                      ) : (
                        <div>
                          <p className="text-sm font-bold text-[#0B130F]">
                            Klik untuk memilih berkas CV PDF
                          </p>
                          <p className="text-xs text-[#6C7E75] mt-1">
                            Format .pdf &bull; Maksimal 5 MB &bull; Kontak otomatis disensor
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
                  onClick={handleUploadAndAnalyzePdf}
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

              {/* Step 2: Interactive Skill Editor */}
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
                      onClick={() => handleRecalculateSkills()}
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

                  {/* Skill Chips */}
                  <div className="flex flex-wrap gap-2 py-2">
                    {editableSkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#E2E8DF] text-[#051C12] text-xs font-bold"
                      >
                        <span>{skill}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(skill)}
                          className="text-[#072F1F]/70 hover:text-[#EF4444] transition-colors cursor-pointer"
                          title={`Hapus ${skill}`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Add Skill Input */}
                <div className="flex items-center gap-2.5 pt-4 mt-4 border-t border-[#E9EFEF]">
                  <input
                    type="text"
                    value={newSkillInput}
                    onChange={(e) => setNewSkillInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddSkill()}
                    placeholder="+ Ketik keahlian tambahan (Redis, Flutter, Kubernetes, SQL)..."
                    className="spark-input flex-1"
                  />
                  <button
                    type="button"
                    onClick={handleAddSkill}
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
                      Kandidat: <strong className="text-[#0B130F]">{candidateName}</strong> &bull;
                      Waktu inferensi {analysisResult.inference_time_seconds} detik
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsIDPModalOpen(true)}
                    className="spark-btn-primary"
                  >
                    <Printer className="w-4 h-4 text-[#B4F105]" />
                    <span>Cetak / Unduh Rencana Belajar (IDP)</span>
                  </button>
                </div>

                {/* PII Redaction Stats Banner */}
                {analysisResult.pii_redacted_stats &&
                  ((analysisResult.pii_redacted_stats.emails_redacted || 0) +
                    (analysisResult.pii_redacted_stats.phones_redacted || 0) +
                    (analysisResult.pii_redacted_stats.nik_redacted || 0) >
                    0) && (
                    <div className="px-5 py-3.5 rounded-[16px] bg-[#F0FDF4] border border-[#BBF7D0] text-xs font-semibold text-[#166534] flex items-center gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-[#22C55E] flex-shrink-0" />
                      <span>
                        <strong>Privasi CV Terlindungi:</strong>{' '}
                        {analysisResult.pii_redacted_stats.emails_redacted || 0} Email,{' '}
                        {analysisResult.pii_redacted_stats.phones_redacted || 0} Nomor HP, dan{' '}
                        {analysisResult.pii_redacted_stats.nik_redacted || 0} NIK disensor otomatis
                        sebelum analisis.
                      </span>
                    </div>
                  )}

                {/* Top-3 Recommendation Cards */}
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
                                idx === 0
                                  ? 'bg-[#B4F105] text-[#051C12]'
                                  : 'bg-[#051C12] text-white'
                              }`}
                            >
                              #{idx + 1} {idx === 0 ? 'Paling Cocok' : 'Alternatif'}
                            </span>
                            <h4 className="text-base font-extrabold text-[#0B130F]">
                              {rec.role_title}
                            </h4>
                            <span className="spark-badge spark-badge-forest">
                              {rec.career_level}
                            </span>
                          </div>
                          <p className="text-xs text-[#6C7E75] font-medium mt-1.5">
                            {rec.division}
                          </p>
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
                              <strong className="text-[#0B130F]">
                                {rec.lexical_match_percentage}%
                              </strong>
                            </div>
                            <div>
                              Pengalaman:{' '}
                              <strong className="text-[#0B130F]">
                                {rec.semantic_match_percentage}%
                              </strong>
                            </div>
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-[#6C7E75] my-3.5 leading-relaxed">
                        {rec.description}
                      </p>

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
                                  onClick={() => {
                                    setCourseFilter(s);
                                    setActiveTab('courses');
                                  }}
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

                {/* Radar & Explainable AI Grid */}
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
                      lexicalScore={analysisResult.top_recommendations[0].lexical_match_percentage}
                      semanticScore={
                        analysisResult.top_recommendations[0].semantic_match_percentage
                      }
                      overallScore={analysisResult.top_recommendations[0].overall_match_percentage}
                      roleTitle={analysisResult.top_recommendations[0].role_title}
                    />
                  </div>
                )}

                {/* Recommended Courses */}
                <div className="spark-card p-6 sm:p-7 space-y-4">
                  <div>
                    <h3 className="text-[1.05rem] font-extrabold text-[#0B130F]">
                      Rekomendasi Kursus Gratis untuk Menutup Skill Gap
                    </h3>
                    <p className="text-xs text-[#6C7E75]">
                      Materi pilihan untuk melengkapi kompetensi yang belum Anda kuasai
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {analysisResult.recommended_courses.map((crs) => (
                      <div
                        key={crs.id}
                        className="p-5 rounded-[18px] bg-[#F4F6F5] border border-[#E9EFEF] flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between text-[11px] mb-2">
                            <span className="spark-badge spark-badge-forest">
                              {crs.target_skill}
                            </span>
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
          <div className="spark-card p-6 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#6C7E75] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={roleSearch}
                  onChange={(e) => setRoleSearch(e.target.value)}
                  placeholder="Cari posisi karier atau divisi (Backend, Data, UI/UX, Cloud)..."
                  className="spark-input !pl-10"
                />
              </div>

              {(currentRole === 'admin' || currentRole === 'hrd') && (
                <button
                  type="button"
                  onClick={() => setActiveTab('roles')}
                  className="spark-btn-primary whitespace-nowrap"
                >
                  <Plus className="w-4 h-4 text-[#B4F105]" />
                  <span>Kelola Master Jabatan</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredRoles.map((role) => (
                <div
                  key={role.id}
                  className="p-5 rounded-[20px] bg-[#F4F6F5] hover:bg-white border border-[#E9EFEF] hover:shadow-spark-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="spark-badge spark-badge-forest">{role.division}</span>
                      <span className="text-xs font-bold text-[#6C7E75]">{role.career_level}</span>
                    </div>
                    <h4 className="text-base font-extrabold text-[#0B130F]">{role.title}</h4>
                    <p className="text-xs text-[#6C7E75] mt-1.5 leading-relaxed">
                      {role.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-[#E9EFEF]">
                    <div className="text-[11px] font-bold text-[#0B130F] mb-2">
                      Keahlian Wajib ({role.required_skills.length} Skill)
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {role.required_skills.map((s) => (
                        <span
                          key={s}
                          className="px-2.5 py-0.5 rounded-full bg-white border border-[#E9EFEF] text-[#0B130F] text-[11px] font-semibold"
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
          <div className="spark-card p-6 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#6C7E75] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={courseFilter}
                  onChange={(e) => setCourseFilter(e.target.value)}
                  placeholder="Cari judul kursus, target skill, atau platform..."
                  className="spark-input !pl-10"
                />
              </div>

              {(currentRole === 'admin' || currentRole === 'hrd') && (
                <button
                  type="button"
                  onClick={openCreateCourseModal}
                  className="spark-btn-primary whitespace-nowrap"
                >
                  <Plus className="w-4 h-4 text-[#B4F105]" />
                  <span>Tambah Kursus</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {filteredCourses.map((crs) => (
                <div
                  key={crs.id}
                  className="p-5 rounded-[20px] bg-[#F4F6F5] hover:bg-white border border-[#E9EFEF] hover:shadow-spark-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="spark-badge spark-badge-success">{crs.target_skill}</span>
                      <span className="text-[11px] font-bold text-[#6C7E75]">{crs.platform}</span>
                    </div>
                    <h4 className="text-sm font-extrabold text-[#0B130F]">{crs.title}</h4>
                    <p className="text-xs text-[#6C7E75] mt-1.5">
                      {crs.level} &bull; Rating {crs.rating}/5.0
                    </p>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-[#E9EFEF] flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#6C7E75]">
                      {crs.duration_hours} Jam
                    </span>
                    <div className="flex items-center gap-1.5">
                      {(currentRole === 'admin' || currentRole === 'hrd') && (
                        <>
                          <button
                            type="button"
                            onClick={() => openEditCourseModal(crs)}
                            title="Edit Kursus"
                            className="spark-icon-action !w-7 !h-7"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCourse(crs.id, crs.title)}
                            title="Hapus Kursus"
                            className="spark-icon-action spark-icon-action-danger !w-7 !h-7"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                      <a
                        href={crs.course_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 ml-1 text-xs font-extrabold text-[#072F1F] hover:underline"
                      >
                        <span>Buka</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Spark Modal Tambah / Edit Kursus */}
            {isCourseModalOpen && (
              <div className="fixed inset-0 bg-[#051C12]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-[24px] border border-[#E9EFEF] shadow-spark-lg w-full max-w-md p-7 space-y-5">
                  <div className="flex items-center justify-between border-b border-[#E9EFEF] pb-4">
                    <h3 className="text-base font-extrabold text-[#0B130F]">
                      {editingCourse ? 'Edit Kursus Pelatihan' : 'Tambah Kursus Baru'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCourseModalOpen(false);
                        setEditingCourse(null);
                      }}
                      className="w-8 h-8 rounded-[10px] hover:bg-[#F4F6F5] text-[#6C7E75] flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleSaveCourse} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                        Judul Kursus
                      </label>
                      <input
                        type="text"
                        required
                        value={newCourseTitle}
                        onChange={(e) => setNewCourseTitle(e.target.value)}
                        placeholder="Belajar Fundamental Aplikasi Flutter"
                        className="spark-input"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                          Target Skill
                        </label>
                        <input
                          type="text"
                          required
                          value={newCourseSkill}
                          onChange={(e) => setNewCourseSkill(e.target.value)}
                          placeholder="Flutter"
                          className="spark-input"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                          Platform
                        </label>
                        <input
                          type="text"
                          required
                          value={newCoursePlatform}
                          onChange={(e) => setNewCoursePlatform(e.target.value)}
                          placeholder="Dicoding"
                          className="spark-input"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                          Level
                        </label>
                        <select
                          value={newCourseLevel}
                          onChange={(e) => setNewCourseLevel(e.target.value)}
                          className="spark-input"
                        >
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                          Durasi (Jam)
                        </label>
                        <input
                          type="number"
                          min={1}
                          required
                          value={newCourseHours}
                          onChange={(e) => setNewCourseHours(Number(e.target.value))}
                          className="spark-input"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                        URL Kursus
                      </label>
                      <input
                        type="url"
                        required
                        value={newCourseUrl}
                        onChange={(e) => setNewCourseUrl(e.target.value)}
                        className="spark-input"
                      />
                    </div>
                    {courseError && (
                      <div className="p-3 rounded-[12px] bg-[#FEF2F2] border border-[#FECACA] text-xs font-semibold text-[#991B1B] flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 flex-shrink-0 text-[#EF4444]" />
                        <span>{courseError}</span>
                      </div>
                    )}
                    <div className="pt-3 border-t border-[#E9EFEF] flex justify-end gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setIsCourseModalOpen(false);
                          setEditingCourse(null);
                        }}
                        className="spark-btn-light"
                      >
                        Batal
                      </button>
                      <button type="submit" className="spark-btn-primary">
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
            onGoToAnalyze={() =>
              handleSafeTabChange(currentRole === 'employee' ? 'analysis' : 'dashboard')
            }
            canRunAnalysis={currentRole === 'employee'}
          />
        )}

        {/* ========================================================= */}
        {/* TAB 6: KELOLA POSISI JABATAN (KHUSUS HRD & ADMIN)         */}
        {/* ========================================================= */}
        {activeTab === 'roles' && (currentRole === 'hrd' || currentRole === 'admin') && (
          <RolesCrudView
            roles={roles}
            onRefresh={loadInitialData}
            externalSearch={globalSearch}
          />
        )}

        {/* ========================================================= */}
        {/* TAB 7: KELOLA KAMUS KATA KUNCI SKILL (KHUSUS ADMIN)       */}
        {/* ========================================================= */}
        {activeTab === 'taxonomy' && currentRole === 'admin' && (
          <TaxonomyCrudView
            taxonomies={taxonomies}
            onRefresh={loadInitialData}
            externalSearch={globalSearch}
          />
        )}

        {/* ========================================================= */}
        {/* TAB 8: KELOLA PENGGUNA & HAK AKSES (KHUSUS ADMIN)         */}
        {/* ========================================================= */}
        {activeTab === 'users' && currentRole === 'admin' && (
          <UsersCrudView
            currentUserId={currentUser.id}
            externalSearch={globalSearch}
            onRefresh={loadInitialData}
          />
        )}
      </div>

      <ProfileModal
        isOpen={isProfileModalOpen}
        user={currentUser}
        onClose={() => setIsProfileModalOpen(false)}
        onProfileUpdated={handleProfileUpdated}
      />
    </AppLayout>
  );
};
