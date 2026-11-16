import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid,
  Cell
} from 'recharts';
import { 
  Building2, 
  Users, 
  TrendingDown, 
  Award, 
  FileSpreadsheet, 
  Clock, 
  CheckCircle, 
  AlertTriangle 
} from 'lucide-react';

interface HRDAnalyticsViewProps {
  stats: any;
}

export const HRDAnalyticsView: React.FC<HRDAnalyticsViewProps> = ({ stats }) => {
  // Sample organizational gap distribution data
  const gapDistributionData = [
    { skill: 'Docker & K8s', gapCount: 14, category: 'DevOps' },
    { skill: 'Tableau / PBI', gapCount: 11, category: 'Data' },
    { skill: 'FastAPI / REST', gapCount: 9, category: 'Backend' },
    { skill: 'Machine Learning', gapCount: 8, category: 'AI' },
    { skill: 'TypeScript', gapCount: 7, category: 'Frontend' },
    { skill: 'Agile Scrum', gapCount: 5, category: 'Product' },
  ];

  const recentEvaluations = [
    { name: 'Andi Pratama', role: 'Backend Developer', score: 82.5, status: 'Qualified (82%)', gap: 'Redis, SQL', date: 'Hari ini' },
    { name: 'Salsabila Putri', role: 'Data Analyst', score: 85.0, status: 'Qualified (85%)', gap: 'Power BI', date: 'Kemarin' },
    { name: 'Budi Santoso', role: 'DevOps Engineer', score: 62.0, status: 'Need Upskilling (62%)', gap: 'Kubernetes, AWS', date: '14 Nov 2026' },
    { name: 'Jessica Tan', role: 'UI/UX Designer', score: 78.5, status: 'Qualified (78%)', gap: 'User Research', date: '12 Nov 2026' },
  ];

  return (
    <div className="space-y-6">
      {/* HR Executive Banner */}
      <div className="p-6 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 text-white border border-slate-700 shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold border border-emerald-500/30 mb-2">
            <Building2 className="w-3.5 h-3.5" />
            <span>Dasbor Eksekutif Learning & Development (HRD Mode)</span>
          </div>
          <h2 className="text-xl font-bold font-heading text-white">
            Matriks Celah Kompetensi Organisasi & Alokasi Pelatihan
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl">
            Tinjauan agregat tingkat kesiapan keahlian seluruh karyawan, perankingan prioritas modul kursus, dan audit pemenuhan standar posisi jabatan.
          </p>
        </div>

        <button 
          onClick={() => window.print()} 
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-sm flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
        >
          <FileSpreadsheet className="w-3.5 h-3.5" />
          <span>Cetak Laporan Gap Divisi</span>
        </button>
      </div>

      {/* HR Executive KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Karyawan Teranalisis</span>
            <Users className="w-4 h-4 text-sky-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-heading text-slate-900">48</span>
            <span className="text-xs text-emerald-600 font-semibold">+12 bulan ini</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Total berkas CV yang dievaluasi sistem</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Rata-rata Gap / Karyawan</span>
            <TrendingDown className="w-4 h-4 text-rose-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-heading text-rose-600">2.4</span>
            <span className="text-xs text-slate-500 font-medium">Keahlian</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Rata-rata celah keahlian per individu</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Kualifikasi Siap Promosi</span>
            <Award className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-heading text-emerald-700">76.8%</span>
            <span className="text-xs text-slate-500 font-medium">Kecocokan &ge;75%</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Kandidat memenuhi kualifikasi dasar</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Prioritas Pelatihan Utama</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-lg font-bold font-heading text-slate-900 truncate">DevOps & Cloud</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Celah keahlian terbanyak di divisi rekayasa</p>
        </div>
      </div>

      {/* Organizational Skill-Gap Bar Chart */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-subtle space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 font-heading">
              Distribusi Celah Keahlian Terbanyak di Organisasi (Skill-Gap Frequency)
            </h3>
            <p className="text-xs text-slate-500">
              Jumlah karyawan yang belum memenuhi kualifikasi keahlian spesifik pada jabatannya
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2.5 py-1 rounded">
            Audit Data: 48 Karyawan
          </span>
        </div>

        <div className="w-full h-64 pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={gapDistributionData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="skill" tick={{ fill: '#475569', fontSize: 11 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#1e293b',
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: '12px'
                }}
              />
              <Bar dataKey="gapCount" name="Karyawan yang Membutuhkan Pelatihan" radius={[6, 6, 0, 0]}>
                {gapDistributionData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={index === 0 ? '#dc2626' : index === 1 ? '#d97706' : '#0284c7'} 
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
            Riwayat Evaluasi Kompetensi Karyawan Terkini
          </h3>
          <span className="text-xs text-slate-500">Auto-logged by FastAPI</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-semibold">Nama Karyawan</th>
                <th className="py-3 px-4 font-semibold">Target Posisi</th>
                <th className="py-3 px-4 font-semibold">Skor Kecocokan</th>
                <th className="py-3 px-4 font-semibold">Status Kualifikasi</th>
                <th className="py-3 px-4 font-semibold">Missing Skills Terdeteksi</th>
                <th className="py-3 px-4 font-semibold">Waktu Uji</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentEvaluations.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-semibold text-slate-900">{item.name}</td>
                  <td className="py-3 px-4 text-slate-700">{item.role}</td>
                  <td className="py-3 px-4 font-mono font-bold text-emerald-700">{item.score}%</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium text-[11px]">
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-rose-600 font-medium">{item.gap}</td>
                  <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">{item.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
