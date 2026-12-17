import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../models/talenta_models.dart';

/// Kartu tunggal rekomendasi karier Top-3 lengkap dengan skor lexical/semantic & skill gap.
class RecommendationCard extends StatelessWidget {
  final int index;
  final RoleRecommendationModel recommendation;
  final double alphaWeight;
  final bool showAiFormula;
  final VoidCallback onToggleAiFormula;
  final void Function(String skill) onLearnMissingSkill;

  const RecommendationCard({
    super.key,
    required this.index,
    required this.recommendation,
    required this.alphaWeight,
    required this.showAiFormula,
    required this.onToggleAiFormula,
    required this.onLearnMissingSkill,
  });

  Widget _scoreProgressBar({
    required String label,
    required double pct,
    required Color color,
  }) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(label, style: const TextStyle(fontSize: 11, color: TalentaTheme.slate600)),
            Text(
              '$pct%',
              style: TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: color),
            ),
          ],
        ),
        const SizedBox(height: 4),
        ClipRRect(
          borderRadius: BorderRadius.circular(6),
          child: LinearProgressIndicator(
            value: (pct / 100).clamp(0.0, 1.0),
            minHeight: 6,
            backgroundColor: TalentaTheme.slate100,
            valueColor: AlwaysStoppedAnimation<Color>(color),
          ),
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    final rec = recommendation;
    final isTop = index == 0;

    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: TalentaTheme.buildCard(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 18),
        borderColor: isTop ? TalentaTheme.forestMedium.withAlpha(70) : TalentaTheme.dividerSoft,
        borderWidth: isTop ? 1.4 : 1.0,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  width: 48,
                  height: 48,
                  decoration: BoxDecoration(
                    color: isTop ? TalentaTheme.forestMedium : TalentaTheme.softTint,
                    shape: BoxShape.circle,
                  ),
                  alignment: Alignment.center,
                  child: Text(
                    '${rec.overallMatchPercentage.round()}%',
                    style: TextStyle(
                      color: isTop ? TalentaTheme.limeAccent : TalentaTheme.forestMedium,
                      fontWeight: FontWeight.w800,
                      fontSize: 13.5,
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        rec.roleTitle,
                        style: const TextStyle(
                          fontSize: 15.5,
                          fontWeight: FontWeight.w800,
                          color: TalentaTheme.forestDark,
                        ),
                      ),
                      const SizedBox(height: 3),
                      Text(
                        '${rec.careerLevel} • ${rec.division}',
                        style: const TextStyle(
                          fontSize: 12,
                          color: TalentaTheme.textMuted,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 8),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                  decoration: BoxDecoration(
                    color: isTop ? TalentaTheme.emeraldBg : TalentaTheme.softSurface,
                    borderRadius: BorderRadius.circular(100),
                  ),
                  child: Text(
                    '#${index + 1} ${isTop ? "Terbaik" : "Opsi"}',
                    style: TextStyle(
                      color: isTop ? TalentaTheme.emeraldMatch : TalentaTheme.textMuted,
                      fontSize: 10.5,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                ),
              ],
            ),
            const Padding(
              padding: EdgeInsets.symmetric(vertical: 14),
              child: Divider(height: 1, color: TalentaTheme.dividerSoft),
            ),
            Text(
              rec.description,
              style: const TextStyle(
                fontSize: 11.5,
                color: TalentaTheme.slate600,
                height: 1.4,
              ),
            ),
            const SizedBox(height: 12),
            _scoreProgressBar(
              label: 'Kecocokan Keahlian Wajib',
              pct: rec.lexicalMatchPercentage,
              color: TalentaTheme.emeraldMatch,
            ),
            const SizedBox(height: 6),
            _scoreProgressBar(
              label: 'Kecocokan Konteks Pengalaman',
              pct: rec.semanticMatchPercentage,
              color: TalentaTheme.skyPrimary,
            ),
            const Divider(height: 22),

            Text(
              '✅ Keahlian yang Sudah Anda Miliki (${rec.matchedSkills.length}):',
              style: const TextStyle(
                fontSize: 11.5,
                fontWeight: FontWeight.w700,
                color: TalentaTheme.emeraldMatch,
              ),
            ),
            const SizedBox(height: 6),
            Wrap(
              spacing: 6,
              runSpacing: 6,
              children: rec.matchedSkills
                  .map(
                    (s) => Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(
                        color: TalentaTheme.emeraldBg,
                        borderRadius: BorderRadius.circular(6),
                        border: Border.all(color: TalentaTheme.emeraldBorder),
                      ),
                      child: Text(
                        '✓ $s',
                        style: const TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w600,
                          color: TalentaTheme.emeraldMatch,
                        ),
                      ),
                    ),
                  )
                  .toList(),
            ),
            const SizedBox(height: 12),

            Text(
              '🎯 Keahlian yang Perlu Dipelajari (${rec.missingSkills.length}):',
              style: const TextStyle(
                fontSize: 11.5,
                fontWeight: FontWeight.w700,
                color: TalentaTheme.roseGap,
              ),
            ),
            const SizedBox(height: 6),
            rec.missingSkills.isEmpty
                ? const Text(
                    'Semua keahlian wajib sudah Anda kuasai!',
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      color: TalentaTheme.emeraldMatch,
                    ),
                  )
                : Wrap(
                    spacing: 6,
                    runSpacing: 6,
                    children: rec.missingSkills
                        .map(
                          (s) => InkWell(
                            onTap: () => onLearnMissingSkill(s),
                            child: Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 8,
                                vertical: 4,
                              ),
                              decoration: BoxDecoration(
                                color: TalentaTheme.roseBg,
                                borderRadius: BorderRadius.circular(6),
                                border: Border.all(color: TalentaTheme.roseBorder),
                              ),
                              child: Text(
                                '+ Pelajari $s →',
                                style: const TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w700,
                                  color: TalentaTheme.roseGap,
                                ),
                              ),
                            ),
                          ),
                        )
                        .toList(),
                  ),

            if (isTop) ...[
              const SizedBox(height: 10),
              InkWell(
                onTap: onToggleAiFormula,
                child: Row(
                  children: [
                    const Icon(
                      Icons.calculate_outlined,
                      size: 15,
                      color: TalentaTheme.skyPrimary,
                    ),
                    const SizedBox(width: 6),
                    const Expanded(
                      child: Text(
                        'Lihat Cara AI Menghitung Skor Ini',
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w700,
                          color: TalentaTheme.skyPrimary,
                        ),
                      ),
                    ),
                    Icon(
                      showAiFormula ? Icons.expand_less : Icons.expand_more,
                      size: 18,
                      color: TalentaTheme.skyPrimary,
                    ),
                  ],
                ),
              ),
              if (showAiFormula)
                Container(
                  margin: const EdgeInsets.only(top: 8),
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: TalentaTheme.slateNavy,
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Text(
                    'Rumus Hybrid AI:\n'
                    'Skor = (${alphaWeight.toStringAsFixed(2)} × ${rec.lexicalMatchPercentage}% Skill Wajib) + '
                    '(${(1 - alphaWeight).toStringAsFixed(2)} × ${rec.semanticMatchPercentage}% Pengalaman) = '
                    '${rec.overallMatchPercentage}%',
                    style: const TextStyle(
                      color: TalentaTheme.skyAccent,
                      fontSize: 11,
                      fontFamily: 'monospace',
                    ),
                  ),
                ),
            ],
          ],
        ),
      ),
    );
  }
}
