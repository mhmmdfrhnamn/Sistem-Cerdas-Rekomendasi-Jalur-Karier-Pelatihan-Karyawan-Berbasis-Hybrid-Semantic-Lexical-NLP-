import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../models/talenta_models.dart';
import '../../widgets/competency_radar_widget.dart';
import 'candidate_shared_widgets.dart';
import 'recommendation_card.dart';

class CareerResultsTab extends StatelessWidget {
  final AnalysisResultModel? analysisResult;
  final double alphaWeight;
  final bool showAiFormula;
  final VoidCallback onToggleAiFormula;
  final VoidCallback onGoToWizard;
  final void Function(String skill) onLearnMissingSkill;
  final void Function(AnalysisResultModel result, RoleRecommendationModel topRole)
      onOpenIdpSheet;

  const CareerResultsTab({
    super.key,
    required this.analysisResult,
    required this.alphaWeight,
    required this.showAiFormula,
    required this.onToggleAiFormula,
    required this.onGoToWizard,
    required this.onLearnMissingSkill,
    required this.onOpenIdpSheet,
  });

  @override
  Widget build(BuildContext context) {
    final result = analysisResult;
    if (result == null) {
      return SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const StepTrackerBanner(activeStep: 1),
            const SizedBox(height: 18),
            TalentaTheme.buildCard(
              radius: 16,
              padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 32),
              child: Column(
                children: [
                  Container(
                    width: 64,
                    height: 64,
                    decoration: const BoxDecoration(
                      color: TalentaTheme.softTint,
                      shape: BoxShape.circle,
                    ),
                    child: const Icon(
                      Icons.workspace_premium_outlined,
                      color: TalentaTheme.forestMedium,
                      size: 30,
                    ),
                  ),
                  const SizedBox(height: 16),
                  const Text(
                    'Belum Ada Hasil Analisis Karier',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w800,
                      color: TalentaTheme.textMain,
                    ),
                  ),
                  const SizedBox(height: 8),
                  const Text(
                    'Anda belum mengunggah CV PDF atau menjalankan analisis keahlian. '
                    'Mulai dari tab Beranda & CV untuk melihat Top-3 karier paling cocok, '
                    'radar kompetensi, dan rencana pelatihan gratis (IDP).',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: 12.5,
                      color: TalentaTheme.textMuted,
                      height: 1.45,
                    ),
                  ),
                  const SizedBox(height: 20),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton.icon(
                      onPressed: onGoToWizard,
                      icon: const Icon(
                        Icons.upload_file_rounded,
                        size: 18,
                        color: TalentaTheme.limeAccent,
                      ),
                      label: const Text('Mulai Unggah CV / Pilih Skill'),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      );
    }

    final topRole = result.topRecommendations.isNotEmpty
        ? result.topRecommendations.first
        : null;
    final pii = result.piiRedactedStats;

    return SingleChildScrollView(
      padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const StepTrackerBanner(activeStep: 3),
          const SizedBox(height: 14),

          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      '3 Posisi Karier Paling Cocok',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w800,
                        color: TalentaTheme.slateNavy,
                      ),
                    ),
                    Text(
                      '${result.candidateName} • ${result.extractedSkills.length} Skill • ${result.inferenceTimeSeconds}s',
                      style: const TextStyle(fontSize: 11.5, color: TalentaTheme.slate500),
                    ),
                  ],
                ),
              ),
              if (topRole != null)
                ElevatedButton.icon(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: TalentaTheme.emeraldMatch,
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                  ),
                  onPressed: () => onOpenIdpSheet(result, topRole),
                  icon: const Icon(Icons.assignment_outlined, size: 15),
                  label: const Text('Rencana IDP', style: TextStyle(fontSize: 11.5)),
                ),
            ],
          ),

          if (pii != null && pii.totalRedacted > 0) ...[
            const SizedBox(height: 10),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              decoration: BoxDecoration(
                color: TalentaTheme.emeraldBg,
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: TalentaTheme.emeraldBorder),
              ),
              child: Row(
                children: [
                  const Icon(
                    Icons.verified_user_rounded,
                    size: 16,
                    color: TalentaTheme.emeraldMatch,
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      'Privasi CV Terlindungi: ${pii.emailsRedacted} Email, ${pii.phonesRedacted} No. HP, dan ${pii.nikRedacted} NIK disensor otomatis.',
                      style: const TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w600,
                        color: TalentaTheme.emeraldMatch,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
          const SizedBox(height: 12),

          ...result.topRecommendations.asMap().entries.map(
                (entry) => RecommendationCard(
                  index: entry.key,
                  recommendation: entry.value,
                  alphaWeight: alphaWeight,
                  showAiFormula: showAiFormula,
                  onToggleAiFormula: onToggleAiFormula,
                  onLearnMissingSkill: onLearnMissingSkill,
                ),
              ),

          if (topRole != null) ...[
            CompetencyRadarWidget(
              userSkills: result.extractedSkills,
              targetRoleSkills: [...topRole.matchedSkills, ...topRole.missingSkills],
              targetRoleTitle: topRole.roleTitle,
            ),
            const SizedBox(height: 12),
          ],

          TalentaTheme.buildCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Rekomendasi Kursus Penutup Kekurangan Skill',
                  style: TextStyle(
                    fontWeight: FontWeight.w800,
                    fontSize: 14,
                    color: TalentaTheme.slateNavy,
                  ),
                ),
                const SizedBox(height: 4),
                const Text(
                  'Klik pada kursus di bawah untuk mulai belajar gratis:',
                  style: TextStyle(fontSize: 11, color: TalentaTheme.slate500),
                ),
                const SizedBox(height: 12),
                ...result.recommendedCourses.map((crs) => CourseCardTile(course: crs)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
