import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../models/talenta_models.dart';
import '../../services/api_service.dart';
import '../../widgets/dokterian_components.dart';

class RolesCrudTab extends StatefulWidget {
  final List<JobRoleModel> roles;
  final int? totalCount;
  final bool isLoadingMore;
  final VoidCallback? onLoadMore;
  final String? loadError;
  final Future<void> Function() onRefresh;
  final Future<bool> Function(String entityType, String label) onConfirmDelete;
  final void Function(String msg, {bool isError}) onShowSnack;

  const RolesCrudTab({
    super.key,
    required this.roles,
    this.totalCount,
    this.isLoadingMore = false,
    this.onLoadMore,
    this.loadError,
    required this.onRefresh,
    required this.onConfirmDelete,
    required this.onShowSnack,
  });

  @override
  State<RolesCrudTab> createState() => _RolesCrudTabState();
}

class _RolesCrudTabState extends State<RolesCrudTab> {
  final _searchCtrl = TextEditingController();

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  void _showRoleFormDialog({JobRoleModel? existing}) {
    final titleCtrl = TextEditingController(text: existing?.title ?? '');
    final divCtrl =
        TextEditingController(text: existing?.division ?? 'Software Engineering');
    final levelCtrl =
        TextEditingController(text: existing?.careerLevel ?? 'Mid-Senior');
    final descCtrl = TextEditingController(text: existing?.description ?? '');
    final skillsCtrl = TextEditingController(
      text: existing != null
          ? existing.requiredSkills.join(', ')
          : 'Python, FastAPI, PostgreSQL, Docker',
    );

    bool isSubmitting = false;
    String? dialogError;

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
          title: Text(
            existing != null ? 'Edit Jabatan: ${existing.title}' : 'Tambah Jabatan Baru',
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
                  decoration: const InputDecoration(labelText: 'Nama Posisi Jabatan'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: divCtrl,
                  style: const TextStyle(fontSize: 12.5),
                  decoration: const InputDecoration(labelText: 'Divisi / Bidang'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: levelCtrl,
                  style: const TextStyle(fontSize: 12.5),
                  decoration: const InputDecoration(labelText: 'Tingkatan Level'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: descCtrl,
                  maxLines: 2,
                  style: const TextStyle(fontSize: 12.5),
                  decoration: const InputDecoration(labelText: 'Deskripsi Singkat'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: skillsCtrl,
                  style: const TextStyle(fontSize: 12.5),
                  decoration: const InputDecoration(
                    labelText: 'Syarat Keahlian Wajib (Pisahkan koma)',
                  ),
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
                      final divVal = divCtrl.text.trim();
                      final levelVal = levelCtrl.text.trim();
                      final descVal = descCtrl.text.trim();
                      final skills = skillsCtrl.text
                          .split(',')
                          .map((s) => s.trim())
                          .where((s) => s.isNotEmpty)
                          .toList();
                      if (titleVal.isEmpty || skills.isEmpty) {
                        setDialogState(() {
                          dialogError = 'Nama jabatan dan minimal 1 skill wajib diisi.';
                        });
                        return;
                      }

                      setDialogState(() {
                        isSubmitting = true;
                        dialogError = null;
                      });
                      try {
                        if (existing != null) {
                          await ApiService.updateRole(
                            id: existing.id,
                            title: titleVal,
                            division: divVal,
                            careerLevel: levelVal,
                            description: descVal,
                            requiredSkills: skills,
                          );
                          if (ctx.mounted) Navigator.pop(ctx);
                          widget.onShowSnack('Jabatan "$titleVal" berhasil diperbarui.');
                        } else {
                          await ApiService.createRole(
                            title: titleVal,
                            division: divVal,
                            careerLevel: levelVal,
                            description: descVal.isEmpty
                                ? 'Standar posisi $titleVal'
                                : descVal,
                            requiredSkills: skills,
                          );
                          if (ctx.mounted) Navigator.pop(ctx);
                          widget.onShowSnack('Jabatan "$titleVal" berhasil ditambahkan.');
                        }
                        await widget.onRefresh();
                      } catch (e) {
                        setDialogState(() {
                          isSubmitting = false;
                          dialogError = e.toString().replaceAll('Exception: ', '');
                        });
                      }
                    },
              child: Text(isSubmitting ? 'Menyimpan...' : 'Simpan Jabatan'),
            ),
          ],
        ),
      ),
    ).then((_) {
      titleCtrl.dispose();
      divCtrl.dispose();
      levelCtrl.dispose();
      descCtrl.dispose();
      skillsCtrl.dispose();
    });
  }

  @override
  Widget build(BuildContext context) {
    final q = _searchCtrl.text.trim().toLowerCase();
    final filtered = widget.roles.where((r) {
      if (q.isEmpty) return true;
      return r.title.toLowerCase().contains(q) || r.division.toLowerCase().contains(q);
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
              title: 'Daftar Standar Posisi Jabatan (${widget.totalCount ?? widget.roles.length})',
              subtitle: 'Tambah, ubah, atau hapus jabatan beserta syarat keahliannya',
              trailing: ElevatedButton.icon(
                onPressed: () => _showRoleFormDialog(),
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
                hintText: 'Cari nama jabatan atau divisi...',
                prefixIcon: Icon(Icons.search, size: 18),
              ),
            ),
            const SizedBox(height: 12),
            if (widget.loadError != null && widget.roles.isEmpty) ...[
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
                        'Gagal memuat daftar jabatan: ${widget.loadError}',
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
                  widget.roles.isEmpty
                      ? 'Belum ada posisi jabatan yang tercatat.'
                      : 'Tidak ada posisi jabatan yang cocok dengan pencarian.',
                  textAlign: TextAlign.center,
                  style: const TextStyle(fontSize: 12, color: TalentaTheme.slate500),
                ),
              ),
            ...filtered.map(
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
                              '${role.careerLevel} • ${role.division}',
                              style: const TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.w700,
                                color: TalentaTheme.skyPrimary,
                              ),
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                            decoration: BoxDecoration(
                              color: TalentaTheme.emeraldBg,
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: const Text(
                              'Aktif',
                              style: TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.w700,
                                color: TalentaTheme.emeraldMatch,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),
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
                      Wrap(
                        spacing: 6,
                        runSpacing: 6,
                        children: role.requiredSkills
                            .map(
                              (s) => Container(
                                padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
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
                      const Divider(height: 20),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.end,
                        children: [
                          TextButton.icon(
                            onPressed: () => _showRoleFormDialog(existing: role),
                            icon: const Icon(Icons.edit_outlined, size: 15),
                            label: const Text('Edit Jabatan', style: TextStyle(fontSize: 11.5)),
                          ),
                          const SizedBox(width: 6),
                          TextButton.icon(
                            onPressed: () async {
                              if (await widget.onConfirmDelete('Jabatan', role.title)) {
                                try {
                                  final msg = await ApiService.deleteRole(role.id);
                                  widget.onShowSnack(msg);
                                  await widget.onRefresh();
                                } catch (e) {
                                  widget.onShowSnack(
                                    e.toString().replaceAll('Exception: ', ''),
                                    isError: true,
                                  );
                                }
                              }
                            },
                            icon: const Icon(
                              Icons.delete_outline,
                              size: 15,
                              color: TalentaTheme.roseGap,
                            ),
                            label: const Text(
                              'Hapus',
                              style: TextStyle(fontSize: 11.5, color: TalentaTheme.roseGap),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
            ),
            if (q.isEmpty &&
                widget.onLoadMore != null &&
                widget.roles.length < (widget.totalCount ?? widget.roles.length))
              Padding(
                padding: const EdgeInsets.only(top: 6),
                child: DokterianSoftPillButton(
                  label: widget.isLoadingMore
                      ? 'Memuat...'
                      : 'Muat Lebih Banyak (${widget.roles.length} / ${widget.totalCount ?? widget.roles.length})',
                  onPressed: widget.isLoadingMore ? null : widget.onLoadMore,
                ),
              ),
          ],
        ),
      ),
    );
  }
}
