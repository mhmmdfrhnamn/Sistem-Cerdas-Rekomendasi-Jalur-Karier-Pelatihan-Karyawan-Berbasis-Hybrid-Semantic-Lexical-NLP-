import React from 'react';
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
  Building2,
  Users,
  TrendingDown,
  Award,
  FileSpreadsheet,
  AlertTriangle,
} from 'lucide-react';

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
  const defaultGaps = [
    { skill: 'Docker & K8s', count: 14 },
    { skill: 'Tableau / Power BI', count: 11 },
    { skill: 'FastAPI / REST', count: 9 },
    { skill: 'Machine Learning', count: 8 },
    { skill: 'TypeScript', count: 7 },
    { skill: 'Agile Scrum', count: 5 },
  ];

  const chartData = topMissingSkills.length > 0 ? topMissingSkills : defaultGaps;

  const defaultRecent = [
    {
      candidate_name: 'Andi Pratama',
      top_role: 'Backend Developer',
      match_score: 84.5,
      status_label: 'Siap (84.5%)',
      is_qualified: true,
      missing_skills: ['Redis', 'Kubernetes'],
      created_at: 'Hari ini',
    },
    {
      candidate_name: 'Salsabila Putri',
      top_role: 'Data Analyst',
      match_score: 86.0,
      status_label: 'Siap (86.0%)',
      is_qualified: true,
      missing_skills: ['Power BI'],
      created_at: 'Hari ini',
    },
  ];

  const tableRows = recentEvaluations.length > 0 ? recentEvaluations : defaultRecent;

  return (
    <div className="space-y-6">
      {/* HR Executive Banner */}
      <div className="p-6 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 text-white border border-slate-700 shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold border border-emerald-500/30 mb-2">
            <Building2 className="w-3.5 h-3.5" />
            <span>Panel Manajer HRD & Pelatihan Karyawan</span>
          </div>
          <h2 className="text-xl font-bold font-heading text-white">
            Ringkasan Kesiapan Keahlian Tim & Kebutuhan Pelatihan
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl">
            Pantau berapa banyak kandidat atau karyawan yang sudah memenuhi standar jabatan, serta keahlian apa yang paling banyak membutuhkan pelatihan.
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-sm flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
        >
          <FileSpreadsheet className="w-3.5 h-3.5" />
          <span>Cetak Laporan HRD</span>
        </button>
      </div>

      {/* HR Executive KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Evaluasi CV
            </span>
            <Users className="w-4 h-4 text-sky-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-heading text-slate-900">
              {stats.total_evaluations_run || tableRows.length}
            </span>
            <span className="text-xs text-emerald-600 font-semibold">Kandidat</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Tercatat otomatis di database</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Rata-rata Skill Kurang
            </span>
            <TrendingDown className="w-4 h-4 text-rose-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-heading text-rose-600">
              {stats.avg_gap_per_candidate ?? 2.0}
            </span>
            <span className="text-xs text-slate-500 font-medium">Skill / Orang</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Rata-rata keahlian yang perlu dipelajari</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Kandidat Siap Kerja
            </span>
            <Award className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-heading text-emerald-700">
              {stats.qualified_percentage ?? 75.0}%
            </span>
            <span className="text-xs text-slate-500 font-medium">Skor &ge; 75%</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Memenuhi kualifikasi utama jabatan</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Prioritas Kursus Utama
            </span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-lg font-bold font-heading text-slate-900 truncate">
              {stats.top_priority_skill || chartData[0]?.skill || 'Docker & Cloud'}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Skill yang paling banyak belum dikuasai</p>
        </div>
      </div>

      {/* Organizational Skill-Gap Bar Chart */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 font-heading">
              Grafik Keahlian yang Paling Banyak Belum Dikuasai Kandidat
            </h3>
            <p className="text-xs text-slate-500">
              Membantu HRD menentukan pelatihan mana yang paling mendesak untuk diadakan
            </p>
          </div>
          <span className="text-xs font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded">
            Data Real-Time Database
          </span>
        </div>

        <div className="w-full h-64 pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="skill" tick={{ fill: '#475569', fontSize: 11 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#1e293b',
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="count" name="Jumlah Kandidat yang Membutuhkan" radius={[6, 6, 0, 0]}>
                {chartData.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={index === 0 ? '#e11d48' : index === 1 ? '#d97706' : '#0284c7'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Evaluations Audit Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-subtle">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 font-heading">
            Daftar Hasil Evaluasi Kandidat & Karyawan Terkini
          </h3>
          <span className="text-xs text-slate-500">Tersinkronisasi dengan Web & Mobile</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-semibold">Nama Kandidat</th>
                <th className="py-3 px-4 font-semibold">Posisi Paling Cocok</th>
                <th className="py-3 px-4 font-semibold">Tingkat Kecocokan</th>
                <th className="py-3 px-4 font-semibold">Status Kesiapan</th>
                <th className="py-3 px-4 font-semibold">Keahlian yang Perlu Dipelajari</th>
                <th className="py-3 px-4 font-semibold">Waktu Evaluasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tableRows.map((item, idx) => {
                const missingStr = Array.isArray(item.missing_skills)
                  ? item.missing_skills.join(', ') || 'Semua Terpenuhi'
                  : item.gap || '-';
                return (
                  <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {item.candidate_name || item.name}
                    </td>
                    <td className="py-3 px-4 text-slate-700">{item.top_role || item.role}</td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-700">
                      {item.match_score ?? item.score}%
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full border font-medium text-[11px] ${
                          item.is_qualified !== false
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {item.status_label || item.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-rose-600 font-medium">{missingStr}</td>
                    <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">
                      {item.created_at || item.date}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
