import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../models/talenta_models.dart';
import '../../widgets/dokterian_components.dart';

class HistoryTab extends StatelessWidget {
  final List<AnalysisHistoryModel> history;
  final int? totalCount;
  final bool isLoading;
  final bool isLoadingMore;
  final VoidCallback? onLoadMore;
  final Future<void> Function() onRefresh;
  final void Function(AnalysisHistoryModel item) onDeleteHistory;
  final void Function(AnalysisHistoryModel item) onRerunHistory;

  const HistoryTab({
    super.key,
    required this.history,
    this.totalCount,
    this.isLoading = false,
    this.isLoadingMore = false,
    this.onLoadMore,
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
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            DokterianSectionHeader(
              title: 'Riwayat Analisis Karier Saya',
              trailing: IconButton(
                onPressed: onRefresh,
                icon: const Icon(
                  Icons.refresh_rounded,
                  size: 20,
                  color: TalentaTheme.textMuted,
                ),
              ),
            ),
            const SizedBox(height: 10),
            if (isLoading && history.isEmpty)
              ...List.generate(3, (_) => const DokterianSkeletonCard())
            else if (history.isEmpty)
              TalentaTheme.buildCard(
                padding: const EdgeInsets.all(24),
                child: const Text(
                  'Belum ada riwayat analisis yang tersimpan. Silakan jalankan analisis CV pada tab Beranda.',
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: 12.5, color: TalentaTheme.textMuted),
                ),
              )
            else
              ...history.map(
                (item) => Padding(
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
                                color: TalentaTheme.softTint,
                                shape: BoxShape.circle,
                              ),
                              alignment: Alignment.center,
                              child: Text(
                                '${item.overallMatchScore.round()}%',
                                style: const TextStyle(
                                  fontWeight: FontWeight.w800,
                                  fontSize: 13,
                                  color: TalentaTheme.forestMedium,
                                ),
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    item.topRoleTitle,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: const TextStyle(
                                      fontWeight: FontWeight.w800,
                                      fontSize: 15,
                                      color: TalentaTheme.forestDark,
                                    ),
                                  ),
                                  const SizedBox(height: 3),
                                  Text(
                                    item.candidateName,
                                    style: const TextStyle(
                                      fontSize: 12.5,
                                      color: TalentaTheme.textMuted,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            IconButton(
                              onPressed: () => onDeleteHistory(item),
                              tooltip: 'Hapus Riwayat',
                              icon: const Icon(
                                Icons.delete_outline_rounded,
                                size: 20,
                                color: TalentaTheme.roseGap,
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
                                    Icons.check_circle_outline_rounded,
                                    size: 15,
                                    color: TalentaTheme.forestMedium,
                                  ),
                                  const SizedBox(width: 6),
                                  Expanded(
                                    child: Text(
                                      '${item.extractedSkills.length} Skill Terdeteksi',
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                      style: const TextStyle(
                                        fontSize: 12,
                                        color: TalentaTheme.textMuted,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Row(
                                children: [
                                  Icon(
                                    item.missingSkills.isEmpty
                                        ? Icons.verified_rounded
                                        : Icons.trending_up_rounded,
                                    size: 15,
                                    color: item.missingSkills.isEmpty
                                        ? TalentaTheme.emeraldMatch
                                        : TalentaTheme.sysOrange,
                                  ),
                                  const SizedBox(width: 6),
                                  Expanded(
                                    child: Text(
                                      item.missingSkills.isEmpty
                                          ? 'Zero Gap'
                                          : '${item.missingSkills.length} Skill Gap',
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                      style: TextStyle(
                                        fontSize: 12,
                                        fontWeight: FontWeight.w600,
                                        color: item.missingSkills.isEmpty
                                            ? TalentaTheme.emeraldMatch
                                            : TalentaTheme.sysOrangeDark,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 14),
                        DokterianSoftPillButton(
                          label: 'Detail & Analisis Ulang',
                          onPressed: () => onRerunHistory(item),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            if (onLoadMore != null &&
                history.length < (totalCount ?? history.length))
              Padding(
                padding: const EdgeInsets.only(top: 4),
                child: DokterianSoftPillButton(
                  label: isLoadingMore
                      ? 'Memuat...'
                      : 'Muat Lebih Banyak (${history.length} / ${totalCount ?? history.length})',
                  onPressed: isLoadingMore ? null : onLoadMore,
                ),
              ),
          ],
        ),
      ),
    );
  }
}
