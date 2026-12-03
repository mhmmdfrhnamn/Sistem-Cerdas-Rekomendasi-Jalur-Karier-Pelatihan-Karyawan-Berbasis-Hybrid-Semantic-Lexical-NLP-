import React, { useState } from 'react';
import { Sliders, Calculator, ChevronDown, ChevronUp } from 'lucide-react';
import { SparkAsterisk } from '../common/SparkDecor';

interface ExplainableScoreCardProps {
  alphaWeight: number;
  onAlphaChange: (newAlpha: number) => void;
  lexicalScore: number;
  semanticScore: number;
  overallScore: number;
  roleTitle: string;
}

export const ExplainableScoreCard: React.FC<ExplainableScoreCardProps> = ({
  alphaWeight,
  onAlphaChange,
  lexicalScore,
  semanticScore,
  roleTitle,
}) => {
  const [showMathDetail, setShowMathDetail] = useState(false);

  const dynamicScore = Number(
    (alphaWeight * lexicalScore + (1 - alphaWeight) * semanticScore).toFixed(1)
  );

  const presetModes = [
    {
      label: 'Fokus Pengalaman',
      sub: 'Fleksibel (α = 0.35)',
      value: 0.35,
      isActive: alphaWeight <= 0.45,
    },
    {
      label: 'Seimbang',
      sub: 'Disarankan (α = 0.60)',
      value: 0.6,
      isActive: alphaWeight > 0.45 && alphaWeight < 0.75,
    },
    {
      label: 'Syarat Ketat',
      sub: 'Wajib Skill (α = 0.85)',
      value: 0.85,
      isActive: alphaWeight >= 0.75,
    },
  ];

  const getFriendlyExplanation = (alpha: number) => {
    if (alpha >= 0.75) {
      return 'Mode Syarat Teknis Ketat: Sistem memprioritaskan kelengkapan daftar keahlian wajib di atas kertas. Ideal untuk seleksi posisi spesialis atau senior.';
    }
    if (alpha <= 0.45) {
      return 'Mode Fokus Pengalaman: Sistem lebih fleksibel menilai kemiripan konteks pengalaman kerja meskipun beberapa istilah skill belum tertulis persis.';
    }
    return 'Mode Seimbang (Disarankan): Menggabungkan kecocokan keahlian wajib (60%) dan relevansi pengalaman kerja (40%) secara proporsional.';
  };

  return (
    <div className="spark-hero-card p-6 sm:p-7 flex flex-col justify-between space-y-5">
      <SparkAsterisk className="w-32 h-32 absolute -top-8 -right-8 opacity-15 pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[12px] bg-[#1A3E30] text-[#B4F105] flex items-center justify-center flex-shrink-0">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-[1rem] font-extrabold text-white">
              Gaya Pencocokan Hybrid AI
            </h4>
            <p className="text-xs text-[#879A91] mt-0.5">
              Kalibrasi bobot untuk <strong className="text-white">{roleTitle}</strong>
            </p>
          </div>
        </div>

        <div className="sm:text-right">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#879A91] block">
            Skor Hibrida
          </span>
          <span className="text-2xl font-extrabold text-[#B4F105] tracking-tight">
            {dynamicScore}%
          </span>
        </div>
      </div>

      {/* 3 Friendly Mode Pills */}
      <div className="relative z-10 space-y-3">
        <div className="text-xs font-bold text-[#879A91] uppercase tracking-wider">
          Pilih Prioritas Penilaian
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {presetModes.map((m) => (
            <button
              key={m.label}
              type="button"
              onClick={() => onAlphaChange(m.value)}
              className={`p-3 rounded-[14px] border text-left transition-all cursor-pointer ${
                m.isActive
                  ? 'bg-[#B4F105] border-[#B4F105] text-[#051C12] shadow-spark-lime'
                  : 'bg-[#051C12]/60 border-white/10 text-white hover:bg-[#1A3E30]'
              }`}
            >
              <div className="text-xs font-extrabold leading-tight">{m.label}</div>
              <div
                className={`text-[10px] mt-1 font-semibold ${
                  m.isActive ? 'text-[#072F1F]/80' : 'text-[#879A91]'
                }`}
              >
                {m.sub}
              </div>
            </button>
          ))}
        </div>

        <p className="text-xs text-white/85 bg-[#051C12]/60 p-3.5 rounded-[14px] border border-white/10 leading-relaxed">
          {getFriendlyExplanation(alphaWeight)}
        </p>
      </div>

      {/* Score Breakdown Bars */}
      <div className="relative z-10 space-y-3.5">
        <div>
          <div className="flex justify-between text-xs font-bold mb-1.5">
            <span className="text-white/90">Kecocokan Keahlian Wajib (Leksikal)</span>
            <span className="text-[#B4F105]">{lexicalScore}%</span>
          </div>
          <div className="w-full h-2.5 bg-[#051C12] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#B4F105] rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, lexicalScore)}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs font-bold mb-1.5">
            <span className="text-white/90">Kemiripan Konteks Pengalaman (Semantik)</span>
            <span className="text-[#22C55E]">{semanticScore}%</span>
          </div>
          <div className="w-full h-2.5 bg-[#051C12] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#22C55E] rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, semanticScore)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Collapsible Formula Detail */}
      <div className="relative z-10 pt-3 border-t border-white/10">
        <button
          type="button"
          onClick={() => setShowMathDetail(!showMathDetail)}
          className="w-full flex items-center justify-between text-xs font-bold text-[#B4F105] hover:text-white transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Calculator className="w-4 h-4" />
            <span>Lihat Cara AI Menghitung Skor Ini (Explainable AI)</span>
          </span>
          {showMathDetail ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showMathDetail && (
          <div className="mt-3.5 space-y-3 bg-[#051C12] rounded-[14px] p-4 border border-white/10 text-xs">
            <div className="font-mono space-y-1">
              <div className="text-[11px] text-[#879A91]">
                S_final = (α × S_lexical) + ((1 - α) × S_semantic)
              </div>
              <div className="text-[#B4F105] font-bold">
                {dynamicScore}% = ({alphaWeight.toFixed(2)} × {lexicalScore}%) + (
                {(1 - alphaWeight).toFixed(2)} × {semanticScore}%)
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] text-[#879A91]">
                <span>Slider Kalibrasi Halus (α):</span>
                <span className="font-mono text-white font-bold">
                  {Math.round(alphaWeight * 100)}% Leksikal / {Math.round((1 - alphaWeight) * 100)}% Semantik
                </span>
              </div>
              <input
                type="range"
                min="0.2"
                max="0.9"
                step="0.05"
                value={alphaWeight}
                onChange={(e) => onAlphaChange(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-[#1A3E30] rounded-lg appearance-none cursor-pointer accent-[#B4F105]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
