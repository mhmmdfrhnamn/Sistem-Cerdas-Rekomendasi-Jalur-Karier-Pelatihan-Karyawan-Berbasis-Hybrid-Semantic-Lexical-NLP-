import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../models/talenta_models.dart';

/// Modal Bottom Sheet untuk pratinjau Rencana Belajar Individu (IDP).
void showIdpPlanSheet(
  BuildContext context, {
  required AnalysisResultModel result,
  required RoleRecommendationModel topRole,
}) {
  final totalHours = result.recommendedCourses.fold<int>(
    0,
    (sum, item) => sum + item.durationHours,
  );

  showModalBottomSheet(
    context: context,
    isScrollControlled: true,
    backgroundColor: Colors.white,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
    ),
    builder: (ctx) => DraggableScrollableSheet(
      expand: false,
      initialChildSize: 0.72,
      maxChildSize: 0.92,
      builder: (_, scrollCtrl) => SingleChildScrollView(
        controller: scrollCtrl,
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Center(
              child: Container(
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: TalentaTheme.slate200,
                  borderRadius: BorderRadius.circular(4),
                ),
              ),
            ),
            const SizedBox(height: 16),
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: TalentaTheme.slateNavy,
                borderRadius: BorderRadius.circular(14),
              ),
              child: Row(
                children: [
                  const Icon(
                    Icons.assignment_turned_in_rounded,
                    color: TalentaTheme.skyAccent,
                    size: 28,
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'RENCANA BELAJAR INDIVIDU (IDP)',
                          style: TextStyle(
                            color: TalentaTheme.skyAccent,
                            fontSize: 10.5,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                        Text(
                          '${result.candidateName} → ${topRole.roleTitle}',
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 15,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                        Text(
                          'Kecocokan Saat Ini: ${topRole.overallMatchPercentage}% • Estimasi Belajar: $totalHours Jam',
                          style: const TextStyle(
                            color: TalentaTheme.slate400,
                            fontSize: 11,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            const Text(
              '1. Keahlian Wajib yang Perlu Ditutup (Skill Gap)',
              style: TextStyle(
                fontWeight: FontWeight.w800,
                fontSize: 13,
                color: TalentaTheme.slateNavy,
              ),
            ),
            const SizedBox(height: 8),
            if (topRole.missingSkills.isEmpty)
              const Text(
                'Selamat! Seluruh kualifikasi wajib untuk posisi ini sudah Anda miliki.',
                style: TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w600,
                  color: TalentaTheme.emeraldMatch,
                ),
              )
            else
              Wrap(
                spacing: 6,
                runSpacing: 6,
                children: topRole.missingSkills
                    .map(
                      (s) => Chip(
                        label: Text(
                          s,
                          style: const TextStyle(
                            fontSize: 11.5,
                            fontWeight: FontWeight.w700,
                            color: TalentaTheme.roseGap,
                          ),
                        ),
                        backgroundColor: TalentaTheme.roseBg,
                      ),
                    )
                    .toList(),
              ),
            const SizedBox(height: 16),
            Text(
              '2. Roadmap Kursus Terkurasi (${result.recommendedCourses.length} Modul)',
              style: const TextStyle(
                fontWeight: FontWeight.w800,
                fontSize: 13,
                color: TalentaTheme.slateNavy,
              ),
            ),
            const SizedBox(height: 8),
            ...result.recommendedCourses.asMap().entries.map((e) {
              final idx = e.key + 1;
              final crs = e.value;
              return Container(
                margin: const EdgeInsets.only(bottom: 8),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: TalentaTheme.alabasterBg,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: TalentaTheme.slate200),
                ),
                child: Row(
                  children: [
                    CircleAvatar(
                      radius: 13,
                      backgroundColor: TalentaTheme.skyPrimary,
                      child: Text(
                        '$idx',
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 11,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            crs.title,
                            style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w700,
                              color: TalentaTheme.slateNavy,
                            ),
                          ),
                          Text(
                            'Target: ${crs.targetSkill} • ${crs.platform} • ${crs.durationHours} Jam',
                            style: const TextStyle(
                              fontSize: 10.5,
                              color: TalentaTheme.slate500,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              );
            }),
            const SizedBox(height: 12),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () => Navigator.pop(ctx),
                child: const Text('Tutup Pratinjau IDP'),
              ),
            ),
          ],
        ),
      ),
    ),
  );
}
