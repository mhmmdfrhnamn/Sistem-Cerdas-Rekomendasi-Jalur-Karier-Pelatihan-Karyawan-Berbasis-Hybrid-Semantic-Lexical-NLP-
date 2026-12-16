import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../models/talenta_models.dart';

class HistoryTab extends StatelessWidget {
  final List<AnalysisHistoryModel> history;
  final Future<void> Function() onRefresh;
  final void Function(AnalysisHistoryModel item) onDeleteHistory;
  final void Function(AnalysisHistoryModel item) onRerunHistory;

  const HistoryTab({
    super.key,
    required this.history,
    required this.onRefresh,
    required this.onDeleteHistory,
    required this.onRerunHistory,
  });

  @override
  Widget build(BuildContext context) {
    return RefreshIndicator(
      onRefresh: onRefresh,
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Riwayat Analisis Karier Saya',
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w800,
                    color: TalentaTheme.slateNavy,
                  ),
                ),
                IconButton(
                  onPressed: onRefresh,
                  icon: const Icon(Icons.refresh_rounded, size: 20),
                ),
              ],
            ),
            const SizedBox(height: 8),
            if (history.isEmpty)
              TalentaTheme.buildCard(
                padding: const EdgeInsets.all(24),
                child: const Text(
                  'Belum ada riwayat analisis yang tersimpan. Silakan jalankan analisis CV pada tab Beranda.',
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: 12, color: TalentaTheme.slate500),
                ),
              )
            else
              ...history.map(
                (item) => Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: TalentaTheme.buildCard(
                    padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 4),
                    child: ListTile(
                      title: Text(
                        '${item.candidateName} → ${item.topRoleTitle}',
                        style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13),
                      ),
                      subtitle: Text(
                        'Skill: ${item.extractedSkills.join(", ")}\nKurang: ${item.missingSkills.isEmpty ? "Zero Gap" : item.missingSkills.join(", ")}',
                        style: const TextStyle(fontSize: 11, color: TalentaTheme.slate500),
                      ),
                      trailing: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                            decoration: BoxDecoration(
                              color: TalentaTheme.emeraldBg,
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Text(
                              '${item.overallMatchScore}%',
                              style: const TextStyle(
                                fontWeight: FontWeight.w800,
                                fontSize: 12,
                                color: TalentaTheme.emeraldMatch,
                              ),
                            ),
                          ),
                          IconButton(
                            onPressed: () => onDeleteHistory(item),
                            icon: const Icon(
                              Icons.delete_outline,
                              size: 18,
                              color: TalentaTheme.roseGap,
                            ),
                          ),
                        ],
                      ),
                      onTap: () => onRerunHistory(item),
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
