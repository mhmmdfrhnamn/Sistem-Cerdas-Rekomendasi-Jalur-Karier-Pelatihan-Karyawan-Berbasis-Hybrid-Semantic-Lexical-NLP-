import 'package:flutter/material.dart';
import '../core/theme.dart';
import '../models/talenta_models.dart';
import '../services/api_service.dart';
import '../services/session_storage.dart';

Future<void> showProfileSettingsSheet(
  BuildContext context, {
  required UserProfile currentUser,
  Future<void> Function(UserProfile updated)? onProfileUpdated,
}) async {
  await showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    backgroundColor: Colors.white,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
    ),
    builder: (ctx) => _ProfileSettingsSheetBody(
      currentUser: currentUser,
      onProfileUpdated: onProfileUpdated,
    ),
  );
}

class _ProfileSettingsSheetBody extends StatefulWidget {
  final UserProfile currentUser;
  final Future<void> Function(UserProfile updated)? onProfileUpdated;

  const _ProfileSettingsSheetBody({
    required this.currentUser,
    this.onProfileUpdated,
  });

  @override
  State<_ProfileSettingsSheetBody> createState() =>
      _ProfileSettingsSheetBodyState();
}

class _ProfileSettingsSheetBodyState extends State<_ProfileSettingsSheetBody> {
  int _tabIndex = 0; // 0 = Edit Profil, 1 = Ganti Kata Sandi
  late UserProfile _activeUser;
  late final TextEditingController _nameCtrl;
  late final TextEditingController _titleCtrl;
  final _currentPwCtrl = TextEditingController();
  final _newPwCtrl = TextEditingController();
  final _confirmPwCtrl = TextEditingController();

  bool _isSaving = false;
  String? _successMsg;
  String? _errorMsg;

  @override
  void initState() {
    super.initState();
    _activeUser = widget.currentUser;
    _nameCtrl = TextEditingController(text: _activeUser.fullName);
    _titleCtrl = TextEditingController(text: _activeUser.currentTitle);
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _titleCtrl.dispose();
    _currentPwCtrl.dispose();
    _newPwCtrl.dispose();
    _confirmPwCtrl.dispose();
    super.dispose();
  }

  Future<void> _saveProfile() async {
    final fullName = _nameCtrl.text.trim();
    final title = _titleCtrl.text.trim();
    if (fullName.length < 2 || title.length < 2) {
      setState(() {
        _errorMsg = 'Nama lengkap dan jabatan minimal 2 karakter.';
        _successMsg = null;
      });
      return;
    }

    setState(() {
      _isSaving = true;
      _errorMsg = null;
      _successMsg = null;
    });
    try {
      final updated = await ApiService.updateProfile(
        fullName: fullName,
        currentTitle: title,
      );
      _activeUser = updated;
      if (widget.onProfileUpdated != null) {
        await widget.onProfileUpdated!(updated);
      }
      if (!mounted) return;
      setState(() {
        _successMsg = 'Profil berhasil diperbarui.';
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _errorMsg = e.toString().replaceAll('Exception: ', '');
      });
    } finally {
      if (mounted) setState(() => _isSaving = false);
    }
  }

