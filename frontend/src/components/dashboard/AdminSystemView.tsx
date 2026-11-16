import React, { useState } from 'react';
import { 
  Cpu, 
  Database, 
  Activity, 
  ShieldCheck, 
  Layers, 
  Search, 
  CheckCircle2, 
  Clock,
  Terminal
} from 'lucide-react';

interface AdminSystemViewProps {
  stats: any;
}

export const AdminSystemView: React.FC<AdminSystemViewProps> = ({ stats }) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Sample taxonomy entries for administrator inspection
  const sampleTaxonomies = [
    { canonical: 'Python', category: 'Programming Languages', aliases: ['python', 'py', 'python3'] },
    { canonical: 'FastAPI', category: 'Backend Development', aliases: ['fastapi', 'fast api', 'uvicorn'] },
    { canonical: 'SQL', category: 'Database & Query', aliases: ['sql', 'structured query language', 'pl/sql'] },
    { canonical: 'Tableau', category: 'Data Science & AI', aliases: ['tableau', 'tableau desktop'] },
    { canonical: 'Docker', category: 'DevOps & Cloud', aliases: ['docker', 'containerization', 'docker-compose'] },
    { canonical: 'Kubernetes', category: 'DevOps & Cloud', aliases: ['kubernetes', 'k8s'] },
    { canonical: 'Machine Learning', category: 'Data Science & AI', aliases: ['machine learning', 'ml', 'pembelajaran mesin'] },
    { canonical: 'UI/UX Design', category: 'Design & Product', aliases: ['ui/ux', 'ui design', 'ux design'] },
    { canonical: 'Agile Scrum', category: 'Product & Management', aliases: ['scrum', 'agile', 'sprint planning', 'jira'] },
  ];

  const filteredTax = sampleTaxonomies.filter(t => 
    !searchTerm || 
    t.canonical.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Admin Control Banner */}
      <div className="p-6 rounded-xl bg-slate-900 text-white border border-slate-800 shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[11px] font-semibold border border-purple-500/30 mb-2">
            <Terminal className="w-3.5 h-3.5" />
            <span>Panel Arsitektur & Infrastruktur AI (Admin Mode)</span>
          </div>
          <h2 className="text-xl font-bold font-heading text-white">
            Pemantauan Kesehatan Model & Kamus Taksonomi NLP
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl">
            Audit status latensi pipeline inferensi, skema database relasional SQLite, dan aturan sinonim ekspresi reguler.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs font-mono text-emerald-400 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Engine: Healthy (0.006s)
          </span>
        </div>
      </div>

      {/* System Health Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Model Transformer</span>
            <Cpu className="w-4 h-4 text-purple-600" />
          </div>
          <div className="mt-3">
            <div className="text-sm font-bold font-heading text-slate-900">all-MiniLM-L6-v2</div>
            <div className="text-xs font-mono text-slate-500 mt-0.5">384 Dimensions (CPU Mode)</div>
          </div>
          <p className="mt-2 text-[11px] text-emerald-700 font-medium">✓ Cache Memori Siap</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Kecepatan Inferensi</span>
            <Activity className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-heading text-slate-900">0.006s</span>
            <span className="text-xs text-emerald-600 font-semibold">&le; 0.05s target</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Total latensi per 1 berkas resume</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Basis Data Relasional</span>
            <Database className="w-4 h-4 text-sky-600" />
          </div>
          <div className="mt-3">
            <div className="text-sm font-bold font-heading text-slate-900">SQLite (SQLAlchemy 2.0)</div>
            <div className="text-xs font-mono text-slate-500 mt-0.5">career_ai.db (5 Tabel Aktif)</div>
          </div>
          <p className="mt-2 text-[11px] text-slate-400">Ready for PostgreSQL migration</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Privasi & Kepatuhan</span>
            <ShieldCheck className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-3">
            <div className="text-sm font-bold font-heading text-slate-900">Zero-Retention Policy</div>
            <div className="text-xs text-slate-500 mt-0.5">Auto-delete temp PDF buffer</div>
          </div>
          <p className="mt-2 text-[11px] text-emerald-700 font-medium">✓ Sensor PII Teruji</p>
        </div>
      </div>

      {/* Taxonomy Browser */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-subtle space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 font-heading">
              Kamus Taksonomi Keahlian NLP ({stats.total_taxonomy_terms || 51} Istilah)
            </h3>
            <p className="text-xs text-slate-500">
              Daftar istilah kanonikal dan alias variasi penulisan yang digunakan regex parser
            </p>
          </div>

          <div className="w-full sm:w-64">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari istilah taksonomi..."
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs outline-none focus:border-sky-500"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {filteredTax.map((t, idx) => (
            <div key={idx} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/60">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 font-heading">{t.canonical}</span>
                <span className="text-[10px] text-slate-500 px-1.5 py-0.5 rounded bg-slate-200/70">{t.category}</span>
              </div>
              <div className="mt-2 text-[11px] text-slate-500">
                <span>Alias Normalisasi:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {t.aliases.map((a) => (
                    <span key={a} className="font-mono text-[10px] bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-700">
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
