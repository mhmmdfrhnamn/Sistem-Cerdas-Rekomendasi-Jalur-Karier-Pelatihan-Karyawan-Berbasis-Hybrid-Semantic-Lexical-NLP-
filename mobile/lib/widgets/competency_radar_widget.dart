import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../core/theme.dart';

/// Widget Grafik Radar / Spider Chart bertema Spark Admin (Forest #072F1F + Lime #B4F105)
class CompetencyRadarWidget extends StatelessWidget {
  final List<String> userSkills;
  final List<String> targetRoleSkills;
  final String targetRoleTitle;

  const CompetencyRadarWidget({
    super.key,
    required this.userSkills,
    required this.targetRoleSkills,
    required this.targetRoleTitle,
  });

  @override
  Widget build(BuildContext context) {
    final skillsToPlot = targetRoleSkills.take(6).toList();
    if (skillsToPlot.length < 3) {
      return const SizedBox.shrink();
    }

    final userSet = userSkills.map((e) => e.toLowerCase()).toSet();
    final values = skillsToPlot
        .map((s) => userSet.contains(s.toLowerCase()) ? 1.0 : 0.28)
        .toList();

    return TalentaTheme.buildCard(
      radius: 22,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: TalentaTheme.forestDark,
                  borderRadius: BorderRadius.circular(10),
                ),
                child: const Icon(
                  Icons.radar_rounded,
                  size: 18,
                  color: TalentaTheme.limeAccent,
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Peta Kekuatan Keahlian Anda',
                      style: TextStyle(
                        fontWeight: FontWeight.w800,
                        fontSize: 14,
                        color: TalentaTheme.textMain,
                      ),
                    ),
                    Text(
                      'Perbandingan terhadap standar $targetRoleTitle',
                      style: const TextStyle(
                        fontSize: 11,
                        color: TalentaTheme.textMuted,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          SizedBox(
            height: 220,
            width: double.infinity,
            child: CustomPaint(
              painter: _RadarChartPainter(
                labels: skillsToPlot,
                values: values,
              ),
            ),
          ),
          const SizedBox(height: 10),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            decoration: BoxDecoration(
              color: TalentaTheme.canvasBg,
              borderRadius: BorderRadius.circular(12),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                _legendDot(TalentaTheme.limeAccent, TalentaTheme.forestMedium, 'Keahlian Anda'),
                const SizedBox(width: 16),
                _legendDot(TalentaTheme.sidebarMuted, TalentaTheme.sidebarMuted, 'Standar Jabatan'),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _legendDot(Color fill, Color border, String label) {
    return Row(
      children: [
        Container(
          width: 10,
          height: 10,
          decoration: BoxDecoration(
            color: fill,
            border: Border.all(color: border, width: 1.5),
            borderRadius: BorderRadius.circular(5),
          ),
        ),
        const SizedBox(width: 6),
        Text(
          label,
          style: const TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.w700,
            color: TalentaTheme.textMain,
          ),
        ),
      ],
    );
  }
}

class _RadarChartPainter extends CustomPainter {
  final List<String> labels;
  final List<double> values;

  _RadarChartPainter({
    required this.labels,
    required this.values,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = math.min(size.width, size.height) * 0.34;
    final count = labels.length;

    final gridPaint = Paint()
      ..color = TalentaTheme.borderLight
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.2;

    for (int level = 1; level <= 3; level++) {
      final r = radius * (level / 3);
      final path = Path();
      for (int i = 0; i < count; i++) {
        final angle = -math.pi / 2 + (2 * math.pi * i / count);
        final pt = Offset(center.dx + r * math.cos(angle), center.dy + r * math.sin(angle));
        if (i == 0) {
          path.moveTo(pt.dx, pt.dy);
        } else {
          path.lineTo(pt.dx, pt.dy);
        }
      }
      path.close();
      canvas.drawPath(path, gridPaint);
    }

    final textPainter = TextPainter(textDirection: TextDirection.ltr);
    for (int i = 0; i < count; i++) {
      final angle = -math.pi / 2 + (2 * math.pi * i / count);
      final outerPt = Offset(
        center.dx + radius * math.cos(angle),
        center.dy + radius * math.sin(angle),
      );
      canvas.drawLine(center, outerPt, gridPaint);

      final labelPt = Offset(
        center.dx + (radius + 22) * math.cos(angle),
        center.dy + (radius + 18) * math.sin(angle),
      );
      textPainter.text = TextSpan(
        text: labels[i],
        style: const TextStyle(
          fontSize: 10.5,
          fontWeight: FontWeight.w700,
          color: TalentaTheme.textMain,
        ),
      );
      textPainter.layout(maxWidth: 95);
      textPainter.paint(
        canvas,
        Offset(labelPt.dx - textPainter.width / 2, labelPt.dy - textPainter.height / 2),
      );
    }

    // Spark Admin signature radar fill: Electric Lime (#B4F105) + Forest Medium stroke (#072F1F)
    final fillPaint = Paint()
      ..color = TalentaTheme.limeAccent.withAlpha(115)
      ..style = PaintingStyle.fill;
    final strokePaint = Paint()
      ..color = TalentaTheme.forestMedium
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.4;

    final userPath = Path();
    for (int i = 0; i < count; i++) {
      final angle = -math.pi / 2 + (2 * math.pi * i / count);
      final r = radius * values[i];
      final pt = Offset(center.dx + r * math.cos(angle), center.dy + r * math.sin(angle));
      if (i == 0) {
        userPath.moveTo(pt.dx, pt.dy);
      } else {
        userPath.lineTo(pt.dx, pt.dy);
      }
      canvas.drawCircle(pt, 4.0, Paint()..color = TalentaTheme.forestMedium);
      canvas.drawCircle(pt, 2.0, Paint()..color = TalentaTheme.limeAccent);
    }
    userPath.close();
    canvas.drawPath(userPath, fillPaint);
    canvas.drawPath(userPath, strokePaint);
  }

  @override
  bool shouldRepaint(covariant _RadarChartPainter oldDelegate) {
    return oldDelegate.labels != labels || oldDelegate.values != values;
  }
}
