import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../models/talenta_models.dart';
import '../../services/api_service.dart';
import '../../widgets/dokterian_components.dart';

class CoursesCrudTab extends StatefulWidget {
  final List<CourseModel> courses;
  final int? totalCount;
  final bool isLoadingMore;
  final VoidCallback? onLoadMore;
  final String? loadError;
  final Future<void> Function() onRefresh;
  final Future<bool> Function(String entityType, String label) onConfirmDelete;
  final void Function(String msg, {bool isError}) onShowSnack;

  const CoursesCrudTab({
    super.key,
    required this.courses,
    this.totalCount,
    this.isLoadingMore = false,
    this.onLoadMore,
    this.loadError,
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

    bool isSubmitting = false;
    String? dialogError;

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
          title: Text(
            existing != null ? 'Edit Kursus Pelatihan' : 'Tambah Kursus Pelatihan Baru',
            style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
          ),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                if (dialogError != null) ...[
                  Container(
                    padding: const EdgeInsets.all(10),
                    decoration: BoxDecoration(
                      color: TalentaTheme.roseBg,
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Text(
                      dialogError!,
                      style: const TextStyle(
                        fontSize: 11.5,
                        fontWeight: FontWeight.w700,
                        color: TalentaTheme.roseGap,
                      ),
                    ),
                  ),
                  const SizedBox(height: 10),
                ],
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
              onPressed: isSubmitting ? null : () => Navigator.pop(ctx),
              child: const Text('Batal'),
            ),
            ElevatedButton(
              onPressed: isSubmitting
                  ? null
                  : () async {
                      final titleVal = titleCtrl.text.trim();
                      final skillVal = skillCtrl.text.trim();
                      final platformVal = platformCtrl.text.trim();
                      final levelVal = levelCtrl.text.trim();
                      final durationVal = int.tryParse(hoursCtrl.text.trim()) ?? 12;
                      final urlVal = urlCtrl.text.trim();

                      if (titleVal.isEmpty || skillVal.isEmpty) {
                        setDialogState(() {
                          dialogError = 'Judul kursus dan target keahlian wajib diisi.';
                        });
                        return;
                      }
                      setDialogState(() {
                        isSubmitting = true;
                        dialogError = null;
                      });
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
                          if (ctx.mounted) Navigator.pop(ctx);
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
                          if (ctx.mounted) Navigator.pop(ctx);
                          widget.onShowSnack('Kursus "$titleVal" berhasil ditambahkan.');
                        }
                        await widget.onRefresh();
                      } catch (e) {
                        setDialogState(() {
                          isSubmitting = false;
                          dialogError = e.toString().replaceAll('Exception: ', '');
                        });
                      }
                    },
              child: Text(isSubmitting ? 'Menyimpan...' : 'Simpan Kursus'),
            ),
          ],
        ),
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
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            DokterianSectionHeader(
              title: 'Kelola Katalog Kursus (${widget.totalCount ?? widget.courses.length})',
              subtitle: 'Tambah, edit, atau hapus modul pelatihan gratis penutup gap',
              trailing: ElevatedButton.icon(
                onPressed: () => _showCourseFormDialog(),
                icon: const Icon(Icons.add, size: 16),
                label: const Text('Tambah'),
              ),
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
            if (widget.loadError != null && widget.courses.isEmpty) ...[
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
                        'Gagal memuat katalog kursus: ${widget.loadError}',
                        style: const TextStyle(
                          fontSize: 11.5,
                          fontWeight: FontWeight.w700,
                          color: TalentaTheme.roseGap,
                        ),
                      ),
                    ),
                    TextButton(
                      onPressed: widget.onRefresh,
                      child: const Text('Coba Lagi', style: TextStyle(fontSize: 11.5)),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 12),
            ],
            if (filtered.isEmpty)
              TalentaTheme.buildCard(
                padding: const EdgeInsets.all(20),
                child: Text(
                  widget.courses.isEmpty
                      ? 'Belum ada kursus pelatihan yang tercatat.'
                      : 'Tidak ada kursus pelatihan yang cocok dengan pencarian.',
                  textAlign: TextAlign.center,
                  style: const TextStyle(fontSize: 12, color: TalentaTheme.slate500),
                ),
              ),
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
            if (q.isEmpty &&
                widget.onLoadMore != null &&
                widget.courses.length < (widget.totalCount ?? widget.courses.length))
              Padding(
                padding: const EdgeInsets.only(top: 6),
                child: DokterianSoftPillButton(
                  label: widget.isLoadingMore
                      ? 'Memuat...'
                      : 'Muat Lebih Banyak (${widget.courses.length} / ${widget.totalCount ?? widget.courses.length})',
                  onPressed: widget.isLoadingMore ? null : widget.onLoadMore,
                ),
              ),
          ],
        ),
      ),
    );
  }
}
