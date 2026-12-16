import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../models/talenta_models.dart';
import '../../services/api_service.dart';

class TaxonomyCrudTab extends StatefulWidget {
  final List<SkillTaxonomyModel> taxonomies;
  final Future<void> Function() onRefresh;
  final Future<bool> Function(String entityType, String label) onConfirmDelete;
  final void Function(String msg, {bool isError}) onShowSnack;

  const TaxonomyCrudTab({
    super.key,
    required this.taxonomies,
    required this.onRefresh,
    required this.onConfirmDelete,
    required this.onShowSnack,
  });

  @override
  State<TaxonomyCrudTab> createState() => _TaxonomyCrudTabState();
}

class _TaxonomyCrudTabState extends State<TaxonomyCrudTab> {
  final _searchCtrl = TextEditingController();

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  void _showTaxonomyFormDialog({SkillTaxonomyModel? existing}) {
    final nameCtrl = TextEditingController(text: existing?.canonicalName ?? '');
    final catCtrl = TextEditingController(text: existing?.category ?? 'Mobile & Frontend');
    final aliasCtrl = TextEditingController(
      text: existing != null ? existing.aliases.join(', ') : '',
    );

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(
          existing != null
              ? 'Edit Kamus Skill: ${existing.canonicalName}'
              : 'Tambah Kata Kunci & Sinonim Skill',
          style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
        ),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: nameCtrl,
                style: const TextStyle(fontSize: 12.5),
                decoration: const InputDecoration(
                  labelText: 'Nama Keahlian Utama (Contoh: Flutter)',
                ),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: catCtrl,
                style: const TextStyle(fontSize: 12.5),
                decoration: const InputDecoration(labelText: 'Kategori Keahlian'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: aliasCtrl,
                style: const TextStyle(fontSize: 12.5),
                decoration: const InputDecoration(
                  labelText: 'Variasi Kata / Singkatan di CV (Pisahkan koma)',
                  hintText: 'flutter, flutter sdk, dart flutter',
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
              final nameVal = nameCtrl.text.trim();
              final catVal = catCtrl.text.trim();
              if (nameVal.isEmpty) {
                widget.onShowSnack('Nama keahlian utama wajib diisi.', isError: true);
                return;
              }
              final aliases = aliasCtrl.text
                  .split(',')
                  .map((s) => s.trim().toLowerCase())
                  .where((s) => s.isNotEmpty)
                  .toList();
              final finalAliases =
                  aliases.isEmpty ? [nameVal.toLowerCase()] : aliases;

              Navigator.pop(ctx);
              try {
                if (existing != null) {
                  await ApiService.updateTaxonomy(
                    id: existing.id,
                    canonicalName: nameVal,
                    category: catVal,
                    aliases: finalAliases,
                  );
                  widget.onShowSnack('Kamus skill "$nameVal" berhasil diperbarui.');
                } else {
                  await ApiService.createTaxonomy(
                    canonicalName: nameVal,
                    category: catVal,
                    aliases: finalAliases,
                  );
                  widget.onShowSnack('Kamus skill "$nameVal" berhasil ditambahkan.');
                }
                await widget.onRefresh();
              } catch (e) {
                widget.onShowSnack(
                  e.toString().replaceAll('Exception: ', ''),
                  isError: true,
                );
              }
            },
            child: const Text('Simpan ke Kamus'),
          ),
        ],
      ),
    ).then((_) {
      nameCtrl.dispose();
      catCtrl.dispose();
      aliasCtrl.dispose();
    });
  }

  @override
  Widget build(BuildContext context) {
    final q = _searchCtrl.text.trim().toLowerCase();
    final filtered = widget.taxonomies.where((t) {
      if (q.isEmpty) return true;
      return t.canonicalName.toLowerCase().contains(q) ||
          t.category.toLowerCase().contains(q) ||
          t.aliases.any((a) => a.toLowerCase().contains(q));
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
                        'Kamus Kata Kunci & Sinonim (${widget.taxonomies.length})',
                        style: const TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w800,
                          color: TalentaTheme.slateNavy,
                        ),
                      ),
                      const Text(
                        'AI mengenali variasi singkatan skill di CV tanpa rumus rumit',
                        style: TextStyle(fontSize: 11, color: TalentaTheme.slate500),
                      ),
                    ],
                  ),
                ),
                ElevatedButton.icon(
                  onPressed: () => _showTaxonomyFormDialog(),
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
                hintText: 'Cari keahlian atau singkatan (misal: k8s, python, react)...',
                prefixIcon: Icon(Icons.search, size: 18),
              ),
            ),
            const SizedBox(height: 12),
            ...filtered.map(
              (tax) => Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: TalentaTheme.buildCard(
                  padding: const EdgeInsets.all(13),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Expanded(
                            child: Text(
                              tax.canonicalName,
                              style: const TextStyle(
                                fontWeight: FontWeight.w800,
                                fontSize: 13.5,
                                color: TalentaTheme.slateNavy,
                              ),
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                            decoration: BoxDecoration(
                              color: TalentaTheme.purpleBg,
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              tax.category,
                              style: const TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.w700,
                                color: TalentaTheme.purpleAdmin,
                              ),
                            ),
                          ),
                          IconButton(
                            tooltip: 'Edit Kamus Skill',
                            onPressed: () => _showTaxonomyFormDialog(existing: tax),
                            icon: const Icon(
                              Icons.edit_outlined,
                              size: 17,
                              color: TalentaTheme.skyPrimary,
                            ),
                          ),
                          IconButton(
                            tooltip: 'Hapus Kamus Skill',
                            onPressed: () async {
                              if (await widget.onConfirmDelete(
                                'Kamus Skill',
                                tax.canonicalName,
                              )) {
                                try {
                                  await ApiService.deleteTaxonomy(tax.id);
                                  widget.onShowSnack(
                                    'Kamus skill "${tax.canonicalName}" telah dihapus.',
                                  );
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
                              size: 17,
                              color: TalentaTheme.roseGap,
                            ),
                          ),
                        ],
                      ),
                      const Text(
                        'Variasi Kata di CV yang Dikenali Otomatis:',
                        style: TextStyle(fontSize: 10.5, color: TalentaTheme.slate500),
                      ),
                      const SizedBox(height: 6),
                      Wrap(
                        spacing: 6,
                        runSpacing: 6,
                        children: tax.aliases
                            .map(
                              (a) => Container(
                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                                decoration: BoxDecoration(
                                  color: TalentaTheme.skyLight,
                                  borderRadius: BorderRadius.circular(6),
                                ),
                                child: Text(
                                  a,
                                  style: const TextStyle(
                                    fontSize: 10.5,
                                    fontFamily: 'monospace',
                                    fontWeight: FontWeight.w600,
                                    color: TalentaTheme.skyPrimary,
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