  Future<void> _changePassword() async {
    final oldPw = _currentPwCtrl.text;
    final newPw = _newPwCtrl.text;
    final confirmPw = _confirmPwCtrl.text;

    if (oldPw.isEmpty || newPw.length < 8) {
      setState(() {
        _errorMsg = 'Isi sandi lama dan sandi baru minimal 8 karakter (huruf & angka).';
        _successMsg = null;
      });
      return;
    }
    if (newPw != confirmPw) {
      setState(() {
        _errorMsg = 'Konfirmasi kata sandi baru tidak cocok.';
        _successMsg = null;
      });
      return;
    }

    setState(() {
      _isSaving = true;
      _errorMsg = null;
      _successMsg = null;
    });
    try {
      final msg = await ApiService.changePassword(
        currentPassword: oldPw,
        newPassword: newPw,
      );
      final latestToken = ApiService.accessToken;
      if (latestToken != null && latestToken.isNotEmpty) {
        await SessionStorage.saveSession(_activeUser, latestToken);
      }
      if (!mounted) return;
      _currentPwCtrl.clear();
      _newPwCtrl.clear();
      _confirmPwCtrl.clear();
      setState(() {
        _successMsg = msg;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _errorMsg = e.toString().replaceAll('Exception: ', '');
      });
    } finally {
      if (mounted) setState(() => _isSaving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final bottomInset = MediaQuery.of(context).viewInsets.bottom;
    return Padding(
      padding: EdgeInsets.fromLTRB(20, 14, 20, bottomInset + 20),
      child: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Center(
              child: Container(
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: TalentaTheme.slate200,
                  borderRadius: BorderRadius.circular(4),
                ),
              ),
            ),
            const SizedBox(height: 14),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Profil & Keamanan Akun',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w800,
                          color: TalentaTheme.slateNavy,
                        ),
                      ),
                      Text(
                        _activeUser.email,
                        style: const TextStyle(
                          fontSize: 11.5,
                          color: TalentaTheme.slate500,
                        ),
                      ),
                    ],
                  ),
                ),
                IconButton(
                  onPressed: () => Navigator.pop(context),
                  icon: const Icon(Icons.close_rounded, size: 20),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: ChoiceChip(
                    label: const Center(child: Text('Edit Profil')),
                    selected: _tabIndex == 0,
                    onSelected: (_) => setState(() {
                      _tabIndex = 0;
                      _errorMsg = null;
                      _successMsg = null;
                    }),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: ChoiceChip(
                    label: const Center(child: Text('Ganti Sandi')),
                    selected: _tabIndex == 1,
                    onSelected: (_) => setState(() {
                      _tabIndex = 1;
                      _errorMsg = null;
                      _successMsg = null;
                    }),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            if (_successMsg != null) ...[
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: TalentaTheme.emeraldBg,
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Text(
                  _successMsg!,
                  style: const TextStyle(
                    fontSize: 11.5,
                    fontWeight: FontWeight.w700,
                    color: TalentaTheme.emeraldMatch,
                  ),
                ),
              ),
              const SizedBox(height: 10),
            ],
            if (_errorMsg != null) ...[
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: TalentaTheme.roseBg,
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Text(
                  _errorMsg!,
                  style: const TextStyle(
                    fontSize: 11.5,
                    fontWeight: FontWeight.w700,
                    color: TalentaTheme.roseGap,
                  ),
                ),
              ),
              const SizedBox(height: 10),
            ],
            if (_tabIndex == 0) ...[
              TextField(
                controller: _nameCtrl,
                decoration: const InputDecoration(labelText: 'Nama Lengkap'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: _titleCtrl,
                decoration: const InputDecoration(labelText: 'Jabatan / Posisi Saat Ini'),
              ),
              const SizedBox(height: 14),
              ElevatedButton(
                onPressed: _isSaving ? null : _saveProfile,
                child: Text(_isSaving ? 'Menyimpan...' : 'Simpan Profil'),
              ),
            ] else ...[
              TextField(
                controller: _currentPwCtrl,
                obscureText: true,
                decoration: const InputDecoration(labelText: 'Kata Sandi Saat Ini'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: _newPwCtrl,
                obscureText: true,
                decoration: const InputDecoration(
                  labelText: 'Kata Sandi Baru (min. 8 karakter, huruf & angka)',
                ),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: _confirmPwCtrl,
                obscureText: true,
                decoration: const InputDecoration(labelText: 'Konfirmasi Kata Sandi Baru'),
              ),
              const SizedBox(height: 14),
              ElevatedButton(
                onPressed: _isSaving ? null : _changePassword,
                child: Text(_isSaving ? 'Memproses...' : 'Perbarui Kata Sandi'),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
