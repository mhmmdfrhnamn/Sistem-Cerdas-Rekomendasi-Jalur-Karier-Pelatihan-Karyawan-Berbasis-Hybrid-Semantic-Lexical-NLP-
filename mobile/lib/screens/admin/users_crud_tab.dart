import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../models/talenta_models.dart';
import '../../services/api_service.dart';
import '../../widgets/dokterian_components.dart';

class UsersCrudTab extends StatefulWidget {
  final UserProfile currentUser;
  final List<UserProfile> users;
  final int? totalCount;
  final bool isLoadingMore;
  final VoidCallback? onLoadMore;
  final String? loadError;
  final Future<void> Function() onRefresh;
  final Future<bool> Function(String entityType, String label) onConfirmDelete;
  final void Function(String msg, {bool isError}) onShowSnack;

  const UsersCrudTab({
    super.key,
    required this.currentUser,
    required this.users,
    this.totalCount,
    this.isLoadingMore = false,
    this.onLoadMore,
    required this.loadError,
    required this.onRefresh,
    required this.onConfirmDelete,
    required this.onShowSnack,
  });

  @override
  State<UsersCrudTab> createState() => _UsersCrudTabState();
}

class _UsersCrudTabState extends State<UsersCrudTab> {
  final _searchCtrl = TextEditingController();

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  void _showCreateUserDialog() {
    final nameCtrl = TextEditingController();
    final emailCtrl = TextEditingController();
    final titleCtrl = TextEditingController();
    final passwordCtrl = TextEditingController();
    String selectedRole = 'hrd';
    bool isSubmitting = false;
    String? dialogError;

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
          title: const Text(
            'Buat Akun Pengguna Baru',
            style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800),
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
                  decoration: const InputDecoration(labelText: 'Nama Lengkap'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: emailCtrl,
                  keyboardType: TextInputType.emailAddress,
                  style: const TextStyle(fontSize: 12.5),
                  decoration: const InputDecoration(labelText: 'Alamat Email'),
                ),
                const SizedBox(height: 10),
                DropdownButtonFormField<String>(
                  initialValue: selectedRole,
                  decoration: const InputDecoration(labelText: 'Peran Akun (Role)'),
                  items: const [
                    DropdownMenuItem(value: 'hrd', child: Text('Manajer HRD')),
                    DropdownMenuItem(value: 'admin', child: Text('Admin Sistem')),
                    DropdownMenuItem(value: 'employee', child: Text('Karyawan / Kandidat')),
                  ],
                  onChanged: isSubmitting
                      ? null
                      : (val) {
                          if (val != null) setDialogState(() => selectedRole = val);
                        },
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: titleCtrl,
                  style: const TextStyle(fontSize: 12.5),
                  decoration: const InputDecoration(labelText: 'Jabatan (Opsional)'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: passwordCtrl,
                  obscureText: true,
                  style: const TextStyle(fontSize: 12.5),
                  decoration: const InputDecoration(
                    labelText: 'Kata Sandi Awal (min. 8 huruf & angka)',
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
                      final name = nameCtrl.text.trim();
                      final email = emailCtrl.text.trim();
                      final password = passwordCtrl.text;
                      if (name.length < 2 || email.isEmpty || password.length < 8) {
                        setDialogState(() {
                          dialogError =
                              'Lengkapi nama (min. 2 huruf), email valid, dan sandi minimal 8 karakter.';
                        });
                        return;
                      }
                      setDialogState(() {
                        isSubmitting = true;
                        dialogError = null;
                      });
                      try {
                        final created = await ApiService.adminCreateUser(
                          fullName: name,
                          email: email,
                          password: password,
                          role: selectedRole,
                          currentTitle: titleCtrl.text.trim(),
                        );
                        if (ctx.mounted) Navigator.pop(ctx);
                        widget.onShowSnack('Akun "${created.fullName}" berhasil dibuat.');
                        await widget.onRefresh();
                      } catch (e) {
                        setDialogState(() {
                          isSubmitting = false;
                          dialogError = e.toString().replaceAll('Exception: ', '');
                        });
                      }
                    },
              child: Text(isSubmitting ? 'Menyimpan...' : 'Buat Akun'),
            ),
          ],
        ),
      ),
    ).then((_) {
      nameCtrl.dispose();
      emailCtrl.dispose();
      titleCtrl.dispose();
      passwordCtrl.dispose();
    });
  }

  @override
  Widget build(BuildContext context) {
    final q = _searchCtrl.text.trim().toLowerCase();
    final filtered = widget.users.where((u) {
      if (q.isEmpty) return true;
      return u.fullName.toLowerCase().contains(q) ||
          u.email.toLowerCase().contains(q) ||
          u.role.toLowerCase().contains(q);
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
              title: 'Manajemen Pengguna (${widget.totalCount ?? widget.users.length})',
              subtitle: 'Buat akun HRD/Admin resmi & atur peran RBAC',
              trailing: ElevatedButton.icon(
                onPressed: _showCreateUserDialog,
                icon: const Icon(Icons.person_add_alt_1_rounded, size: 16),
                label: const Text('Tambah'),
              ),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _searchCtrl,
              onChanged: (_) => setState(() {}),
              style: const TextStyle(fontSize: 12.5),
              decoration: const InputDecoration(
                hintText: 'Cari nama, email, atau peran...',
                prefixIcon: Icon(Icons.search, size: 18),
              ),
            ),
            const SizedBox(height: 12),
            if (widget.loadError != null && widget.users.isEmpty) ...[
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
                        'Gagal memuat akun: ${widget.loadError}',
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
                  widget.users.isEmpty
                      ? 'Belum ada akun pengguna yang tercatat.'
                      : 'Tidak ada akun pengguna yang cocok dengan pencarian.',
                  textAlign: TextAlign.center,
                  style: const TextStyle(fontSize: 12, color: TalentaTheme.slate500),
                ),
              ),
            ...filtered.map((user) {
              final isSelf = user.id == widget.currentUser.id;
              return Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: TalentaTheme.buildCard(
                  padding: const EdgeInsets.all(14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          CircleAvatar(
                            radius: 17,
                            backgroundColor: TalentaTheme.slateNavy,
                            child: Text(
                              user.fullName.isNotEmpty
                                  ? user.fullName[0].toUpperCase()
                                  : 'U',
                              style: const TextStyle(
                                color: TalentaTheme.limeAccent,
                                fontWeight: FontWeight.w800,
                                fontSize: 13,
                              ),
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Flexible(
                                      child: Text(
                                        user.fullName,
                                        overflow: TextOverflow.ellipsis,
                                        style: const TextStyle(
                                          fontWeight: FontWeight.w800,
                                          fontSize: 13.5,
                                          color: TalentaTheme.slateNavy,
                                        ),
                                      ),
                                    ),
                                    if (isSelf) ...[
                                      const SizedBox(width: 6),
                                      Container(
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 6,
                                          vertical: 2,
                                        ),
                                        decoration: BoxDecoration(
                                          color: TalentaTheme.emeraldBg,
                                          borderRadius: BorderRadius.circular(6),
                                        ),
                                        child: const Text(
                                          'Anda',
                                          style: TextStyle(
                                            fontSize: 9.5,
                                            fontWeight: FontWeight.w800,
                                            color: TalentaTheme.emeraldMatch,
                                          ),
                                        ),
                                      ),
                                    ],
                                  ],
                                ),
                                Text(
                                  '${user.email} • ${user.currentTitle}',
                                  overflow: TextOverflow.ellipsis,
                                  style: const TextStyle(
                                    fontSize: 11,
                                    color: TalentaTheme.slate500,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                      const Divider(height: 18),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          DropdownButton<String>(
                            value: user.role,
                            underline: const SizedBox.shrink(),
                            style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w700,
                              color: TalentaTheme.slateNavy,
                            ),
                            items: const [
                              DropdownMenuItem(value: 'employee', child: Text('Karyawan')),
                              DropdownMenuItem(value: 'hrd', child: Text('Manajer HRD')),
                              DropdownMenuItem(value: 'admin', child: Text('Admin Sistem')),
                            ],
                            onChanged: isSelf
                                ? null
                                : (nextRole) async {
                                    if (nextRole == null || nextRole == user.role) return;
                                    try {
                                      await ApiService.adminUpdateUserRole(
                                        userId: user.id,
                                        role: nextRole,
                                      );
                                      widget.onShowSnack(
                                        'Peran "${user.fullName}" diubah ke $nextRole.',
                                      );
                                      await widget.onRefresh();
                                    } catch (e) {
                                      widget.onShowSnack(
                                        e.toString().replaceAll('Exception: ', ''),
                                        isError: true,
                                      );
                                    }
                                  },
                          ),
                          TextButton.icon(
                            onPressed: isSelf
                                ? null
                                : () async {
                                    if (await widget.onConfirmDelete('Akun', user.email)) {
                                      try {
                                        final msg = await ApiService.adminDeleteUser(user.id);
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
                            icon: Icon(
                              Icons.delete_outline,
                              size: 16,
                              color: isSelf ? TalentaTheme.slate400 : TalentaTheme.roseGap,
                            ),
                            label: Text(
                              'Hapus',
                              style: TextStyle(
                                fontSize: 11.5,
                                color: isSelf ? TalentaTheme.slate400 : TalentaTheme.roseGap,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              );
            }),
            if (q.isEmpty &&
                widget.onLoadMore != null &&
                widget.users.length < (widget.totalCount ?? widget.users.length))
              Padding(
                padding: const EdgeInsets.only(top: 6),
                child: DokterianSoftPillButton(
                  label: widget.isLoadingMore
                      ? 'Memuat...'
                      : 'Muat Lebih Banyak (${widget.users.length} / ${widget.totalCount ?? widget.users.length})',
                  onPressed: widget.isLoadingMore ? null : widget.onLoadMore,
                ),
              ),
          ],
        ),
      ),
    );
  }
}
