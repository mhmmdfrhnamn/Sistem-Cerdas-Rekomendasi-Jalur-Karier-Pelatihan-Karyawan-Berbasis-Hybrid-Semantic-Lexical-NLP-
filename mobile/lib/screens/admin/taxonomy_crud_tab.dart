import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../models/talenta_models.dart';
import '../../services/api_service.dart';
import '../../widgets/dokterian_components.dart';

class TaxonomyCrudTab extends StatefulWidget {
  final List<SkillTaxonomyModel> taxonomies;
  final int? totalCount;
  final bool isLoadingMore;
  final VoidCallback? onLoadMore;
  final String? loadError;
  final Future<void> Function() onRefresh;
  final Future<bool> Function(String entityType, String label) onConfirmDelete;
  final void Function(String msg, {bool isError}) onShowSnack;

  const TaxonomyCrudTab({
    super.key,
    required this.taxonomies,
    this.totalCount,
    this.isLoadingMore = false,
    this.onLoadMore,
    this.loadError,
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

    bool isSubmitting = false;
    String? dialogError;

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
          title: Text(
            existing != null
                ? 'Edit Kamus Skill: ${existing.canonicalName}'
                : 'Tambah Kata Kunci & Sinonim Skill',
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
              onPressed: isSubmitting ? null : () => Navigator.pop(ctx),
              child: const Text('Batal'),
            ),
            ElevatedButton(
              onPressed: isSubmitting
                  ? null
                  : () async {
                      final nameVal = nameCtrl.text.trim();
                      final catVal = catCtrl.text.trim();
                      if (nameVal.isEmpty) {
                        setDialogState(() {
                          dialogError = 'Nama keahlian utama wajib diisi.';
                        });
                        return;
                      }
                      final aliases = aliasCtrl.text
                          .split(',')
                          .map((s) => s.trim().toLowerCase())
                          .where((s) => s.isNotEmpty)
                          .toList();
                      final finalAliases =
                          aliases.isEmpty ? [nameVal.toLowerCase()] : aliases;

                      setDialogState(() {
                        isSubmitting = true;
                        dialogError = null;
                      });
                      try {
                        if (existing != null) {
                          await ApiService.updateTaxonomy(
                            id: existing.id,
                            canonicalName: nameVal,
                            category: catVal,
                            aliases: finalAliases,
                          );
                          if (ctx.mounted) Navigator.pop(ctx);
                          widget.onShowSnack('Kamus skill "$nameVal" berhasil diperbarui.');
                        } else {
                          await ApiService.createTaxonomy(
                            canonicalName: nameVal,
                            category: catVal,
                            aliases: finalAliases,
                          );
                          if (ctx.mounted) Navigator.pop(ctx);
                          widget.onShowSnack('Kamus skill "$nameVal" berhasil ditambahkan.');
                        }
                        await widget.onRefresh();
                      } catch (e) {
                        setDialogState(() {
                          isSubmitting = false;
                          dialogError = e.toString().replaceAll('Exception: ', '');
                        });
                      }
                    },
              child: Text(isSubmitting ? 'Menyimpan...' : 'Simpan ke Kamus'),
            ),
          ],
        ),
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
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            DokterianSectionHeader(
              title: 'Kamus Kata Kunci & Sinonim (${widget.totalCount ?? widget.taxonomies.length})',
              subtitle: 'AI mengenali variasi singkatan skill di CV tanpa rumus rumit',
              trailing: ElevatedButton.icon(
                onPressed: () => _showTaxonomyFormDialog(),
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
                hintText: 'Cari keahlian atau singkatan (misal: k8s, python, react)...',
                prefixIcon: Icon(Icons.search, size: 18),
              ),
            ),
            const SizedBox(height: 12),
            if (widget.loadError != null && widget.taxonomies.isEmpty) ...[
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
                        'Gagal memuat kamus skill: ${widget.loadError}',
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
                  widget.taxonomies.isEmpty
                      ? 'Belum ada istilah kamus skill yang tercatat.'
                      : 'Tidak ada istilah kamus yang cocok dengan pencarian.',
                  textAlign: TextAlign.center,
                  style: const TextStyle(fontSize: 12, color: TalentaTheme.slate500),
                ),
              ),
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
            if (q.isEmpty &&
                widget.onLoadMore != null &&
                widget.taxonomies.length < (widget.totalCount ?? widget.taxonomies.length))
              Padding(
                padding: const EdgeInsets.only(top: 6),
                child: DokterianSoftPillButton(
                  label: widget.isLoadingMore
                      ? 'Memuat...'
                      : 'Muat Lebih Banyak (${widget.taxonomies.length} / ${widget.totalCount ?? widget.taxonomies.length})',
                  onPressed: widget.isLoadingMore ? null : widget.onLoadMore,
                ),
              ),
          ],
        ),
      ),
    );
  }
}
