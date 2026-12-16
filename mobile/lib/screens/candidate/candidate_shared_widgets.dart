import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../core/theme.dart';
import '../../models/talenta_models.dart';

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
        padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 6),
        decoration: BoxDecoration(
          color: isDoneOrActive ? TalentaTheme.skyLight : Colors.white,
          borderRadius: BorderRadius.circular(10),
          border: Border.all(
            color: isDoneOrActive ? TalentaTheme.skyPrimary : TalentaTheme.slate200,
          ),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            CircleAvatar(
              radius: 9,
              backgroundColor:
                  isDoneOrActive ? TalentaTheme.skyPrimary : TalentaTheme.slate400,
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
                  color: isDoneOrActive ? TalentaTheme.slateNavy : TalentaTheme.slate500,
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

/// Kartu modul kursus pelatihan (digunakan bersama di Hasil Karier & Eksplorasi).
class CourseCardTile extends StatelessWidget {
  final CourseModel course;

  const CourseCardTile({super.key, required this.course});

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: TalentaTheme.alabasterBg,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: TalentaTheme.slate200),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                decoration: BoxDecoration(
                  color: TalentaTheme.skyLight,
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Text(
                  'Fokus: ${course.targetSkill}',
                  style: const TextStyle(
                    fontSize: 10,
                    fontWeight: FontWeight.w700,
                    color: TalentaTheme.skyPrimary,
                  ),
                ),
              ),
              Text(
                '${course.platform} • ${course.durationHours} Jam',
                style: const TextStyle(fontSize: 10.5, color: TalentaTheme.slate500),
              ),
            ],
          ),
          const SizedBox(height: 6),
          Text(
            course.title,
            style: const TextStyle(
              fontWeight: FontWeight.w700,
              fontSize: 12.5,
              color: TalentaTheme.slateNavy,
            ),
          ),
          const SizedBox(height: 8),
          Align(
            alignment: Alignment.centerRight,
            child: InkWell(
              onTap: () async {
                final uri = Uri.tryParse(course.courseUrl);
                if (uri != null) {
                  await launchUrl(uri, mode: LaunchMode.externalApplication);
                }
              },
              child: const Text(
                'Mulai Belajar Gratis ↗',
                style: TextStyle(
                  fontSize: 11.5,
                  fontWeight: FontWeight.w700,
                  color: TalentaTheme.skyPrimary,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
