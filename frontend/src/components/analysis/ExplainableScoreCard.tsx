import React from 'react';
import { Sliders, Calculator, Info, ShieldCheck, Sparkles } from 'lucide-react';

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
  overallScore,
  roleTitle,
}) => {
  // Recalculate dynamic preview based on slider
  const dynamicScore = Number(
    ((alphaWeight * lexicalScore) + ((1 - alphaWeight) * semanticScore)).toFixed(1)
  );

  const getWeightInterpretation = (alpha: number) => {
    if (alpha >= 0.75) {
      return {
        label: 'Mode Ketat (Strict Qualification)',
        desc: 'Sistem sangat mengutamakan kepastian kepemilikan skill teknis konkret di atas kertas. Cocok untuk posisi senior.',
        badgeColor: 'bg-purple-50 text-purple-700 border-purple-200'
      };
    } else if (alpha <= 0.45) {
      return {
        label: 'Mode Fleksibel / Potensial',
        desc: 'Sistem memprioritaskan kemiripan semantik dan konteks kalimat profil. Menilai kecocokan transferrable skills.',
        badgeColor: 'bg-amber-50 text-amber-700 border-amber-200'
      };
    }
    return {
      label: 'Mode Seimbang (Standard Hybrid)',
      desc: 'Keseimbangan ideal antara pembuktian leksikal (60%) dan keselarasan semantik Sentence-Transformers (40%).',
      badgeColor: 'bg-sky-50 text-sky-700 border-sky-200'
    };
  };

  const mode = getWeightInterpretation(alphaWeight);

  return (
    <div className="bg-slate-900 text-slate-100 p-5 rounded-xl border border-slate-800 shadow-card space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center">
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold font-heading text-white uppercase tracking-wider">
              Explainable AI (XAI) & Parameter Tuning
            </h4>
            <p className="text-[11px] text-slate-400">
              Audit transparansi matematis perhitungan skor kecocokan terhadap posisi <strong>{roleTitle}</strong>
            </p>
          </div>
        </div>

        <div className={`text-[11px] px-2.5 py-1 rounded-full font-medium border ${mode.badgeColor}`}>
          {mode.label}
        </div>
      </div>

      {/* Mathematical Formula Audit */}
      <div className="bg-slate-950/80 rounded-lg p-3.5 border border-slate-800 font-mono text-xs space-y-2">
        <div className="flex items-center justify-between text-slate-400 text-[11px]">
          <span>Formulasi Hibrida:</span>
          <span className="text-slate-500">S_total = (α × S_leksikal) + ((1 - α) × S_semantik)</span>
        </div>
        
        <div className="text-sky-300 font-semibold text-xs sm:text-sm pt-1">
          {dynamicScore}% = ({alphaWeight.toFixed(2)} × {lexicalScore}%) + ({(1 - alphaWeight).toFixed(2)} × {semanticScore}%)
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80 text-[11px]">
          <div>
            <span className="text-slate-400">Komponen Leksikal:</span>
            <div className="font-semibold text-emerald-400">{(alphaWeight * lexicalScore).toFixed(1)}% kontribusi</div>
          </div>
          <div>
            <span className="text-slate-400">Komponen Semantik:</span>
            <div className="font-semibold text-sky-400">{((1 - alphaWeight) * semanticScore).toFixed(1)}% kontribusi</div>
          </div>
        </div>
      </div>

      {/* Interactive Alpha Slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-medium">
          <span className="flex items-center gap-1.5 text-slate-300">
            <Sliders className="w-3.5 h-3.5 text-sky-400" />
            Tuning Bobot Leksikal (α): <strong>{Math.round(alphaWeight * 100)}% Leksikal / {Math.round((1 - alphaWeight) * 100)}% Semantik</strong>
          </span>
          <span className="font-mono text-sky-400 font-bold">{alphaWeight.toFixed(2)}</span>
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

        <div className="flex justify-between text-[10px] text-slate-500 font-mono">
          <span>0.20 (Semantik Dominan)</span>
          <span>0.60 (Standar Rekomendasi)</span>
          <span>0.90 (Leksikal Eksak)</span>
        </div>

        <p className="text-[11px] text-slate-400 italic pt-1">
          {mode.desc}
        </p>
      </div>
    </div>
  );
};
