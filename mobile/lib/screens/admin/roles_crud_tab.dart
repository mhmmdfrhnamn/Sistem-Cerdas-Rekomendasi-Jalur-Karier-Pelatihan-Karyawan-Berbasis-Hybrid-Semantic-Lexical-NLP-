import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../models/talenta_models.dart';
import '../../services/api_service.dart';

class RolesCrudTab extends StatefulWidget {
  final List<JobRoleModel> roles;
  final Future<void> Function() onRefresh;
  final Future<bool> Function(String entityType, String label) onConfirmDelete;
  final void Function(String msg, {bool isError}) onShowSnack;

  const RolesCrudTab({
    super.key,
    required this.roles,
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

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(
          existing != null ? 'Edit Jabatan: ${existing.title}' : 'Tambah Jabatan Baru',
          style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
        ),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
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
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Batal'),
          ),
          ElevatedButton(
            onPressed: () async {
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
                widget.onShowSnack(
                  'Nama jabatan dan minimal 1 skill wajib diisi.',
                  isError: true,
                );
                return;
              }

              Navigator.pop(ctx);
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
                  widget.onShowSnack('Jabatan "$titleVal" berhasil ditambahkan.');
                }
                await widget.onRefresh();
              } catch (e) {
                widget.onShowSnack(
                  e.toString().replaceAll('Exception: ', ''),
                  isError: true,
                );
              }
            },
            child: const Text('Simpan Jabatan'),
          ),
        ],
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
                        'Daftar Standar Posisi Jabatan (${widget.roles.length})',
                        style: const TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w800,
                          color: TalentaTheme.slateNavy,
                        ),
                      ),
                      const Text(
                        'Tambah, ubah, atau hapus jabatan beserta syarat keahliannya',
                        style: TextStyle(fontSize: 11, color: TalentaTheme.slate500),
                      ),
                    ],
                  ),
                ),
                ElevatedButton.icon(
                  onPressed: () => _showRoleFormDialog(),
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
                hintText: 'Cari nama jabatan atau divisi...',
                prefixIcon: Icon(Icons.search, size: 18),
              ),
            ),
            const SizedBox(height: 12),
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
          ],
        ),
      ),
    );
  }
}
