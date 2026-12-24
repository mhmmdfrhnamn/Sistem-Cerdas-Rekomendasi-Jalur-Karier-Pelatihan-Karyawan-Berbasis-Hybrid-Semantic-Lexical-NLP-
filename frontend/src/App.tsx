import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { AppLayout } from './components/layout/AppLayout';
import {
  Course,
  CourseProgressStatus,
  JobRole,
  AnalysisResult,
  AnalysisHistoryItem,
  SkillTaxonomy,
  UserProfile,
  UserRole,
} from './types';
import { apiService, extractApiError, UNAUTHORIZED_EVENT } from './services/api';
import { useToast } from './components/common/ToastProvider';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import type { DemoPresetItem } from './pages/EmployeeDashboardPage';

// Code-Splitting via React.lazy untuk seluruh halaman & modul berat
const LandingPage = lazy(() => import('./pages/LandingPage'));
const LegalPage = lazy(() => import('./pages/LegalPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const AuthView = lazy(() =>
  import('./components/auth/AuthView').then((m) => ({ default: m.AuthView }))
);
const EmployeeDashboardPage = lazy(() => import('./pages/EmployeeDashboardPage'));
const AnalysisPage = lazy(() => import('./pages/AnalysisPage'));
const CareerPathPage = lazy(() => import('./pages/CareerPathPage'));
const CoursesPage = lazy(() => import('./pages/CoursesPage'));
const HRDAnalyticsView = lazy(() =>
  import('./components/dashboard/HRDAnalyticsView').then((m) => ({ default: m.HRDAnalyticsView }))
);
const AdminSystemView = lazy(() =>
  import('./components/dashboard/AdminSystemView').then((m) => ({ default: m.AdminSystemView }))
);
const HistoryView = lazy(() =>
  import('./components/analysis/HistoryView').then((m) => ({ default: m.HistoryView }))
);
const RolesCrudView = lazy(() =>
  import('./components/admin/RolesCrudView').then((m) => ({ default: m.RolesCrudView }))
);
const TaxonomyCrudView = lazy(() =>
  import('./components/admin/TaxonomyCrudView').then((m) => ({ default: m.TaxonomyCrudView }))
);
const UsersCrudView = lazy(() =>
  import('./components/admin/UsersCrudView').then((m) => ({ default: m.UsersCrudView }))
);
const ProfileModal = lazy(() =>
  import('./components/profile/ProfileModal').then((m) => ({ default: m.ProfileModal }))
);

const ALLOWED_TABS_BY_ROLE: Record<UserRole, string[]> = {
  employee: ['dashboard', 'analysis', 'career-path', 'courses', 'history'],
  hrd: ['dashboard', 'career-path', 'courses', 'history', 'roles'],
  admin: ['dashboard', 'career-path', 'courses', 'history', 'roles', 'taxonomy', 'users'],
};

const DEMO_PRESETS: DemoPresetItem[] = [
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

const INITIAL_ANALYTICS_STATS = {
  total_job_roles: 0,
  total_courses: 0,
  total_taxonomy_terms: 0,
  total_evaluations_run: 0,
  avg_gap_per_candidate: 0,
  qualified_percentage: 0,
  avg_match_score: 0,
};

type PublicPage = 'landing' | 'login' | 'register' | 'privacy' | 'terms' | 'not-found';

const KNOWN_APP_TABS = new Set([
  'dashboard',
  'analysis',
  'career-path',
  'courses',
  'history',
  'roles',
  'taxonomy',
  'users',
]);

function readPublicPageFromUrl(): PublicPage {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  const hash = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  const token = path || hash;
  if (!token) return 'landing';
  if (token === 'login') return 'login';
  if (token === 'register') return 'register';
  if (token === 'privacy') return 'privacy';
  if (token === 'terms') return 'terms';
  if (KNOWN_APP_TABS.has(token)) return 'login';
  return 'not-found';
}

function readTabFromUrl(role: UserRole): string {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '').trim();
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  const candidate = path || hash;
  if (candidate && ALLOWED_TABS_BY_ROLE[role].includes(candidate)) {
    return candidate;
  }
  return 'dashboard';
}

function pushCleanPath(path: string) {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (window.location.pathname !== normalized || window.location.hash) {
    window.history.pushState(null, '', normalized);
  }
}

const PageLoader: React.FC = () => (
  <div className="spark-card p-12 flex flex-col items-center justify-center gap-3 text-xs font-semibold text-[#6C7E75]">
    <div className="w-7 h-7 border-2 border-[#072F1F]/20 border-t-[#072F1F] rounded-full animate-spin" />
    <span>Memuat halaman...</span>
  </div>
);

export const App: React.FC = () => {
  const { showToast, confirmAction } = useToast();

  // Authentication & Session State (autentikasi Web memakai HttpOnly cookie; localStorage hanya menyimpan cache profil non-sensitif)
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const savedUser = localStorage.getItem('talenta_user');
      localStorage.removeItem('talenta_token');
      if (!savedUser) return null;
      return JSON.parse(savedUser);
    } catch {
      return null;
    }
  });

  const currentRole: UserRole = currentUser?.role || 'employee';
  const [publicPage, setPublicPage] = useState<PublicPage>(() => readPublicPageFromUrl());
  const [activeTab, setActiveTab] = useState<string>(() => readTabFromUrl(currentRole));
  const [globalSearch, setGlobalSearch] = useState<string>('');
  const [courseFilter, setCourseFilter] = useState<string>('');

  const navigatePublic = useCallback((page: PublicPage) => {
    setPublicPage(page);
    pushCleanPath(page === 'landing' ? '/' : `/${page}`);
  }, []);

  const handleSafeTabChange = useCallback(
    (nextTab: string) => {
      const safeTab = ALLOWED_TABS_BY_ROLE[currentRole].includes(nextTab) ? nextTab : 'dashboard';
      setActiveTab(safeTab);
      pushCleanPath(`/${safeTab}`);
    },
    [currentRole]
  );

  // Sinkronisasi tombol Back/Forward browser & clean URL (/dashboard, /analysis, /login, /)
  useEffect(() => {
    const onPopState = () => {
      setPublicPage(readPublicPageFromUrl());
      setActiveTab(readTabFromUrl(currentRole));
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onPopState);
    };
  }, [currentRole]);

  useEffect(() => {
    if (!currentUser) return;
    if (!ALLOWED_TABS_BY_ROLE[currentRole].includes(activeTab)) {
      handleSafeTabChange('dashboard');
    } else if (window.location.pathname === '/' || window.location.pathname === '/login' || window.location.pathname === '/register') {
      pushCleanPath(`/${activeTab}`);
    }
  }, [currentUser, currentRole, activeTab, handleSafeTabChange]);

  // Domain Data States
  const [roles, setRoles] = useState<JobRole[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [taxonomies, setTaxonomies] = useState<SkillTaxonomy[]>([]);
  const [historyItems, setHistoryItems] = useState<AnalysisHistoryItem[]>([]);
  const [courseProgressMap, setCourseProgressMap] = useState<Record<string, CourseProgressStatus>>({});
  const [learningProgressSummary, setLearningProgressSummary] = useState<{
    in_progress: number;
    completed: number;
  }>({ in_progress: 0, completed: 0 });
  const [topMissingSkills, setTopMissingSkills] = useState<Array<{ skill: string; count: number }>>(
    []
  );
  const [recentEvaluations, setRecentEvaluations] = useState<Array<any>>([]);
  const [analyticsStats, setAnalyticsStats] = useState<any>(() => ({
    ...INITIAL_ANALYTICS_STATS,
  }));

  // Analysis & Profile Modal States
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
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [editableSkills, setEditableSkills] = useState<string[]>(() =>
    currentUser?.id === 'usr_karyawan_01'
      ? ['Python', 'FastAPI', 'PostgreSQL', 'Docker', 'Git', 'REST API']
      : []
  );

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

    const [rolesData, coursesData, taxData, summaryData, historyData, progressData] = await Promise.all([
      apiService.getRoles().catch((err) => {
        captureErr(err);
        return null as JobRole[] | null;
      }),
      apiService.getCourses().catch((err) => {
        captureErr(err);
        return null as Course[] | null;
      }),
      apiService.getTaxonomies().catch((err) => {
        captureErr(err);
        return null as SkillTaxonomy[] | null;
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
        return null as AnalysisHistoryItem[] | null;
      }),
      apiService.getMyCourseProgress().catch(() => null),
    ]);

    if (rolesData !== null) setRoles(rolesData);
    if (coursesData !== null) setCourses(coursesData);
    if (taxData !== null) setTaxonomies(taxData);
    if (historyData !== null) setHistoryItems(historyData);
    if (progressData !== null) {
      const map: Record<string, CourseProgressStatus> = {};
      for (const item of progressData.items || []) {
        map[item.course_id] = item.status;
      }
      setCourseProgressMap(map);
      setLearningProgressSummary(progressData.summary || { in_progress: 0, completed: 0 });
    }
    if (summaryData) {
      if (summaryData.stats) {
        setAnalyticsStats({ ...INITIAL_ANALYTICS_STATS, ...summaryData.stats });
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

  const resetSessionState = useCallback(() => {
    setCurrentUser(null);
    setActiveTab('dashboard');
    setPublicPage('landing');
    pushCleanPath('/');
    setGlobalSearch('');
    setCourseFilter('');
    setIsProfileModalOpen(false);
    setAnalysisResult(null);
    setSelectedFile(null);
    setInspectorNotice(null);
    setAnalysisError(null);
    setHistoryItems([]);
    setCourseProgressMap({});
    setLearningProgressSummary({ in_progress: 0, completed: 0 });
    setEditableSkills([]);
    setTopMissingSkills([]);
    setRecentEvaluations([]);
    setAnalyticsStats({ ...INITIAL_ANALYTICS_STATS });
  }, []);

  // Dengarkan event 401 (interceptor) & sinkronisasi logout/profil antar-tab browser
  useEffect(() => {
    const handleUnauthorized = (ev: Event) => {
      const detailMsg = (ev as CustomEvent<{ message?: string }>)?.detail?.message;
      resetSessionState();
      showToast(detailMsg || 'Sesi Anda telah berakhir. Silakan masuk kembali.', 'warning');
    };

    const handleStorageSync = (ev: StorageEvent) => {
      if (ev.key === 'talenta_user' && !ev.newValue) {
        resetSessionState();
        showToast('Sesi akun telah keluar dari tab lain.', 'info');
      } else if (ev.key === 'talenta_user' && ev.newValue) {
        try {
          setCurrentUser(JSON.parse(ev.newValue) as UserProfile);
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
  }, [resetSessionState, showToast]);

  // Verifikasi validitas sesi HttpOnly cookie terhadap /api/auth/me saat aplikasi dibuka
  useEffect(() => {
    let hasCachedUser = false;
    try {
      hasCachedUser = Boolean(localStorage.getItem('talenta_user'));
    } catch {
      hasCachedUser = false;
    }
    if (!hasCachedUser) return;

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

  const handleAuthSuccess = (user: UserProfile, _token: string) => {
    localStorage.setItem('talenta_user', JSON.stringify(user));
    localStorage.removeItem('talenta_token');
    setCurrentUser(user);
    setActiveTab('dashboard');
    pushCleanPath('/dashboard');
    setCandidateName(user.full_name);
    setAnalysisResult(null);
    setSelectedFile(null);
    setInspectorNotice(null);
    setAnalysisError(null);
    setHistoryItems([]);
    setCourseProgressMap({});
    setLearningProgressSummary({ in_progress: 0, completed: 0 });
    setEditableSkills(
      user.id === 'usr_karyawan_01'
        ? ['Python', 'FastAPI', 'PostgreSQL', 'Docker', 'Git', 'REST API']
        : []
    );
  };

  const handleLogout = () => {
    apiService.logout();
    resetSessionState();
    localStorage.removeItem('talenta_user');
    localStorage.removeItem('talenta_token');
  };

  const handleProfileUpdated = (updated: UserProfile) => {
    setCurrentUser(updated);
    setCandidateName(updated.full_name);
    localStorage.setItem('talenta_user', JSON.stringify(updated));
  };

  const handleLoadPreset = async (preset: DemoPresetItem) => {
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
      const lower = file.name.toLowerCase();
      if (!lower.endsWith('.pdf') && !lower.endsWith('.docx')) {
        setAnalysisError('Format file harus berupa dokumen PDF (.pdf) atau Word (.docx)');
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

  const handleAddSkill = (skill: string) => {
    if (!editableSkills.includes(skill)) {
      setEditableSkills([...editableSkills, skill]);
      setInspectorNotice(
        `Keahlian '${skill}' ditambahkan. Klik 'Lihat Rekomendasi Karier Saya' untuk skor terbaru.`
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
    handleSafeTabChange('analysis');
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
    } catch (err) {
      showToast(extractApiError(err, 'Gagal memuat ulang analisis dari riwayat.'), 'error');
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

  if (!currentUser) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<PageLoader />}>
          {publicPage === 'landing' ? (
            <LandingPage
              onStartLogin={() => navigatePublic('login')}
              onStartRegister={() => navigatePublic('register')}
              onOpenLegal={(sec) => navigatePublic(sec)}
            />
          ) : publicPage === 'not-found' ? (
            <NotFoundPage
              onGoHome={() => navigatePublic('landing')}
              onGoLogin={() => navigatePublic('login')}
            />
          ) : publicPage === 'privacy' || publicPage === 'terms' ? (
            <LegalPage
              section={publicPage}
              onBack={() => navigatePublic('landing')}
              onSwitchSection={(next) => navigatePublic(next)}
            />
          ) : (
            <AuthView
              key={publicPage}
              initialMode={publicPage}
              onAuthSuccess={handleAuthSuccess}
              onBackToLanding={() => navigatePublic('landing')}
              onOpenLegal={(sec) => navigatePublic(sec)}
            />
          )}
        </Suspense>
      </ErrorBoundary>
    );
  }

  const totalRolesCount = roles.length || analyticsStats.total_job_roles || 0;
  const totalCoursesCount = courses.length || analyticsStats.total_courses || 0;
  const totalTaxCount = taxonomies.length || analyticsStats.total_taxonomy_terms || 0;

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
      <ErrorBoundary>
        <Suspense fallback={<PageLoader />}>
          <div className="space-y-6">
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
                <AdminSystemView stats={analyticsStats} onNavigateTab={handleSafeTabChange} />
              )}

              {currentRole === 'employee' && (
                <EmployeeDashboardPage
                  currentUser={currentUser}
                  roles={roles}
                  totalRolesCount={totalRolesCount}
                  totalCoursesCount={totalCoursesCount}
                  totalTaxCount={totalTaxCount}
                  historyCount={historyItems.length}
                  latestHistory={historyItems[0] || null}
                  learningProgress={learningProgressSummary}
                  defaultPreset={DEMO_PRESETS[0]}
                  onNavigateTab={handleSafeTabChange}
                  onRunPreset={handleLoadPreset}
                />
              )}
            </>
          )}

          {activeTab === 'analysis' && (
            <AnalysisPage
              demoPresets={DEMO_PRESETS}
              candidateName={candidateName}
              selectedFile={selectedFile}
              editableSkills={editableSkills}
              alphaWeight={alphaWeight}
              isAnalyzing={isAnalyzing}
              isRecalculating={isRecalculating}
              analysisError={analysisError}
              inspectorNotice={inspectorNotice}
              analysisResult={analysisResult}
              onLoadPreset={handleLoadPreset}
              onFileChange={handleFileChange}
              onUploadAndAnalyzePdf={handleUploadAndAnalyzePdf}
              onRecalculateSkills={() => handleRecalculateSkills()}
              onAlphaChange={handleAlphaChange}
              onAddSkill={handleAddSkill}
              onRemoveSkill={handleRemoveSkill}
              onExploreCourseForSkill={(skill) => {
                setCourseFilter(skill);
                handleSafeTabChange('courses');
              }}
            />
          )}

          {activeTab === 'career-path' && (
            <CareerPathPage
              roles={roles}
              currentRole={currentRole}
              externalSearch={globalSearch}
              onNavigateRolesCrud={() => handleSafeTabChange('roles')}
            />
          )}

          {activeTab === 'courses' && (
            <CoursesPage
              courses={courses}
              currentRole={currentRole}
              initialFilter={courseFilter}
              externalSearch={globalSearch}
              courseProgressMap={courseProgressMap}
              onUpdateCourseProgress={async (courseId, nextStatus) => {
                try {
                  await apiService.updateCourseProgress(courseId, nextStatus);
                  setCourseProgressMap((prev) => {
                    const updated = { ...prev, [courseId]: nextStatus };
                    const vals = Object.values(updated);
                    setLearningProgressSummary({
                      in_progress: vals.filter((s) => s === 'in_progress').length,
                      completed: vals.filter((s) => s === 'completed').length,
                    });
                    return updated;
                  });
                  const labels: Record<CourseProgressStatus, string> = {
                    not_started: 'Belum Mulai',
                    in_progress: 'Sedang Belajar',
                    completed: 'Selesai',
                  };
                  showToast(`Status belajar diperbarui ke "${labels[nextStatus]}".`, 'success');
                } catch (err) {
                  showToast(extractApiError(err, 'Gagal memperbarui status belajar.'), 'error');
                }
              }}
              onRefresh={loadInitialData}
            />
          )}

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

          {activeTab === 'roles' && (currentRole === 'hrd' || currentRole === 'admin') && (
            <RolesCrudView
              roles={roles}
              onRefresh={loadInitialData}
              externalSearch={globalSearch}
            />
          )}

          {activeTab === 'taxonomy' && currentRole === 'admin' && (
            <TaxonomyCrudView
              taxonomies={taxonomies}
              onRefresh={loadInitialData}
              externalSearch={globalSearch}
            />
          )}

          {activeTab === 'users' && currentRole === 'admin' && (
            <UsersCrudView
              currentUserId={currentUser.id}
              externalSearch={globalSearch}
              onRefresh={loadInitialData}
            />
          )}
        </div>

        {isProfileModalOpen && (
          <ProfileModal
            isOpen={isProfileModalOpen}
            user={currentUser}
            onClose={() => setIsProfileModalOpen(false)}
            onProfileUpdated={handleProfileUpdated}
          />
        )}
        </Suspense>
      </ErrorBoundary>
    </AppLayout>
  );
};
