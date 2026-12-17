import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../models/talenta_models.dart';
import '../../widgets/dokterian_components.dart';
import 'candidate_shared_widgets.dart';

class ExploreTab extends StatelessWidget {
  final int exploreSubTab;
  final List<CourseModel> courses;
  final List<JobRoleModel> roles;
  final int? coursesTotal;
  final int? rolesTotal;
  final bool isLoading;
  final bool isLoadingMoreCourses;
  final bool isLoadingMoreRoles;
  final VoidCallback? onLoadMoreCourses;
  final VoidCallback? onLoadMoreRoles;
  final TextEditingController catalogSearchCtrl;
  final Future<void> Function() onRefresh;
  final void Function(int subTab) onSubTabChanged;
  final VoidCallback onSearchChanged;

  const ExploreTab({
    super.key,
    required this.exploreSubTab,
    required this.courses,
    required this.roles,
    this.coursesTotal,
    this.rolesTotal,
    this.isLoading = false,
    this.isLoadingMoreCourses = false,
    this.isLoadingMoreRoles = false,
    this.onLoadMoreCourses,
    this.onLoadMoreRoles,
    required this.catalogSearchCtrl,
    required this.onRefresh,
    required this.onSubTabChanged,
    required this.onSearchChanged,
  });

  @override
  Widget build(BuildContext context) {
    final q = catalogSearchCtrl.text.trim().toLowerCase();
    final filteredCourses = courses.where((c) {
      if (q.isEmpty) return true;
      return c.title.toLowerCase().contains(q) ||
          c.targetSkill.toLowerCase().contains(q) ||
          c.platform.toLowerCase().contains(q);
    }).toList();

    final filteredRoles = roles.where((r) {
      if (q.isEmpty) return true;
      return r.title.toLowerCase().contains(q) ||
          r.division.toLowerCase().contains(q) ||
          r.requiredSkills.any((s) => s.toLowerCase().contains(q));
    }).toList();

    return RefreshIndicator(
      onRefresh: onRefresh,
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            DokterianPillTabs(
              labels: [
                'Katalog Kursus (${coursesTotal ?? courses.length})',
                'Jalur Karier (${rolesTotal ?? roles.length})',
              ],
              selectedIndex: exploreSubTab,
              onChanged: onSubTabChanged,
            ),
            const SizedBox(height: 16),

            TextField(
              controller: catalogSearchCtrl,
              onChanged: (_) => onSearchChanged(),
              style: const TextStyle(fontSize: 13.5),
              decoration: InputDecoration(
                hintText: exploreSubTab == 0
                    ? 'Cari kursus atau skill (Python, Docker...)'
                    : 'Cari jabatan, divisi, atau syarat skill...',
                hintStyle: const TextStyle(color: TalentaTheme.textMuted, fontSize: 13.5),
                prefixIcon: const Icon(
                  Icons.search_rounded,
                  size: 21,
                  color: TalentaTheme.textMuted,
                ),
                suffixIcon: catalogSearchCtrl.text.isNotEmpty
                    ? IconButton(
                        icon: const Icon(Icons.clear, size: 17),
                        onPressed: () {
                          catalogSearchCtrl.clear();
                          onSearchChanged();
                        },
                      )
                    : null,
              ),
            ),
            const SizedBox(height: 18),

            if (isLoading && courses.isEmpty && roles.isEmpty)
              ...List.generate(3, (_) => const DokterianSkeletonCard())
            else if (exploreSubTab == 0) ...[
              ...filteredCourses.map((c) => CourseCardTile(course: c)),
              if (q.isEmpty &&
                  onLoadMoreCourses != null &&
                  courses.length < (coursesTotal ?? courses.length))
                Padding(
                  padding: const EdgeInsets.only(top: 4),
                  child: DokterianSoftPillButton(
                    label: isLoadingMoreCourses
                        ? 'Memuat...'
                        : 'Muat Lebih Banyak (${courses.length} / ${coursesTotal ?? courses.length})',
                    onPressed: isLoadingMoreCourses ? null : onLoadMoreCourses,
                  ),
                ),
            ] else ...[
              ...filteredRoles.map(
                (role) => Padding(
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
                                Icons.work_outline_rounded,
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
                                    role.title,
                                    style: const TextStyle(
                                      fontSize: 15,
                                      fontWeight: FontWeight.w800,
                                      color: TalentaTheme.forestDark,
                                    ),
                                  ),
                                  const SizedBox(height: 3),
                                  Text(
                                    role.division,
                                    style: const TextStyle(
                                      fontSize: 12.5,
                                      color: TalentaTheme.textMuted,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                const Icon(
                                  Icons.stairs_rounded,
                                  size: 14,
                                  color: TalentaTheme.textMuted,
                                ),
                                const SizedBox(width: 4),
                                Text(
                                  role.careerLevel,
                                  style: const TextStyle(
                                    fontSize: 11.5,
                                    fontWeight: FontWeight.w600,
                                    color: TalentaTheme.textMuted,
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                        const Padding(
                          padding: EdgeInsets.symmetric(vertical: 14),
                          child: Divider(height: 1, color: TalentaTheme.dividerSoft),
                        ),
                        Text(
                          role.description,
                          style: const TextStyle(
                            fontSize: 12,
                            color: TalentaTheme.textMuted,
                            height: 1.4,
                          ),
                        ),
                        const SizedBox(height: 12),
                        Wrap(
                          spacing: 6,
                          runSpacing: 6,
                          children: role.requiredSkills
                              .map(
                                (s) => Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 10,
                                    vertical: 5,
                                  ),
                                  decoration: BoxDecoration(
                                    color: TalentaTheme.softSurface,
                                    borderRadius: BorderRadius.circular(100),
                                  ),
                                  child: Text(
                                    s,
                                    style: const TextStyle(
                                      fontSize: 11,
                                      fontWeight: FontWeight.w600,
                                      color: TalentaTheme.forestMedium,
                                    ),
                                  ),
                                ),
                              )
                              .toList(),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
              if (q.isEmpty &&
                  onLoadMoreRoles != null &&
                  roles.length < (rolesTotal ?? roles.length))
                Padding(
                  padding: const EdgeInsets.only(top: 4),
                  child: DokterianSoftPillButton(
                    label: isLoadingMoreRoles
                        ? 'Memuat...'
                        : 'Muat Lebih Banyak (${roles.length} / ${rolesTotal ?? roles.length})',
                    onPressed: isLoadingMoreRoles ? null : onLoadMoreRoles,
                  ),
                ),
            ],
          ],
        ),
      ),
    );
  }
}
