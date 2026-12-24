import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from 'recharts';
import {
  Users,
  TrendingDown,
  Award,
  FileSpreadsheet,
  ArrowRight,
  Search,
  ArrowUpRight,
  ArrowDownLeft,
  ThumbsUp,
} from 'lucide-react';
import { SparkAsterisk } from '../common/SparkDecor';
import {
  formatCandidateDisplayName,
  openPrintableHRDReport,
} from '../../utils/printAnalysisReport';

interface HRDAnalyticsViewProps {
  stats: any;
  topMissingSkills?: Array<{ skill: string; count: number }>;
  recentEvaluations?: Array<any>;
}

export const HRDAnalyticsView: React.FC<HRDAnalyticsViewProps> = ({
  stats,
  topMissingSkills = [],
  recentEvaluations = [],
}) => {
  const [tableSearch, setTableSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'ready' | 'gap'>('all');

  const chartData = topMissingSkills;
  const allRows = recentEvaluations;
  const filteredRows = allRows.filter((item) => {
    const name = (item.candidate_name || item.name || '').toLowerCase();
    const role = (item.top_role || item.role || '').toLowerCase();
    const matchesSearch =
      !tableSearch || name.includes(tableSearch.toLowerCase()) || role.includes(tableSearch.toLowerCase());
    const qualified = item.is_qualified !== false;
    const matchesStatus =
      statusFilter === 'all' || (statusFilter === 'ready' && qualified) || (statusFilter === 'gap' && !qualified);
    return matchesSearch && matchesStatus;
  });

  const rawPriority = stats?.top_priority_skill;
  const hasPriority = Boolean(rawPriority && rawPriority !== '-');
  const prioritySkill = hasPriority ? rawPriority : (chartData[0]?.skill || 'Belum ada data');
  const totalEval = stats?.total_evaluations_run ?? allRows.length;
  const qualifiedPct = stats?.qualified_percentage ?? 0;
  const avgGap = stats?.avg_gap_per_candidate ?? 0;
  const feedbackTotal = stats?.feedback_total ?? 0;
  const feedbackRate = stats?.feedback_satisfaction_rate ?? 0;

  return (
    <div className="space-y-6">
      {/* FULL-WIDTH SPARK HRD HERO BANNER (Tujuan & Konteks Portal HRD) */}
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#051C12] via-[#072F1F] to-[#0C3B28] text-white p-7 sm:p-8 shadow-spark-lg border border-white/10 group">
        <SparkAsterisk className="w-[200px] h-[200px] absolute -bottom-14 -right-10 rotate-12 opacity-15 transition-transform duration-700 group-hover:rotate-45 pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/10 text-xs font-bold text-[#B4F105]">
              <span className="w-2 h-2 rounded-full bg-[#B4F105] spark-pulse-dot" />
              Portal Manajer HRD &amp; Pelatihan &bull; Data Real-Time
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-snug">
              Pantau Kesiapan Kompetensi Tim &amp; Tentukan Prioritas Pelatihan Perusahaan
            </h2>
            <p className="text-xs sm:text-sm text-[#C7D6CE] leading-relaxed">
              Dashboard ini merangkum seluruh hasil analisis CV karyawan dari Web &amp; Mobile,
              mengidentifikasi kesenjangan keahlian terbesar tim, serta memudahkan HRD mengelola
              standar jabatan dan katalog kursus.
            </p>
          </div>

          <div className="bg-[#051C12]/65 border border-white/10 rounded-[18px] p-5 min-w-[260px] space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#879A91]">
              Prioritas Upskilling Tertinggi
            </div>
            <div className="text-lg font-extrabold text-[#B4F105] leading-tight">
              {prioritySkill}
            </div>
            <button
              type="button"
              onClick={() => openPrintableHRDReport(stats, topMissingSkills, recentEvaluations)}
              className="spark-btn-lime w-full !py-2.5 !text-xs"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Unduh / Cetak Laporan HRD (PDF)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* TOP ROW: 4 Balanced White Spark KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Total Evaluasi CV */}
        <div className="spark-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[0.875rem] font-semibold text-[#6C7E75]">
                Total Evaluasi CV
              </span>
              <div className="w-9 h-9 rounded-[12px] bg-[#F4F6F5] text-[#072F1F] flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-[2rem] font-extrabold text-[#0B130F] tracking-tight leading-none mb-2.5">
              {totalEval} <span className="text-sm font-bold text-[#6C7E75]">Kandidat</span>
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-bold text-[#072F1F]">
              <ArrowUpRight className="w-3.5 h-3.5 text-[#22C55E]" />
              <span>Tercatat otomatis di sistem</span>
            </div>
          </div>
          <div className="mt-4 pt-3.5 border-t border-[#E9EFEF]">
            <div className="h-2 w-full rounded-full bg-[#F4F6F5] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#072F1F] transition-all duration-500"
                style={{ width: totalEval > 0 ? '100%' : '0%' }}
              />
            </div>
          </div>
        </div>

        {/* Card 2: Kandidat Siap Kerja */}
        <div className="spark-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[0.875rem] font-semibold text-[#6C7E75]">
                Kandidat Siap Kerja
              </span>
              <div className="w-9 h-9 rounded-[12px] bg-[#F4F6F5] text-[#072F1F] flex items-center justify-center">
                <Award className="w-4 h-4" />
              </div>
            </div>
            <div className="text-[2rem] font-extrabold text-[#0B130F] tracking-tight leading-none mb-2.5">
              {qualifiedPct}%
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-bold text-[#22C55E]">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Memenuhi skor kualifikasi &ge; 75%</span>
            </div>
          </div>
          <div className="mt-4 pt-3.5 border-t border-[#E9EFEF]">
            <div className="h-2 w-full rounded-full bg-[#F4F6F5] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#B4F105] transition-all duration-500"
                style={{ width: `${Math.min(100, Number(qualifiedPct))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card 3: Rata-rata Skill Gap */}
        <div className="spark-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[0.875rem] font-semibold text-[#6C7E75]">
                Rata-rata Skill Kurang
              </span>
              <div className="w-9 h-9 rounded-[12px] bg-[#FEE2E2]/60 text-[#EF4444] flex items-center justify-center">
                <TrendingDown className="w-4 h-4" />
              </div>
            </div>
            <div className="text-[2rem] font-extrabold text-[#0B130F] tracking-tight leading-none mb-2.5">
              {avgGap} <span className="text-sm font-bold text-[#6C7E75]">Skill/Orang</span>
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-bold text-[#F97316]">
              <ArrowDownLeft className="w-3.5 h-3.5" />
              <span>Target ideal &le; 1.5 skill per kandidat</span>
            </div>
          </div>
          <div className="mt-4 pt-3.5 border-t border-[#E9EFEF] flex items-center justify-between text-xs text-[#6C7E75] font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#072F1F]" />
              Sinkron Web &amp; Mobile
            </span>
            <span className="text-[#072F1F] font-bold">Data Live</span>
          </div>
        </div>

        {/* Card 4: Kepuasan Rekomendasi */}
        <div className="spark-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[0.875rem] font-semibold text-[#6C7E75]">
                Kepuasan Rekomendasi
              </span>
              <div className="w-9 h-9 rounded-[12px] bg-[#F4F6F5] text-[#072F1F] flex items-center justify-center">
                <ThumbsUp className="w-4 h-4" />
              </div>
            </div>
            <div className="text-[2rem] font-extrabold text-[#0B130F] tracking-tight leading-none mb-2.5">
              {feedbackTotal > 0 ? `${feedbackRate}%` : '—'}
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-bold text-[#072F1F]">
              <ArrowUpRight className="w-3.5 h-3.5 text-[#22C55E]" />
              <span>
                {feedbackTotal > 0
                  ? `Dari ${feedbackTotal} umpan balik pengguna`
                  : 'Belum ada umpan balik'}
              </span>
            </div>
          </div>
          <div className="mt-4 pt-3.5 border-t border-[#E9EFEF]">
            <div className="h-2 w-full rounded-full bg-[#F4F6F5] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#15803D] transition-all duration-500"
                style={{ width: `${feedbackTotal > 0 ? Math.min(100, Number(feedbackRate)) : 0}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* MAIN GRID: Left Chart (8 cols) + Right Priority Progress Panel (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Spark Revenue-Style Bar Chart */}
        <div className="xl:col-span-8 spark-card p-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-[1.1rem] font-bold text-[#0B130F]">
                Distribusi Kesenjangan Keahlian (Skill Gap)
              </h2>
              <p className="text-xs text-[#6C7E75] mt-0.5">
                Jumlah kandidat yang membutuhkan pelatihan pada masing-masing kompetensi
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs font-bold text-[#6C7E75]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#072F1F]" />
                Prioritas Tinggi
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#B4F105]" />
                Prioritas Menengah
              </span>
            </div>
          </div>

          <div className="w-full h-[270px]">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 12, left: -18, bottom: 12 }}>
                  <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#E9EFEF" />
                  <XAxis
                    dataKey="skill"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#6C7E75', fontSize: 11, fontWeight: 600 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#6C7E75', fontSize: 11, fontWeight: 600 }}
                    allowDecimals={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(180, 241, 5, 0.08)' }}
                    contentStyle={{
                      backgroundColor: '#051C12',
                      borderColor: '#1A3E30',
                      borderRadius: '14px',
                      color: '#FFFFFF',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  />
                  <Bar dataKey="count" name="Kandidat Membutuhkan" radius={[8, 8, 0, 0]} maxBarSize={44}>
                    {chartData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={index % 2 === 0 ? '#072F1F' : '#B4F105'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full rounded-[16px] border border-dashed border-[#CBD5E1] bg-[#F8FAF9] flex flex-col items-center justify-center text-center px-6">
                <TrendingDown className="w-7 h-7 text-[#6C7E75] mb-2" />
                <p className="text-sm font-bold text-[#0B130F]">Belum Ada Data Kesenjangan Keahlian</p>
                <p className="text-xs text-[#6C7E75] mt-1 max-w-sm">
                  Grafik distribusi skill gap akan terisi otomatis setelah kandidat menyelesaikan evaluasi CV di portal Web atau Mobile.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel: Spark Product Overview-style Progress Bars */}
        <div className="xl:col-span-4 spark-card p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-[1.1rem] font-bold text-[#0B130F]">Ringkasan Prioritas</h2>
              <span className="spark-badge spark-badge-forest">Top {Math.min(5, chartData.length)}</span>
            </div>

            {chartData.length > 0 ? (
              <div className="space-y-4">
                {chartData.slice(0, 5).map((item, idx) => {
                  const maxVal = Math.max(...chartData.map((d) => d.count), 1);
                  const pct = Math.max(15, Math.round((item.count / maxVal) * 100));
                  return (
                    <div key={item.skill}>
                      <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                        <span className="text-[#0B130F] truncate pr-2">{item.skill}</span>
                        <span className="text-[#6C7E75] flex-shrink-0">{item.count} org</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#F4F6F5] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${pct}%`,
                            backgroundColor:
                              idx === 0 ? '#F97316' : idx % 2 === 1 ? '#B4F105' : '#072F1F',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-4 rounded-[14px] bg-[#F8FAF9] border border-[#E9EFEF] text-xs text-[#6C7E75] text-center">
                Belum ada prioritas skill gap yang tercatat di database.
              </div>
            )}
          </div>

          <div className="mt-6 p-4 rounded-[16px] bg-[#E2E8DF] text-[#051C12] text-xs font-semibold leading-relaxed">
            {chartData.length > 0 ? (
              <>
                Rekomendasi HRD: Jadwalkan bootcamp internal untuk{' '}
                <strong className="font-extrabold">{prioritySkill}</strong> pada kuartal ini.
              </>
            ) : (
              'Rekomendasi prioritas pelatihan akan muncul otomatis setelah minimal satu evaluasi kandidat tercatat.'
            )}
          </div>
        </div>
      </div>

      {/* BOTTOM: Spark Premium Table Card (tables-basic.html style) */}
      <div className="spark-table-card">
        <div className="p-5 border-b border-[#0B130F]/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-[1.05rem] font-bold text-[#0B130F]">
              Daftar Evaluasi Kandidat &amp; Karyawan Terkini
            </h3>
            <p className="text-xs text-[#6C7E75] mt-0.5">
              Tersinkronisasi otomatis dari analisis Web React &amp; Mobile Flutter
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6C7E75] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                placeholder="Cari kandidat / posisi..."
                className="pl-9 pr-3.5 py-2 text-xs font-medium bg-[#FDFDFD] border border-[#0B130F]/10 focus:border-[#072F1F] rounded-[12px] outline-none w-52"
              />
            </div>

            <div className="flex items-center bg-[#F4F6F5] p-1 rounded-[12px] border border-[#E9EFEF]">
              {[
                { id: 'all', label: 'Semua' },
                { id: 'ready', label: 'Siap' },
                { id: 'gap', label: 'Perlu Pelatihan' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id as any)}
                  className={`px-2.5 py-1 rounded-[8px] text-[11px] font-bold transition-all cursor-pointer ${
                    statusFilter === f.id
                      ? 'bg-[#072F1F] text-white'
                      : 'text-[#6C7E75] hover:text-[#0B130F]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAF9] border-b border-[#0B130F]/[0.08] text-[11px] font-bold uppercase tracking-wider text-[#6C7E75]">
                <th className="py-3.5 px-5">Kandidat</th>
                <th className="py-3.5 px-5">Posisi Paling Cocok</th>
                <th className="py-3.5 px-5">Skor Kecocokan</th>
                <th className="py-3.5 px-5">Status Kesiapan</th>
                <th className="py-3.5 px-5">Keahlian Perlu Dipelajari</th>
                <th className="py-3.5 px-5">Waktu Evaluasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0B130F]/[0.05] text-[0.85rem]">
              {filteredRows.map((item, idx) => {
                const candidate = formatCandidateDisplayName(item.candidate_name || item.name || 'Kandidat');
                const hasMissing = Array.isArray(item.missing_skills) && item.missing_skills.length > 0;
                const missingStr = Array.isArray(item.missing_skills)
                  ? item.missing_skills.join(', ') || 'Semua Terpenuhi'
                  : item.gap || '-';
                const qualified = item.is_qualified !== false;
                return (
                  <tr
                    key={idx}
                    className="hover:bg-[#B4F105]/[0.05] transition-colors"
                  >
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-[12px] bg-[#051C12] text-[#B4F105] font-extrabold text-xs flex items-center justify-center flex-shrink-0">
                          {candidate.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-bold text-[#0B130F]">{candidate}</span>
                      </div>
                    </td>
                    <td className="py-4 px-5 font-semibold text-[#0B130F]">
                      {item.top_role || item.role}
                    </td>
                    <td className="py-4 px-5 font-extrabold text-[#072F1F] font-mono">
                      {item.match_score ?? item.score}%
                    </td>
                    <td className="py-4 px-5">
                      <span
                        className={`spark-badge ${
                          qualified ? 'spark-badge-success' : 'spark-badge-warning'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            qualified ? 'bg-[#22C55E]' : 'bg-[#F97316]'
                          }`}
                        />
                        {item.status_label || item.status}
                      </span>
                    </td>
                    <td
                      className={`py-4 px-5 text-xs font-semibold ${
                        hasMissing ? 'text-[#B45309]' : 'text-[#15803D]'
                      }`}
                    >
                      {missingStr}
                    </td>
                    <td className="py-4 px-5 text-xs font-mono text-[#6C7E75]">
                      {item.created_at || item.date}
                    </td>
                  </tr>
                );
              })}
              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-xs text-[#6C7E75] font-medium">
                    {allRows.length === 0
                      ? 'Belum ada riwayat evaluasi kandidat di database.'
                      : 'Tidak ada data evaluasi yang cocok dengan filter pencarian.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3.5 border-t border-[#0B130F]/[0.06] flex items-center justify-between text-xs text-[#6C7E75] font-medium">
          <span>
            Menampilkan <strong className="text-[#0B130F]">{filteredRows.length}</strong> dari{' '}
            <strong className="text-[#0B130F]">{allRows.length}</strong> evaluasi
          </span>
          <span className="font-semibold text-[#072F1F]">Analitik HRD Talenta</span>
        </div>
      </div>
    </div>
  );
};
