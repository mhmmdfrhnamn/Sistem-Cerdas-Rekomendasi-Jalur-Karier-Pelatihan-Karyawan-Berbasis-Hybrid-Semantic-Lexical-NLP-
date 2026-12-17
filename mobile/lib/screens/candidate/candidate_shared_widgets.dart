import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../core/theme.dart';
import '../../models/talenta_models.dart';
import '../../widgets/dokterian_components.dart';

/// Preset sampel profil 1-klik untuk simulasi cepat di portal kandidat.
const List<Map<String, dynamic>> kCandidateDemoPresets = [
  {
    'label': 'Andi (Backend Dev)',
    'name': 'Andi Pratama',
    'skills': ['Python', 'FastAPI', 'PostgreSQL', 'Docker', 'Git', 'REST API'],
  },
  {
    'label': 'Salsabila (Data Analyst)',
    'name': 'Salsabila Putri',
    'skills': [
      'Python',
      'SQL',
      'Tableau',
      'Pandas & NumPy',
      'Data Visualization',
      'Statistics',
    ],
  },
  {
    'label': 'Kevin (UI/UX Designer)',
    'name': 'Kevin Sanjaya',
    'skills': ['UI/UX Design', 'Figma', 'User Research', 'Agile Scrum'],
  },
];

/// Indikator 3 langkah alur kandidat (Pilih CV -> Cek Skill -> Hasil Karier).
class StepTrackerBanner extends StatelessWidget {
  final int activeStep;

  const StepTrackerBanner({super.key, required this.activeStep});

  Widget _stepPill(int num, String label) {
    final isDoneOrActive = num <= activeStep;
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 9, horizontal: 8),
        decoration: BoxDecoration(
          color: isDoneOrActive ? TalentaTheme.softTint : TalentaTheme.softSurface,
          borderRadius: BorderRadius.circular(100),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            CircleAvatar(
              radius: 9,
              backgroundColor:
                  isDoneOrActive ? TalentaTheme.forestMedium : TalentaTheme.sidebarMuted,
              child: Text(
                '$num',
                style: const TextStyle(
                  fontSize: 10,
                  fontWeight: FontWeight.bold,
                  color: Colors.white,
                ),
              ),
            ),
            const SizedBox(width: 5),
            Flexible(
              child: Text(
                label,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: 10.5,
                  fontWeight: FontWeight.w700,
                  color: isDoneOrActive ? TalentaTheme.forestMedium : TalentaTheme.textMuted,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        _stepPill(1, 'Pilih CV'),
        const SizedBox(width: 6),
        _stepPill(2, 'Cek Skill'),
        const SizedBox(width: 6),
        _stepPill(3, 'Hasil Karier'),
      ],
    );
  }
}

/// Kartu modul kursus pelatihan bergaya Dokterian (Schedule Card).
class CourseCardTile extends StatelessWidget {
  final CourseModel course;

  const CourseCardTile({super.key, required this.course});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: TalentaTheme.buildCard(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 18),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  width: 46,
                  height: 46,
                  decoration: const BoxDecoration(
                    color: TalentaTheme.softSurface,
                    shape: BoxShape.circle,
                  ),
                  child: const Icon(
                    Icons.school_rounded,
                    color: TalentaTheme.forestMedium,
                    size: 22,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        course.title,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(
                          fontWeight: FontWeight.w800,
                          fontSize: 14.5,
                          color: TalentaTheme.forestDark,
                        ),
                      ),
                      const SizedBox(height: 3),
                      Text(
                        '${course.platform} • ${course.level}',
                        style: const TextStyle(
                          fontSize: 12.5,
                          color: TalentaTheme.textMuted,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const Padding(
              padding: EdgeInsets.symmetric(vertical: 14),
              child: Divider(height: 1, color: TalentaTheme.dividerSoft),
            ),
            Row(
              children: [
                Expanded(
                  child: Row(
                    children: [
                      const Icon(
                        Icons.auto_awesome_outlined,
                        size: 15,
                        color: TalentaTheme.forestMedium,
                      ),
                      const SizedBox(width: 6),
                      Expanded(
                        child: Text(
                          'Fokus: ${course.targetSkill}',
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                            color: TalentaTheme.textMuted,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 10),
                Row(
                  children: [
                    const Icon(
                      Icons.schedule_rounded,
                      size: 15,
                      color: TalentaTheme.sysOrange,
                    ),
                    const SizedBox(width: 5),
                    Text(
                      '${course.durationHours} Jam',
                      style: const TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        color: TalentaTheme.sysOrangeDark,
                      ),
                    ),
                  ],
                ),
              ],
            ),
            const SizedBox(height: 14),
            DokterianSoftPillButton(
              label: 'Mulai Belajar Gratis',
              icon: Icons.open_in_new_rounded,
              onPressed: () async {
                final uri = Uri.tryParse(course.courseUrl);
                if (uri != null) {
                  await launchUrl(uri, mode: LaunchMode.externalApplication);
                }
              },
            ),
          ],
        ),
      ),
    );
  }
}
