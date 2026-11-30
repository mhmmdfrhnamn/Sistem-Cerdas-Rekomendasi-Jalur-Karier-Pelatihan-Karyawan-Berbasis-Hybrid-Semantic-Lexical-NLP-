import React, { useState } from 'react';
import { Sliders, Calculator, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';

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
      sub: 'Fleksibel (Potensi)',
      value: 0.35,
      isActive: alphaWeight <= 0.45,
    },
    {
      label: 'Seimbang (Disarankan)',
      sub: 'Skill + Pengalaman',
      value: 0.6,
      isActive: alphaWeight > 0.45 && alphaWeight < 0.75,
    },
    {
      label: 'Syarat Teknis Ketat',
      sub: 'Wajib Sesuai Skill',
      value: 0.85,
      isActive: alphaWeight >= 0.75,
    },
  ];

  const getFriendlyExplanation = (alpha: number) => {
    if (alpha >= 0.75) {
      return 'Mode Syarat Teknis Ketat: Sistem mengutamakan kelengkapan daftar keahlian wajib di atas kertas. Cocok untuk seleksi posisi spesialis atau senior.';
    } else if (alpha <= 0.45) {
      return 'Mode Fokus Pengalaman: Sistem lebih fleksibel melihat kemiripan pengalaman dan bidang kerja meskipun ada beberapa nama keahlian yang belum tertulis persis.';
    }
    return 'Mode Seimbang (Disarankan): Menggabungkan kecocokan keahlian wajib (60%) dan relevansi konteks pengalaman kerja (40%) secara ideal.';
  };

  return (
    <div className="bg-slate-900 text-slate-100 p-5 rounded-xl border border-slate-800 shadow-card space-y-4">
      {/* Friendly Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold font-heading text-white uppercase tracking-wider">
              Atur Gaya Pencocokan Karier
            </h4>
            <p className="text-[11px] text-slate-400">
              Sesuaikan cara sistem menilai kecocokan Anda untuk posisi <strong>{roleTitle}</strong>
            </p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[10px] text-slate-400 uppercase block">Skor Saat Ini</span>
          <span className="text-lg font-bold font-heading text-emerald-400">{dynamicScore}% Cocok</span>
        </div>
      </div>

      {/* 3 Friendly Mode Buttons (Zero-Learning-Curve UX) */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-slate-300">
          Pilih Prioritas Penilaian:
        </div>
        <div className="grid grid-cols-3 gap-2">
          {presetModes.map((m) => (
            <button
              key={m.label}
              type="button"
              onClick={() => onAlphaChange(m.value)}
              className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                m.isActive
                  ? 'bg-sky-500/20 border-sky-400 text-white shadow-sm'
                  : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <div className="text-xs font-bold leading-tight">{m.label}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">{m.sub}</div>
            </button>
          ))}
        </div>

        <p className="text-[11px] text-slate-300 bg-slate-800/60 p-3 rounded-lg border border-slate-800 leading-relaxed">
          {getFriendlyExplanation(alphaWeight)}
        </p>
      </div>

      {/* Visual Score Breakdown Progress Bars */}
      <div className="space-y-2.5 pt-1">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-300">Kecocokan Keahlian Wajib</span>
            <span className="font-bold text-emerald-400">{lexicalScore}%</span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all"
              style={{ width: `${Math.min(100, lexicalScore)}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-300">Kecocokan Konteks Pengalaman</span>
            <span className="font-bold text-sky-400">{semanticScore}%</span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-sky-400 rounded-full transition-all"
              style={{ width: `${Math.min(100, semanticScore)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Collapsible Technical AI Formula (Hidden by default so new users aren't overwhelmed) */}
      <div className="pt-2 border-t border-slate-800">
        <button
          type="button"
          onClick={() => setShowMathDetail(!showMathDetail)}
          className="w-full flex items-center justify-between text-[11px] text-sky-400 hover:text-sky-300 font-medium cursor-pointer"
        >
          <span className="flex items-center gap-1.5">
            <Calculator className="w-3.5 h-3.5" />
            <span>Lihat Cara AI Menghitung Skor Ini (Rincian Rumus & Slider Halus)</span>
          </span>
          {showMathDetail ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showMathDetail && (
          <div className="mt-3 space-y-3 bg-slate-950/80 rounded-lg p-3.5 border border-slate-800 text-xs">
            <div className="font-mono space-y-1">
              <div className="text-[11px] text-slate-400">
                Rumus Hybrid: Skor = (α × Skill_Wajib) + ((1 - α) × Konteks_Pengalaman)
              </div>
              <div className="text-sky-300 font-semibold">
                {dynamicScore}% = ({alphaWeight.toFixed(2)} × {lexicalScore}%) + (
                {(1 - alphaWeight).toFixed(2)} × {semanticScore}%)
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>Atur Slider Bobot Teknis (α):</span>
                <span className="font-mono text-sky-400 font-bold">
                  {Math.round(alphaWeight * 100)}% Skill / {Math.round((1 - alphaWeight) * 100)}% Konteks
                </span>
              </div>
              <input
                type="range"
                min="0.2"
                max="0.9"
                step="0.05"
                value={alphaWeight}
                onChange={(e) => onAlphaChange(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-sky-400"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
