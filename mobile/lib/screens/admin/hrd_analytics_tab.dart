import 'package:flutter/material.dart';
import '../../core/theme.dart';

class HrdAnalyticsTab extends StatelessWidget {
  final Map<String, dynamic> stats;
  final List<dynamic> topMissingSkills;
  final List<dynamic> recentEvaluations;
  final String? loadError;
  final Future<void> Function() onRefresh;

  const HrdAnalyticsTab({
    super.key,
    required this.stats,
    required this.topMissingSkills,
    required this.recentEvaluations,
    required this.loadError,
    required this.onRefresh,
  });

  Widget _kpiCard({
    required String label,
    required String value,
    required String sub,
    required Color color,
  }) {
    return TalentaTheme.buildCard(
      padding: const EdgeInsets.all(11),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: const TextStyle(
              fontSize: 10,
              fontWeight: FontWeight.w700,
              color: TalentaTheme.slate500,
            ),
          ),
          const SizedBox(height: 5),
          Text(
            value,
            style: TextStyle(
              fontSize: 15,
              fontWeight: FontWeight.w800,
              color: color,
            ),
          ),
          const SizedBox(height: 2),
          Text(sub, style: const TextStyle(fontSize: 9.5, color: TalentaTheme.slate400)),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final missingList = topMissingSkills;
    final rawPriority = stats['top_priority_skill']?.toString();
    final prioritySkill =
        (rawPriority != null && rawPriority.isNotEmpty && rawPriority != '-')
            ? rawPriority
            : 'Belum ada data';
    final maxMissingCount = missingList.fold<int>(
      1,
      (prev, item) {
        final c = int.tryParse(item['count']?.toString() ?? '0') ?? 0;
        return c > prev ? c : prev;
      },
    );

    return RefreshIndicator(
      onRefresh: onRefresh,
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (loadError != null) ...[
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: TalentaTheme.roseBg,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: TalentaTheme.roseGap.withAlpha(90)),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.error_outline_rounded, color: TalentaTheme.roseGap, size: 18),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        'Gagal memuat analitik dari server: $loadError',
                        style: const TextStyle(
                          fontSize: 11.5,
                          fontWeight: FontWeight.w700,
                          color: TalentaTheme.roseGap,
                        ),
                      ),
                    ),
                    TextButton(
                      onPressed: onRefresh,
                      child: const Text('Coba Lagi', style: TextStyle(fontSize: 11.5)),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 12),
            ],
            TalentaTheme.buildHeroBanner(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: Colors.white.withAlpha(26),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: const Text(
                      'Prioritas Pelatihan Tim • Real-Time',
                      style: TextStyle(
                        color: TalentaTheme.limeAccent,
                        fontSize: 10.5,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  ),
                  const SizedBox(height: 10),
                  Text(
                    'Skill Gap Utama: $prioritySkill',
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 16,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  const SizedBox(height: 4),
                  const Text(
                    'Data tersinkronisasi penuh dengan Web React & Database SQLite.',
                    style: TextStyle(
                      color: TalentaTheme.sidebarMuted,
                      fontSize: 11.5,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 14),
            Row(
              children: [
                Expanded(
                  child: _kpiCard(
                    label: 'Total Kandidat',
                    value: '${stats["total_evaluations_run"] ?? 0} Orang',
                    sub: 'Sudah dievaluasi',
                    color: TalentaTheme.skyPrimary,
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: _kpiCard(
                    label: 'Siap Promosi',
                    value: '${stats["qualified_percentage"] ?? 0.0}%',
                    sub: 'Kecocokan ≥ 75%',
                    color: TalentaTheme.emeraldMatch,
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: _kpiCard(
                    label: 'Rata-rata Kurang',
                    value: '${stats["avg_gap_per_candidate"] ?? 0.0} Skill',
                    sub: 'Per kandidat',
                    color: TalentaTheme.roseGap,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 14),

            TalentaTheme.buildCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Keahlian yang Paling Banyak Belum Dikuasai Tim',
                    style: TextStyle(
                      fontWeight: FontWeight.w800,
                      fontSize: 13.5,
                      color: TalentaTheme.slateNavy,
                    ),
                  ),
                  const SizedBox(height: 4),
                  const Text(
                    'Daftar prioritas kursus pelatihan yang paling dibutuhkan karyawan:',
                    style: TextStyle(fontSize: 11, color: TalentaTheme.slate500),
                  ),
                  const SizedBox(height: 12),
                  if (missingList.isEmpty)
                    const Padding(
                      padding: EdgeInsets.symmetric(vertical: 12),
                      child: Text(
                        'Belum ada data kesenjangan keahlian. Data akan muncul otomatis setelah kandidat menjalankan evaluasi CV.',
                        style: TextStyle(fontSize: 11.5, color: TalentaTheme.slate500),
                      ),
                    )
                  else
                    ...missingList.map((item) {
                      final skillName = item['skill']?.toString() ?? '-';
                      final count = int.tryParse(item['count']?.toString() ?? '0') ?? 0;
                      final ratio = (count / maxMissingCount).clamp(0.15, 1.0);
                      return Padding(
                        padding: const EdgeInsets.only(bottom: 10),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(
                                  skillName,
                                  style: const TextStyle(
                                    fontWeight: FontWeight.w700,
                                    fontSize: 12,
                                    color: TalentaTheme.slateNavy,
                                  ),
                                ),
                                Text(
                                  '$count orang butuh kursus',
                                  style: const TextStyle(
                                    fontSize: 11,
                                    fontWeight: FontWeight.w700,
                                    color: TalentaTheme.roseGap,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 4),
                            ClipRRect(
                              borderRadius: BorderRadius.circular(6),
                              child: LinearProgressIndicator(
                                value: ratio,
                                minHeight: 7,
                                backgroundColor: TalentaTheme.slate100,
                                valueColor: const AlwaysStoppedAnimation<Color>(
                                  TalentaTheme.roseGap,
                                ),
                              ),
                            ),
                          ],
                        ),
                      );
                    }),
                ],
              ),
            ),
            const SizedBox(height: 12),

            TalentaTheme.buildCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Riwayat Evaluasi Kandidat & Karyawan Terkini',
                    style: TextStyle(
                      fontWeight: FontWeight.w800,
                      fontSize: 13.5,
                      color: TalentaTheme.slateNavy,
                    ),
                  ),
                  const SizedBox(height: 10),
                  if (recentEvaluations.isEmpty)
                    const Padding(
                      padding: EdgeInsets.symmetric(vertical: 10),
                      child: Text(
                        'Belum ada riwayat evaluasi kandidat yang tercatat di database.',
                        style: TextStyle(fontSize: 11.5, color: TalentaTheme.slate500),
                      ),
                    )
                  else
                    ...recentEvaluations.map((ev) {
                      final name = ev['candidate_name']?.toString() ?? 'Kandidat';
                      final role = ev['top_role']?.toString() ?? '-';
                      final score = ev['match_score']?.toString() ?? '0';
                      final missing = (ev['missing_skills'] as List<dynamic>? ?? [])
                          .map((e) => e.toString())
                          .join(', ');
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
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    '$name → $role',
                                    style: const TextStyle(
                                      fontWeight: FontWeight.w700,
                                      fontSize: 12.5,
                                      color: TalentaTheme.slateNavy,
                                    ),
                                  ),
                                  const SizedBox(height: 2),
                                  Text(
                                    missing.isEmpty
                                        ? 'Semua skill terpenuhi'
                                        : 'Perlu dipelajari: $missing',
                                    style: const TextStyle(
                                      fontSize: 11,
                                      color: TalentaTheme.roseGap,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                              decoration: BoxDecoration(
                                color: TalentaTheme.emeraldBg,
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: Text(
                                '$score%',
                                style: const TextStyle(
                                  fontWeight: FontWeight.w800,
                                  fontSize: 12,
                                  color: TalentaTheme.emeraldMatch,
                                ),
                              ),
                            ),
                          ],
                        ),
                      );
                    }),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
