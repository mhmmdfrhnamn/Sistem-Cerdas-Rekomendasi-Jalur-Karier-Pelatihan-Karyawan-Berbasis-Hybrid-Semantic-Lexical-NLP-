import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../models/talenta_models.dart';
import '../../services/api_service.dart';

class CoursesCrudTab extends StatefulWidget {
  final List<CourseModel> courses;
  final Future<void> Function() onRefresh;
  final Future<bool> Function(String entityType, String label) onConfirmDelete;
  final void Function(String msg, {bool isError}) onShowSnack;

  const CoursesCrudTab({
    super.key,
    required this.courses,
    required this.onRefresh,
    required this.onConfirmDelete,
    required this.onShowSnack,
  });

  @override
  State<CoursesCrudTab> createState() => _CoursesCrudTabState();
}

class _CoursesCrudTabState extends State<CoursesCrudTab> {
  final _searchCtrl = TextEditingController();

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  void _showCourseFormDialog({CourseModel? existing}) {
    final titleCtrl = TextEditingController(text: existing?.title ?? '');
    final skillCtrl = TextEditingController(text: existing?.targetSkill ?? '');
    final platformCtrl = TextEditingController(text: existing?.platform ?? 'Dicoding');
    final levelCtrl = TextEditingController(text: existing?.level ?? 'Intermediate');
    final hoursCtrl =
        TextEditingController(text: (existing?.durationHours ?? 12).toString());
    final urlCtrl =
        TextEditingController(text: existing?.courseUrl ?? 'https://www.dicoding.com');

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(
          existing != null ? 'Edit Kursus Pelatihan' : 'Tambah Kursus Pelatihan Baru',
          style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
        ),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: titleCtrl,
                style: const TextStyle(fontSize: 12.5),
                decoration: const InputDecoration(labelText: 'Judul Kursus'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: skillCtrl,
                style: const TextStyle(fontSize: 12.5),
                decoration: const InputDecoration(labelText: 'Target Keahlian (Skill)'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: platformCtrl,
                style: const TextStyle(fontSize: 12.5),
                decoration: const InputDecoration(labelText: 'Platform Penyedia'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: levelCtrl,
                style: const TextStyle(fontSize: 12.5),
                decoration: const InputDecoration(
                  labelText: 'Level (Beginner/Intermediate/Advanced)',
                ),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: hoursCtrl,
                keyboardType: TextInputType.number,
                style: const TextStyle(fontSize: 12.5),
                decoration: const InputDecoration(labelText: 'Durasi Belajar (Jam)'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: urlCtrl,
                style: const TextStyle(fontSize: 12.5),
                decoration: const InputDecoration(labelText: 'URL Materi Kursus'),
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Batal'),
          ),
          ElevatedButton(
            onPressed: () async {
              final titleVal = titleCtrl.text.trim();
              final skillVal = skillCtrl.text.trim();
              final platformVal = platformCtrl.text.trim();
              final levelVal = levelCtrl.text.trim();
              final durationVal = int.tryParse(hoursCtrl.text.trim()) ?? 12;
              final urlVal = urlCtrl.text.trim();

              if (titleVal.isEmpty || skillVal.isEmpty) {
                widget.onShowSnack(
                  'Judul kursus dan target keahlian wajib diisi.',
                  isError: true,
                );
                return;
              }
              Navigator.pop(ctx);
              try {
                if (existing != null) {
                  await ApiService.updateCourse(
                    id: existing.id,
                    title: titleVal,
                    platform: platformVal,
                    targetSkill: skillVal,
                    level: levelVal,
                    durationHours: durationVal,
                    courseUrl: urlVal,
                  );
                  widget.onShowSnack('Kursus "$titleVal" berhasil diperbarui.');
                } else {
                  await ApiService.createCourse(
                    title: titleVal,
                    platform: platformVal,
                    targetSkill: skillVal,
                    level: levelVal,
                    durationHours: durationVal,
                    courseUrl: urlVal,
                  );
                  widget.onShowSnack('Kursus "$titleVal" berhasil ditambahkan.');
                }
                await widget.onRefresh();
              } catch (e) {
                widget.onShowSnack(
                  e.toString().replaceAll('Exception: ', ''),
                  isError: true,
                );
              }
            },
            child: const Text('Simpan Kursus'),
          ),
        ],
      ),
    ).then((_) {
      titleCtrl.dispose();
      skillCtrl.dispose();
      platformCtrl.dispose();
      levelCtrl.dispose();
      hoursCtrl.dispose();
      urlCtrl.dispose();
    });
  }

  @override
  Widget build(BuildContext context) {
    final q = _searchCtrl.text.trim().toLowerCase();
    final filtered = widget.courses.where((c) {
      if (q.isEmpty) return true;
      return c.title.toLowerCase().contains(q) ||
          c.targetSkill.toLowerCase().contains(q) ||
          c.platform.toLowerCase().contains(q);
    }).toList();

    return RefreshIndicator(
      onRefresh: widget.onRefresh,
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Kelola Katalog Kursus (${widget.courses.length})',
                        style: const TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w800,
                          color: TalentaTheme.slateNavy,
                        ),
                      ),
                      const Text(
                        'Tambah, edit, atau hapus modul pelatihan gratis penutup gap',
                        style: TextStyle(fontSize: 11, color: TalentaTheme.slate500),
                      ),
                    ],
                  ),
                ),
                ElevatedButton.icon(
                  onPressed: () => _showCourseFormDialog(),
                  icon: const Icon(Icons.add, size: 16),
                  label: const Text('Tambah'),
                ),
              ],
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _searchCtrl,
              onChanged: (_) => setState(() {}),
              style: const TextStyle(fontSize: 12.5),
              decoration: const InputDecoration(
                hintText: 'Cari judul kursus, target skill, atau platform...',
                prefixIcon: Icon(Icons.search, size: 18),
              ),
            ),
            const SizedBox(height: 12),
            ...filtered.map(
              (crs) => Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: TalentaTheme.buildCard(
                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 4),
                  child: ListTile(
                    title: Text(
                      crs.title,
                      style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12.5),
                    ),
                    subtitle: Text(
                      'Skill: ${crs.targetSkill} • ${crs.platform} • ${crs.level} (${crs.durationHours} Jam)',
                      style: const TextStyle(fontSize: 11, color: TalentaTheme.slate500),
                    ),
                    trailing: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        IconButton(
                          tooltip: 'Edit Kursus',
                          icon: const Icon(
                            Icons.edit_outlined,
                            color: TalentaTheme.skyPrimary,
                            size: 18,
                          ),
                          onPressed: () => _showCourseFormDialog(existing: crs),
                        ),
                        IconButton(
                          tooltip: 'Hapus Kursus',
                          icon: const Icon(
                            Icons.delete_outline,
                            color: TalentaTheme.roseGap,
                            size: 18,
                          ),
                          onPressed: () async {
                            if (await widget.onConfirmDelete('Kursus', crs.title)) {
                              try {
                                await ApiService.deleteCourse(crs.id);
                                widget.onShowSnack('Kursus "${crs.title}" telah dihapus.');
                                await widget.onRefresh();
                              } catch (e) {
                                widget.onShowSnack(
                                  e.toString().replaceAll('Exception: ', ''),
                                  isError: true,
                                );
                              }
                            }
                          },
                        ),
                      ],
                    ),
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
