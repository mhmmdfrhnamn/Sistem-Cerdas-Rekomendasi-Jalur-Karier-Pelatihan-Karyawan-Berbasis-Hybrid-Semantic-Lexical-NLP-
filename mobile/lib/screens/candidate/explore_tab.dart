import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../models/talenta_models.dart';
import 'candidate_shared_widgets.dart';

class ExploreTab extends StatelessWidget {
  final int exploreSubTab;
  final List<CourseModel> courses;
  final List<JobRoleModel> roles;
  final TextEditingController catalogSearchCtrl;
  final Future<void> Function() onRefresh;
  final void Function(int subTab) onSubTabChanged;
  final VoidCallback onSearchChanged;

  const ExploreTab({
    super.key,
    required this.exploreSubTab,
    required this.courses,
    required this.roles,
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
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const Text(
              'Eksplorasi Kursus & Jalur Karier',
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w800,
                color: TalentaTheme.slateNavy,
              ),
            ),
            const SizedBox(height: 10),

            // Segmented Toggle: Kursus vs Jalur Karier
            Container(
              padding: const EdgeInsets.all(4),
              decoration: BoxDecoration(
                color: TalentaTheme.slate100,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: TalentaTheme.slate200),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: GestureDetector(
                      onTap: () => onSubTabChanged(0),
                      child: Container(
                        padding: const EdgeInsets.symmetric(vertical: 9),
                        decoration: BoxDecoration(
                          color: exploreSubTab == 0
                              ? TalentaTheme.skyPrimary
                              : Colors.transparent,
                          borderRadius: BorderRadius.circular(9),
                        ),
                        alignment: Alignment.center,
                        child: Text(
                          'Katalog Kursus (${courses.length})',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                            color: exploreSubTab == 0
                                ? Colors.white
                                : TalentaTheme.slate600,
                          ),
                        ),
                      ),
                    ),
                  ),
                  Expanded(
                    child: GestureDetector(
                      onTap: () => onSubTabChanged(1),
                      child: Container(
                        padding: const EdgeInsets.symmetric(vertical: 9),
                        decoration: BoxDecoration(
                          color: exploreSubTab == 1
                              ? TalentaTheme.skyPrimary
                              : Colors.transparent,
                          borderRadius: BorderRadius.circular(9),
                        ),
                        alignment: Alignment.center,
                        child: Text(
                          'Jalur Karier (${roles.length})',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                            color: exploreSubTab == 1
                                ? Colors.white
                                : TalentaTheme.slate600,
                          ),
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 12),

            TextField(
              controller: catalogSearchCtrl,
              onChanged: (_) => onSearchChanged(),
              style: const TextStyle(fontSize: 12.5),
              decoration: InputDecoration(
                hintText: exploreSubTab == 0
                    ? 'Cari nama kursus atau skill (misal: Python, Docker)...'
                    : 'Cari nama karier, divisi, atau syarat skill...',
                prefixIcon: const Icon(Icons.search, size: 18),
                suffixIcon: catalogSearchCtrl.text.isNotEmpty
                    ? IconButton(
                        icon: const Icon(Icons.clear, size: 16),
                        onPressed: () {
                          catalogSearchCtrl.clear();
                          onSearchChanged();
                        },
                      )
                    : null,
              ),
            ),
            const SizedBox(height: 12),

            if (exploreSubTab == 0)
              ...filteredCourses.map((c) => CourseCardTile(course: c))
            else
              ...filteredRoles.map(
                (role) => Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: TalentaTheme.buildCard(
                    padding: const EdgeInsets.all(14),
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
                                role.division,
                                style: const TextStyle(
                                  fontSize: 10,
                                  fontWeight: FontWeight.w700,
                                  color: TalentaTheme.skyPrimary,
                                ),
                              ),
                            ),
                            Text(
                              role.careerLevel,
                              style: const TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w600,
                                color: TalentaTheme.slate500,
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 6),
                        Text(
                          role.title,
                          style: const TextStyle(
                            fontSize: 14.5,
                            fontWeight: FontWeight.w800,
                            color: TalentaTheme.slateNavy,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          role.description,
                          style: const TextStyle(fontSize: 11.5, color: TalentaTheme.slate600),
                        ),
                        const SizedBox(height: 10),
                        Text(
                          'Keahlian Wajib (${role.requiredSkills.length} Skill):',
                          style: const TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w700,
                            color: TalentaTheme.slate700,
                          ),
                        ),
                        const SizedBox(height: 6),
                        Wrap(
                          spacing: 6,
                          runSpacing: 6,
                          children: role.requiredSkills
                              .map(
                                (s) => Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                  decoration: BoxDecoration(
                                    color: TalentaTheme.slate100,
                                    borderRadius: BorderRadius.circular(6),
                                    border: Border.all(color: TalentaTheme.slate200),
                                  ),
                                  child: Text(
                                    s,
                                    style: const TextStyle(
                                      fontSize: 10.5,
                                      fontWeight: FontWeight.w600,
                                      color: TalentaTheme.slate700,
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
          ],
        ),
      ),
    );
  }
}
