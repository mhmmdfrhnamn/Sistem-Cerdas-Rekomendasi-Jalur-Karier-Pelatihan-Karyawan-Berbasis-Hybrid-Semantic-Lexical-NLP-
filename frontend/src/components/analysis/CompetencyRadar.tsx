import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
  Tooltip
} from 'recharts';

interface CompetencyRadarProps {
  userSkills: string[];
  targetRoleTitle: string;
  targetRoleSkills: string[];
}

export const CompetencyRadar: React.FC<CompetencyRadarProps> = ({
  userSkills,
  targetRoleTitle,
  targetRoleSkills,
}) => {
  // Domain Categories to evaluate multidimensional competency
  const domains = [
    {
      category: 'Programming & Logic',
      keywords: ['Python', 'JavaScript', 'TypeScript', 'Java', 'Go', 'PHP', 'C++', 'C#']
    },
    {
      category: 'Data & Analytics',
      keywords: ['SQL', 'Tableau', 'Power BI', 'Pandas & NumPy', 'Data Visualization', 'Statistics', 'Machine Learning', 'Data Analysis']
    },
    {
      category: 'Backend & System',
      keywords: ['FastAPI', 'Node.js', 'Express.js', 'Django', 'Spring Boot', 'REST API', 'PostgreSQL', 'MySQL', 'Redis']
    },
    {
      category: 'DevOps & Cloud',
      keywords: ['Docker', 'Kubernetes', 'Linux', 'Git', 'CI/CD', 'AWS', 'Google Cloud Platform']
    },
    {
      category: 'Design & Product',
      keywords: ['UI/UX Design', 'Figma', 'User Research', 'Agile Scrum', 'Product Management', 'Software Testing & QA']
    }
  ];

  // Calculate percentage capability per domain for both User and Target Role
  const chartData = domains.map((d) => {
    // How many skills does the target role require in this domain?
    const roleReqCount = targetRoleSkills.filter(s => d.keywords.includes(s)).length;
    // How many skills does user have in this domain?
    const userMatchCount = userSkills.filter(s => d.keywords.includes(s)).length;

    // Calculate score 0 - 100
    const roleScore = roleReqCount > 0 ? 100 : 20; // baseline expectation
    let userScore = 20; // default baseline

    if (roleReqCount > 0) {
      userScore = Math.min(100, Math.round((userMatchCount / roleReqCount) * 100));
    } else if (userMatchCount > 0) {
      userScore = Math.min(100, userMatchCount * 40);
    }

    return {
      domain: d.category,
      Kandidat: userScore,
      StandarJabatan: roleScore,
      fullMark: 100,
    };
  });

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-subtle">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
        <div>
          <h4 className="text-xs font-bold font-heading text-slate-900 uppercase tracking-wider">
            Radar Keselarasan Kompetensi (Competency Matrix)
          </h4>
          <p className="text-[11px] text-slate-500">
            Perbandingan dimensi kapabilitas kandidat terhadap standar <span className="font-semibold text-slate-800">{targetRoleTitle}</span>
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px]">
          <span className="flex items-center gap-1.5 text-sky-700 font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500"></span>
            Profil Anda
          </span>
          <span className="flex items-center gap-1.5 text-slate-400 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-300"></span>
            Standar Posisi
          </span>
        </div>
      </div>

      <div className="w-full h-64 sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="75%" data={chartData}>
            <PolarGrid stroke="#e2e8f0" strokeDasharray="3 3" />
            <PolarAngleAxis 
              dataKey="domain" 
              tick={{ fill: '#475569', fontSize: 11, fontWeight: 500 }} 
            />
            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#0f172a', 
                borderColor: '#1e293b', 
                borderRadius: '8px', 
                color: '#fff', 
                fontSize: '11px' 
              }} 
            />
            {/* Target Role Baseline */}
            <Radar
              name={`Standar ${targetRoleTitle}`}
              dataKey="StandarJabatan"
              stroke="#94a3b8"
              fill="#cbd5e1"
              fillOpacity={0.25}
            />
            {/* User Candidate Capability */}
            <Radar
              name="Kualifikasi Anda"
              dataKey="Kandidat"
              stroke="#0284c7"
              fill="#0284c7"
              fillOpacity={0.45}
              strokeWidth={2}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <span>Dimensi Terkuat: <strong className="text-emerald-700 font-semibold">
          {chartData.reduce((prev, curr) => curr.Kandidat > prev.Kandidat ? curr : prev).domain}
        </strong></span>
        <span>Target Upskilling: <strong className="text-rose-600 font-semibold">
          {chartData.reduce((prev, curr) => curr.Kandidat < prev.Kandidat ? curr : prev).domain}
        </strong></span>
      </div>
    </div>
  );
};
