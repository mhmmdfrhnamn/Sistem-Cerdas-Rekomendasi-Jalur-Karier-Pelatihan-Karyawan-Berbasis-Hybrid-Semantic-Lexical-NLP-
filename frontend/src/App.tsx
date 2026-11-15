import React, { useState } from 'react';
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
  Sparkles,
  Search,
  Filter,
  Check,
  Plus,
  X
} from 'lucide-react';
import { RoleRecommendation, Course } from './types';

// Mock initial data for immediate interactive preview
const INITIAL_STATS = [
  { label: 'Standar Posisi Jabatan', value: '16', subtext: 'Kategori TI & Bisnis', icon: Briefcase, color: 'text-sky-600', bg: 'bg-sky-50' },
  { label: 'Modul Pelatihan Terkurasi', value: '36', subtext: 'Platform terbuka (Coursera, Dicoding, dll)', icon: GraduationCap, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { label: 'Entri Taksonomi Keahlian', value: '51', subtext: 'Istilah kanonikal terstandardisasi', icon: Layers, color: 'text-purple-600', bg: 'bg-purple-50' },
  { label: 'Target Presisi Kecocokan', value: '88.5%', subtext: 'Hybrid MiniLM-L6 + Lexical Set', icon: TrendingUp, color: 'text-amber-600', bg: 'bg-amber-50' },
];

export const App: React.FC = () => {
  // Sample state for demonstrating the interactive flow
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisDone, setAnalysisDone] = useState(false);
  const [detectedSkills, setDetectedSkills] = useState<string[]>([
    'Python', 'SQL', 'Pandas & NumPy', 'Data Visualization', 'Git'
  ]);
  const [newSkillInput, setNewSkillInput] = useState('');

  const sampleRecommendations: RoleRecommendation[] = [
    {
      role_id: 'role_data_analyst',
      role_title: 'Data Analyst',
      division: 'Data & Artificial Intelligence',
      career_level: 'Junior - Mid',
      description: 'Bertanggung jawab mengolah data mentah menjadi wawasan bisnis melalui querying SQL, analisis statistik deskriptif, dan pembuatan dasbor visualisasi.',
      overall_match_percentage: 84.5,
      lexical_match_percentage: 85.7,
      semantic_match_percentage: 82.8,
      matched_skills: ['Python', 'SQL', 'Pandas & NumPy', 'Data Visualization'],
      missing_skills: ['Tableau', 'Power BI', 'Statistics']
    },
    {
      role_id: 'role_data_scientist',
      role_title: 'Data Scientist',
      division: 'Data & Artificial Intelligence',
      career_level: 'Mid - Senior',
      description: 'Menerapkan metode ilmiah dan algoritma pemodelan prediktif untuk memecahkan masalah bisnis kompleks.',
      overall_match_percentage: 72.0,
      lexical_match_percentage: 71.4,
      semantic_match_percentage: 73.0,
      matched_skills: ['Python', 'Pandas & NumPy', 'SQL', 'Data Visualization'],
      missing_skills: ['Machine Learning', 'Statistics', 'Scikit-Learn']
    },
    {
      role_id: 'role_backend_developer',
      role_title: 'Backend Developer',
      division: 'Software Engineering',
      career_level: 'Junior - Mid',
      description: 'Membangun arsitektur server-side yang handal, merancang RESTful API performa tinggi, dan mengelola relasi basis data.',
      overall_match_percentage: 63.8,
      lexical_match_percentage: 62.5,
      semantic_match_percentage: 65.6,
      matched_skills: ['Python', 'SQL', 'Git'],
      missing_skills: ['FastAPI', 'PostgreSQL', 'Docker', 'Redis', 'REST API']
    }
  ];

  const sampleCourses: Course[] = [
    {
      id: 'crs_tab_01',
      title: 'Data Visualization with Tableau Masterclass',
      platform: 'Coursera (Audit)',
      target_skill: 'Tableau',
      level: 'Beginner',
      duration_hours: 18,
      course_url: 'https://www.coursera.org/learn/data-visualization-tableau',
      is_free: true,
      rating: 4.8
    },
    {
      id: 'crs_pbi_01',
      title: 'Microsoft Power BI for Business Analytics',
      platform: 'Microsoft Learn',
      target_skill: 'Power BI',
      level: 'Beginner',
      duration_hours: 16,
      course_url: 'https://learn.microsoft.com/en-us/training/paths/power-bi-fundamentals/',
      is_free: true,
      rating: 4.8
    },
    {
      id: 'crs_stat_01',
      title: 'Statistical Thinking for Data Science',
      platform: 'Khan Academy',
      target_skill: 'Statistics',
      level: 'Beginner',
      duration_hours: 25,
      course_url: 'https://www.khanacademy.org/math/statistics-probability',
      is_free: true,
      rating: 4.9
    }
  ];

  const handleSimulatedUpload = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      setAnalysisDone(true);
    }, 1200);
  };

  const handleAddSkill = () => {
    if (newSkillInput.trim() && !detectedSkills.includes(newSkillInput.trim())) {
      setDetectedSkills([...detectedSkills, newSkillInput.trim()]);
      setNewSkillInput('');
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setDetectedSkills(detectedSkills.filter(s => s !== skill));
  };

  return (
    <AppLayout>
      {(activeTab, currentRole) => (
        <div className="space-y-6">
          {/* TAB 1: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Metric Cards Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {INITIAL_STATS.map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <div key={i} className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-subtle hover:border-slate-300 transition-all">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{stat.label}</span>
                        <div className={`p-2 rounded-lg ${stat.bg}`}>
                          <Icon className={`w-4 h-4 ${stat.color}`} />
                        </div>
                      </div>
                      <div className="mt-3 flex items-baseline gap-2">
                        <span className="text-2xl font-bold font-heading text-slate-900">{stat.value}</span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500">{stat.subtext}</p>
                    </div>
                  );
                })}
              </div>

              {/* Hero Callout / Quick Start */}
              <div className="bg-slate-900 rounded-xl p-6 text-white border border-slate-800 shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="space-y-1.5 max-w-2xl">
                  <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 text-[11px] font-medium border border-sky-500/30">
                    <span>Sistem Cerdas Rekomendasi Karir & Upskilling</span>
                  </div>
                  <h2 className="text-lg md:text-xl font-bold font-heading text-white">
                    Uji Profil Kompetensi Anda Menggunakan Model Hybrid Semantic-Lexical NLP
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Unggah berkas CV format PDF untuk memetakan keahlian Anda ke dalam 16 posisi jabatan standar industri, mendeteksi celah keahlian (skill-gap), dan memperoleh modul pelatihan penutup celah secara instan.
                  </p>
                </div>
                <button
                  onClick={() => {
                    const analysisNavBtn = document.querySelector('button[key="analysis"]');
                    // simulated click
                  }}
                  className="px-4 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition-all flex items-center gap-2 whitespace-nowrap shadow-sm"
                >
                  <span>Buka Menu Analisis CV</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Sample Analysis Preview Preview */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-subtle">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 font-heading">Pratinjau Hasil Pencocokan Terakhir</h3>
                    <p className="text-xs text-slate-500">Contoh hasil komputasi pada sampel kandidat data analyst</p>
                  </div>
                  <span className="text-[11px] font-mono bg-slate-100 text-slate-600 px-2 py-1 rounded border border-slate-200">
                    Latency: 1.48s
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {sampleRecommendations.map((role, idx) => (
                    <div key={idx} className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300 transition-all">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{role.division}</div>
                          <h4 className="text-sm font-bold text-slate-900 font-heading mt-0.5">{role.role_title}</h4>
                        </div>
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                          {role.overall_match_percentage}%
                        </span>
                      </div>
                      <div className="mt-3 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {role.description}
                      </div>
                      <div className="mt-3 pt-3 border-t border-slate-200 flex items-center justify-between text-[11px]">
                        <span className="text-slate-500">Missing Skills:</span>
                        <span className="font-semibold text-rose-600">{role.missing_skills.length} keahlian</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ANALISIS CV & GAP */}
          {activeTab === 'analysis' && (
            <div className="space-y-6">
              {/* Upload Card */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle">
                <h3 className="text-sm font-bold text-slate-900 font-heading mb-1">Unggah Dokumen Resume (PDF)</h3>
                <p className="text-xs text-slate-500 mb-4">
                  Sistem mengekstraksi teks, menghapus data pribadi (PII: Email & No. HP) secara lokal, dan mengidentifikasi entitas keahlian.
                </p>

                <div className="border-2 border-dashed border-slate-300 hover:border-slate-400 rounded-xl p-8 text-center transition-colors bg-slate-50/60">
                  <div className="mx-auto w-12 h-12 rounded-full bg-sky-50 flex items-center justify-center text-sky-600 mb-3">
                    <FileUp className="w-6 h-6" />
                  </div>
                  <p className="text-xs font-medium text-slate-700">
                    Tarik dan lepaskan file CV format <span className="font-semibold text-slate-900">.pdf</span> ke sini, atau klik untuk memilih file
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">Maksimal ukuran file: 5 MB</p>
                  
                  <div className="mt-4 flex items-center justify-center gap-3">
                    <button
                      onClick={handleSimulatedUpload}
                      disabled={isAnalyzing}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shadow-sm transition-all flex items-center gap-2"
                    >
                      {isAnalyzing ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          <span>Memproses Ekstraksi & Embedding...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Mulai Analisis Cerdas</span>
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
                    <h3 className="text-sm font-bold text-slate-900 font-heading">
                      Daftar Keahlian Terdeteksi (Live Skill Inspector)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Anda dapat menambah atau menghapus tag keahlian hasil ekstraksi AI sebelum perhitungan akhir
                    </p>
                  </div>
                  <span className="text-xs font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md self-start sm:self-auto">
                    {detectedSkills.length} Keahlian Aktif
                  </span>
                </div>

                {/* Skill Badges */}
                <div className="flex flex-wrap gap-2 pt-2 pb-4">
                  {detectedSkills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sky-50 text-sky-800 border border-sky-200/80 text-xs font-medium"
                    >
                      <span>{skill}</span>
                      <button
                        onClick={() => handleRemoveSkill(skill)}
                        className="text-sky-600 hover:text-rose-600 transition-colors"
                      >
                        <X className="w-3 h-3" />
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
                    placeholder="Tambah keahlian manual (contoh: Docker, Figma, TypeScript)..."
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-sky-500 focus:bg-white transition-all"
                  />
                  <button
                    onClick={handleAddSkill}
                    className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 border border-slate-200"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah</span>
                  </button>
                </div>
              </div>

              {/* Recommendation Results */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 font-heading">
                    Peringkat 3 Posisi Paling Sesuai (Top-3 Recommendations)
                  </h3>
                  <span className="text-xs text-slate-500">Bobot: 60% Leksikal + 40% Semantik</span>
                </div>

                <div className="space-y-4">
                  {sampleRecommendations.map((rec, idx) => (
                    <div key={idx} className="bg-white rounded-xl border border-slate-200 p-5 shadow-subtle hover:border-slate-300 transition-all">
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

                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <div className="text-xs text-slate-400 font-medium">Skor Kecocokan</div>
                            <div className="text-xl font-bold font-heading text-emerald-600">
                              {rec.overall_match_percentage}%
                            </div>
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 my-3 leading-relaxed">
                        {rec.description}
                      </p>

                      {/* Skill Comparison Breakdown */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
                        {/* Matched Skills */}
                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 mb-2">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Keahlian Terpenuhi ({rec.matched_skills.length})</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {rec.matched_skills.map((s) => (
                              <span key={s} className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-[11px] font-medium border border-emerald-200">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Missing Skills */}
                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-700 mb-2">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>Celah Keahlian / Gap ({rec.missing_skills.length})</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {rec.missing_skills.map((s) => (
                              <span key={s} className="px-2 py-0.5 rounded bg-rose-50 text-rose-800 text-[11px] font-medium border border-rose-200">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommended Courses Section */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 font-heading">
                    Rekomendasi Modul Pelatihan Personalisasi
                  </h3>
                  <p className="text-xs text-slate-500">
                    Modul terbuka untuk menutup celah keahlian terdeteksi pada target posisi teratas
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {sampleCourses.map((crs) => (
                    <div key={crs.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1.5">
                          <span className="font-medium text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-100">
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
            </div>
          )}

          {/* TAB 3: CAREER PATH */}
          {activeTab === 'career-path' && (
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle space-y-4">
              <h3 className="text-sm font-bold text-slate-900 font-heading">Eksplorasi Matriks Jalur Karir</h3>
              <p className="text-xs text-slate-500">
                Visualisasi pemetaan hierarki jenjang karir (Junior &rarr; Mid &rarr; Senior) dan prasyarat kompetensi tiap divisi.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {sampleRecommendations.map((role) => (
                  <div key={role.role_id} className="p-4 rounded-lg border border-slate-200 bg-slate-50">
                    <span className="text-[10px] font-semibold text-slate-500 uppercase">{role.division}</span>
                    <h4 className="text-sm font-bold text-slate-900 font-heading">{role.role_title}</h4>
                    <p className="text-xs text-slate-600 mt-2">{role.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: COURSES */}
          {activeTab === 'courses' && (
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 font-heading">Katalog Modul Upskilling Terbuka</h3>
                  <p className="text-xs text-slate-500">36 modul pelatihan terkurasi dari penyedia terpercaya</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {sampleCourses.map((crs) => (
                  <div key={crs.id} className="p-4 rounded-lg border border-slate-200 bg-slate-50">
                    <span className="text-[10px] text-sky-700 font-semibold">{crs.platform}</span>
                    <h4 className="text-xs font-bold text-slate-900 font-heading mt-1">{crs.title}</h4>
                    <p className="text-[11px] text-slate-500 mt-1">Skill: {crs.target_skill} &bull; {crs.duration_hours} Jam</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5 & 6: ROLES & TAXONOMY */}
          {(activeTab === 'roles' || activeTab === 'taxonomy') && (
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle space-y-4">
              <h3 className="text-sm font-bold text-slate-900 font-heading">
                {activeTab === 'roles' ? 'Master Standar Posisi Jabatan' : 'Kamus Taksonomi Keahlian NLP'}
              </h3>
              <p className="text-xs text-slate-500">
                {activeTab === 'roles' 
                  ? 'Tersedia 16 posisi jabatan lengkap dengan daftar keahlian wajib yang tersimpan di basis data SQLite.'
                  : 'Tersedia 51 entri istilah kanonikal dengan daftar alias sinonim untuk normalisasi regex.'}
              </p>
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700">
                Status: Database SQLite lokal terhubung di backend/career_ai.db (Tabel: {activeTab === 'roles' ? 'job_roles' : 'skill_taxonomies'})
              </div>
            </div>
          )}
        </div>
      )}
    </AppLayout>
  );
};
