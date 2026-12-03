import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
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
  const domains = [
    {
      category: 'Programming',
      keywords: ['Python', 'JavaScript', 'TypeScript', 'Java', 'Go', 'PHP', 'C++', 'C#'],
    },
    {
      category: 'Data & AI',
      keywords: [
        'SQL',
        'Tableau',
        'Power BI',
        'Pandas & NumPy',
        'Data Visualization',
        'Statistics',
        'Machine Learning',
        'Data Analysis',
      ],
    },
    {
      category: 'Backend & API',
      keywords: [
        'FastAPI',
        'Node.js',
        'Express.js',
        'Django',
        'Spring Boot',
        'REST API',
        'PostgreSQL',
        'MySQL',
        'Redis',
      ],
    },
    {
      category: 'DevOps & Cloud',
      keywords: ['Docker', 'Kubernetes', 'Linux', 'Git', 'CI/CD', 'AWS', 'Google Cloud Platform'],
    },
    {
      category: 'Product & UI',
      keywords: [
        'UI/UX Design',
        'Figma',
        'User Research',
        'Agile Scrum',
        'Product Management',
        'Software Testing & QA',
      ],
    },
  ];

  const chartData = domains.map((d) => {
    const roleReqCount = targetRoleSkills.filter((s) => d.keywords.includes(s)).length;
    const userMatchCount = userSkills.filter((s) => d.keywords.includes(s)).length;

    const roleScore = roleReqCount > 0 ? 100 : 20;
    let userScore = 20;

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

  const strongest = chartData.reduce((prev, curr) => (curr.Kandidat > prev.Kandidat ? curr : prev));
  const weakest = chartData.reduce((prev, curr) => (curr.Kandidat < prev.Kandidat ? curr : prev));

  return (
    <div className="spark-card p-6 sm:p-7 flex flex-col justify-between">
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div>
            <h4 className="text-[1.05rem] font-extrabold text-[#0B130F]">
              Radar Keselarasan Kompetensi
            </h4>
            <p className="text-xs text-[#6C7E75] mt-0.5">
              Perbandingan profil Anda terhadap standar{' '}
              <span className="font-bold text-[#072F1F]">{targetRoleTitle}</span>
            </p>
          </div>
        </div>

        <div className="w-full h-64 sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="74%" data={chartData}>
              <PolarGrid stroke="#E9EFEF" strokeDasharray="3 3" />
              <PolarAngleAxis
                dataKey="domain"
                tick={{ fill: '#0B130F', fontSize: 11, fontWeight: 700 }}
              />
              <PolarRadiusAxis
                angle={30}
                domain={[0, 100]}
                tick={{ fill: '#6C7E75', fontSize: 10 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#051C12',
                  borderColor: '#1A3E30',
                  borderRadius: '14px',
                  color: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: 600,
                }}
              />
              <Radar
                name={`Standar ${targetRoleTitle}`}
                dataKey="StandarJabatan"
                stroke="#879A91"
                fill="#E2E8DF"
                fillOpacity={0.45}
                strokeWidth={1.5}
              />
              <Radar
                name="Kualifikasi Anda"
                dataKey="Kandidat"
                stroke="#072F1F"
                fill="#B4F105"
                fillOpacity={0.48}
                strokeWidth={2.4}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Spark Legend Pill Box */}
      <div className="mt-3 space-y-3">
        <div className="flex items-center justify-between bg-[#F4F6F5] px-4 py-2.5 rounded-[14px] text-xs font-bold">
          <span className="inline-flex items-center gap-2 text-[#072F1F]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#B4F105] ring-2 ring-[#072F1F]" />
            Profil Anda
          </span>
          <span className="inline-flex items-center gap-2 text-[#6C7E75]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#879A91]" />
            Standar Posisi
          </span>
        </div>

        <div className="flex items-center justify-between text-xs text-[#6C7E75] pt-1">
          <span>
            Terkuat: <strong className="text-[#072F1F]">{strongest.domain}</strong>
          </span>
          <span>
            Prioritas Belajar: <strong className="text-[#EF4444]">{weakest.domain}</strong>
          </span>
        </div>
      </div>
    </div>
  );
};
