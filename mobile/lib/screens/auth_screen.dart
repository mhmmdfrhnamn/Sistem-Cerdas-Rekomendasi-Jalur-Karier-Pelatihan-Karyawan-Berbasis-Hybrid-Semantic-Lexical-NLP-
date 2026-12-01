import 'package:flutter/material.dart';
import '../core/theme.dart';
import '../models/talenta_models.dart';
import '../services/api_service.dart';
import '../services/session_storage.dart';

class AuthScreen extends StatefulWidget {
  final Future<void> Function(AuthSessionModel session) onAuthenticated;

  const AuthScreen({super.key, required this.onAuthenticated});

  @override
  State<AuthScreen> createState() => _AuthScreenState();
}

class _AuthScreenState extends State<AuthScreen> {
  bool _isLoginMode = true;
  bool _obscurePassword = true;
  bool _isLoading = false;
  String? _errorMsg;

  final _nameCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  final _titleCtrl = TextEditingController();
  String _selectedRole = 'employee';

  @override
  void dispose() {
    _nameCtrl.dispose();
    _emailCtrl.dispose();
    _passCtrl.dispose();
    _titleCtrl.dispose();
    super.dispose();
  }

  Future<void> _handleFormSubmit() async {
    final email = _emailCtrl.text.trim();
    final password = _passCtrl.text;

    if (email.isEmpty || !email.contains('@')) {
      setState(() => _errorMsg = 'Harap masukkan alamat email yang valid.');
      return;
    }
    if (password.isEmpty) {
      setState(() => _errorMsg = 'Harap masukkan kata sandi Anda.');
      return;
    }

    setState(() {
      _isLoading = true;
      _errorMsg = null;
    });

    try {
      if (_isLoginMode) {
        final session = await ApiService.login(email, password);
        await widget.onAuthenticated(session);
      } else {
        if (_nameCtrl.text.trim().isEmpty) {
          throw Exception('Harap isi nama lengkap Anda.');
        }
        final session = await ApiService.register(
          fullName: _nameCtrl.text.trim(),
          email: email,
          password: password,
          role: _selectedRole,
          currentTitle: _titleCtrl.text.trim().isEmpty
              ? 'Kandidat / Karyawan'
              : _titleCtrl.text.trim(),
        );
        await widget.onAuthenticated(session);
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _errorMsg = e.toString().replaceAll('Exception: ', '');
        });
      }
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  Future<void> _handleQuickDemo(String role) async {
    setState(() {
      _isLoading = true;
      _errorMsg = null;
    });
    try {
      final session = await ApiService.demoLogin(role);
      await widget.onAuthenticated(session);
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  void _showServerSettingsDialog() {
    final ctrl = TextEditingController(text: ApiService.baseUrl);
    bool isTesting = false;
    bool? pingOk;
    String? pingMessage;

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
          title: const Text(
            'Pengaturan URL Server FastAPI',
            style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
          ),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Sesuaikan alamat backend FastAPI:\n'
                  '• Windows / Web / iOS: http://127.0.0.1:8000/api\n'
                  '• Android Emulator: http://10.0.2.2:8000/api\n'
                  '• HP Fisik (Wi-Fi): http://IP_LAPTOP:8000/api',
                  style: TextStyle(fontSize: 11.5, color: TalentaTheme.slate600),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: ctrl,
                  style: const TextStyle(fontSize: 12.5),
                  decoration: const InputDecoration(
                    labelText: 'Base URL Endpoint API',
                  ),
                ),
                const SizedBox(height: 10),
                Row(
                  children: [
                    OutlinedButton.icon(
                      onPressed: isTesting
                          ? null
                          : () async {
                              setDialogState(() {
                                isTesting = true;
                                pingMessage = null;
                              });
                              final res = await ApiService.pingServer(ctrl.text.trim());
                              setDialogState(() {
                                isTesting = false;
                                pingOk = res['ok'] == true;
                                pingMessage = res['message']?.toString();
                              });
                            },
                      icon: isTesting
                          ? const SizedBox(
                              width: 14,
                              height: 14,
                              child: CircularProgressIndicator(strokeWidth: 2),
                            )
                          : const Icon(Icons.wifi_tethering_rounded, size: 16),
                      label: const Text('Tes Koneksi', style: TextStyle(fontSize: 11.5)),
                    ),
                    const SizedBox(width: 8),
                    TextButton(
                      onPressed: () {
                        ctrl.text = ApiService.defaultBaseUrl();
                      },
                      child: const Text('Reset Default', style: TextStyle(fontSize: 11.5)),
                    ),
                  ],
                ),
                if (pingMessage != null) ...[
                  const SizedBox(height: 10),
                  Container(
                    padding: const EdgeInsets.all(10),
                    decoration: BoxDecoration(
                      color: pingOk == true ? TalentaTheme.emeraldBg : TalentaTheme.roseBg,
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(
                        color: pingOk == true
                            ? TalentaTheme.emeraldBorder
                            : TalentaTheme.roseBorder,
                      ),
                    ),
                    child: Text(
                      pingMessage!,
                      style: TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w600,
                        color: pingOk == true
                            ? TalentaTheme.emeraldMatch
                            : TalentaTheme.roseGap,
                      ),
                    ),
                  ),
                ],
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
                final newUrl = ctrl.text.trim();
                if (newUrl.isEmpty) return;
                ApiService.setBaseUrl(newUrl);
                await SessionStorage.saveBaseUrl(ApiService.baseUrl);
                if (!ctx.mounted) return;
                Navigator.pop(ctx);
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text('Server API disimpan: ${ApiService.baseUrl}'),
                  ),
                );
              },
              child: const Text('Simpan URL'),
            ),
          ],
        ),
      ),
    ).then((_) => ctrl.dispose());
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: TalentaTheme.alabasterBg,
      body: SafeArea(
        child: SingleChildScrollView(
          child: Column(
            children: [
              // 1. Hero Header Section (Deep Slate Navy - Matching Stitch Design)
              Container(
                width: double.infinity,
                padding: const EdgeInsets.fromLTRB(22, 24, 22, 34),
                decoration: const BoxDecoration(
                  color: TalentaTheme.slateNavy,
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                          decoration: BoxDecoration(
                            color: TalentaTheme.skyPrimary.withAlpha(51),
                            borderRadius: BorderRadius.circular(20),
                            border: Border.all(
                              color: TalentaTheme.skyAccent.withAlpha(102),
                            ),
                          ),
                          child: const Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Icon(Icons.auto_awesome, size: 14, color: TalentaTheme.skyAccent),
                              SizedBox(width: 6),
                              Text(
                                'TALENTA v2.0 • Asisten Karier Cerdas',
                                style: TextStyle(
                                  color: Colors.white,
                                  fontWeight: FontWeight.w700,
                                  fontSize: 11,
                                ),
                              ),
                            ],
                          ),
                        ),
                        IconButton(
                          onPressed: _showServerSettingsDialog,
                          tooltip: 'Atur & Tes Server FastAPI',
                          icon: const Icon(
                            Icons.settings_ethernet_rounded,
                            color: TalentaTheme.skyAccent,
                            size: 20,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    const Text(
                      'Temukan Karier Terbaik & Pelatihan yang Tepat',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 22,
                        fontWeight: FontWeight.w800,
                        height: 1.25,
                      ),
                    ),
                    const SizedBox(height: 8),
                    const Text(
                      'Analisis CV otomatis, aman, dan langsung tahu keahlian apa yang perlu dipelajari tanpa panduan rumit.',
                      style: TextStyle(
                        color: TalentaTheme.slate400,
                        fontSize: 12.5,
                        height: 1.4,
                      ),
                    ),
                  ],
                ),
              ),

              // 2. Main Auth & Quick Demo Card
              Transform.translate(
                offset: const Offset(0, -16),
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: TalentaTheme.buildCard(
                    radius: 20,
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        // Segmented Tab Switcher
                        Container(
                          padding: const EdgeInsets.all(4),
                          decoration: BoxDecoration(
                            color: TalentaTheme.slate100,
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Row(
                            children: [
                              Expanded(
                                child: GestureDetector(
                                  onTap: () => setState(() {
                                    _isLoginMode = true;
                                    _errorMsg = null;
                                  }),
                                  child: Container(
                                    padding: const EdgeInsets.symmetric(vertical: 10),
                                    decoration: BoxDecoration(
                                      color: _isLoginMode
                                          ? TalentaTheme.skyPrimary
                                          : Colors.transparent,
                                      borderRadius: BorderRadius.circular(9),
                                    ),
                                    alignment: Alignment.center,
                                    child: Text(
                                      'Masuk Akun',
                                      style: TextStyle(
                                        fontWeight: FontWeight.w700,
                                        fontSize: 12.5,
                                        color: _isLoginMode
                                            ? Colors.white
                                            : TalentaTheme.slate600,
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                              Expanded(
                                child: GestureDetector(
                                  onTap: () => setState(() {
                                    _isLoginMode = false;
                                    _errorMsg = null;
                                  }),
                                  child: Container(
                                    padding: const EdgeInsets.symmetric(vertical: 10),
                                    decoration: BoxDecoration(
                                      color: !_isLoginMode
                                          ? TalentaTheme.skyPrimary
                                          : Colors.transparent,
                                      borderRadius: BorderRadius.circular(9),
                                    ),
                                    alignment: Alignment.center,
                                    child: Text(
                                      'Daftar Baru',
                                      style: TextStyle(
                                        fontWeight: FontWeight.w700,
                                        fontSize: 12.5,
                                        color: !_isLoginMode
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
                        const SizedBox(height: 16),

                        if (_errorMsg != null) ...[
                          Container(
                            padding: const EdgeInsets.all(10),
                            decoration: BoxDecoration(
                              color: TalentaTheme.roseBg,
                              borderRadius: BorderRadius.circular(10),
                              border: Border.all(color: TalentaTheme.roseBorder),
                            ),
                            child: Text(
                              _errorMsg!,
                              style: const TextStyle(
                                color: TalentaTheme.roseGap,
                                fontSize: 11.5,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ),
                          const SizedBox(height: 12),
                        ],

                        if (!_isLoginMode) ...[
                          TextField(
                            controller: _nameCtrl,
                            style: const TextStyle(fontSize: 13),
                            decoration: const InputDecoration(
                              labelText: 'Nama Lengkap',
                              hintText: 'Contoh: Andi Pratama',
                              prefixIcon: Icon(Icons.person_outline, size: 18),
                            ),
                          ),
                          const SizedBox(height: 12),
                          TextField(
                            controller: _titleCtrl,
                            style: const TextStyle(fontSize: 13),
                            decoration: const InputDecoration(
                              labelText: 'Posisi / Profesi Saat Ini',
                              hintText: 'Contoh: Mahasiswa / Junior Developer',
                              prefixIcon: Icon(Icons.work_outline_rounded, size: 18),
                            ),
                          ),
                          const SizedBox(height: 12),
                          DropdownButtonFormField<String>(
                            initialValue: _selectedRole,
                            items: const [
                              DropdownMenuItem(
                                value: 'employee',
                                child: Text('Kandidat / Karyawan', style: TextStyle(fontSize: 13)),
                              ),
                              DropdownMenuItem(
                                value: 'hrd',
                                child: Text('Manajer HRD', style: TextStyle(fontSize: 13)),
                              ),
                              DropdownMenuItem(
                                value: 'admin',
                                child: Text('Admin Sistem', style: TextStyle(fontSize: 13)),
                              ),
                            ],
                            onChanged: (val) =>
                                setState(() => _selectedRole = val ?? 'employee'),
                            decoration: const InputDecoration(
                              labelText: 'Peran Pengguna',
                              prefixIcon: Icon(Icons.badge_outlined, size: 18),
                            ),
                          ),
                          const SizedBox(height: 12),
                        ],

                        TextField(
                          controller: _emailCtrl,
                          keyboardType: TextInputType.emailAddress,
                          style: const TextStyle(fontSize: 13),
                          decoration: const InputDecoration(
                            labelText: 'Alamat Email',
                            hintText: 'karyawan@talenta.ai',
                            prefixIcon: Icon(Icons.mail_outline_rounded, size: 18),
                          ),
                        ),
                        const SizedBox(height: 12),
                        TextField(
                          controller: _passCtrl,
                          obscureText: _obscurePassword,
                          style: const TextStyle(fontSize: 13),
                          onSubmitted: (_) => _isLoading ? null : _handleFormSubmit(),
                          decoration: InputDecoration(
                            labelText: 'Kata Sandi',
                            hintText: 'Default demo: talenta123',
                            prefixIcon: const Icon(Icons.lock_outline_rounded, size: 18),
                            suffixIcon: IconButton(
                              icon: Icon(
                                _obscurePassword ? Icons.visibility_off : Icons.visibility,
                                size: 18,
                              ),
                              onPressed: () =>
                                  setState(() => _obscurePassword = !_obscurePassword),
                            ),
                          ),
                        ),
                        const SizedBox(height: 16),

                        ElevatedButton.icon(
                          onPressed: _isLoading ? null : _handleFormSubmit,
                          icon: _isLoading
                              ? const SizedBox(
                                  width: 15,
                                  height: 15,
                                  child: CircularProgressIndicator(
                                    strokeWidth: 2,
                                    color: Colors.white,
                                  ),
                                )
                              : const Icon(Icons.arrow_forward_rounded, size: 17),
                          label: Text(_isLoginMode ? 'Masuk Sekarang' : 'Daftar & Masuk'),
                        ),

                        const SizedBox(height: 20),
                        const Divider(color: TalentaTheme.slate200),
                        const SizedBox(height: 10),

                        const Text(
                          'ATAU COBA INSTAN TANPA KETIK (MODE DEMO 1-KLIK)',
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            fontSize: 10.5,
                            fontWeight: FontWeight.w800,
                            color: TalentaTheme.slate600,
                            letterSpacing: 0.4,
                          ),
                        ),
                        const SizedBox(height: 4),
                        const Text(
                          'Pilih peran di bawah ini untuk langsung menjelajah aplikasi:',
                          textAlign: TextAlign.center,
                          style: TextStyle(fontSize: 11, color: TalentaTheme.slate500),
                        ),
                        const SizedBox(height: 12),

                        _demoRoleCard(
                          title: 'Masuk sebagai Kandidat / Karyawan',
                          subtitle: 'Cek kecocokan CV, edit skill & lihat rekomendasi kursus',
                          badge: 'User',
                          accentColor: TalentaTheme.skyPrimary,
                          bgColor: TalentaTheme.skyLight,
                          icon: Icons.person_search_rounded,
                          onTap: () => _handleQuickDemo('employee'),
                        ),
                        const SizedBox(height: 10),
                        _demoRoleCard(
                          title: 'Masuk sebagai Manajer HRD',
                          subtitle: 'Pantau kesiapan skill tim & riwayat evaluasi kandidat',
                          badge: 'HRD',
                          accentColor: TalentaTheme.emeraldMatch,
                          bgColor: TalentaTheme.emeraldBg,
                          icon: Icons.analytics_outlined,
                          onTap: () => _handleQuickDemo('hrd'),
                        ),
                        const SizedBox(height: 10),
                        _demoRoleCard(
                          title: 'Masuk sebagai Admin Sistem',
                          subtitle: 'Kelola daftar jabatan, kursus & kamus kata kunci skill',
                          badge: 'Admin',
                          accentColor: TalentaTheme.purpleAdmin,
                          bgColor: TalentaTheme.purpleBg,
                          icon: Icons.admin_panel_settings_outlined,
                          onTap: () => _handleQuickDemo('admin'),
                        ),
                      ],
                    ),
                  ),
                ),
              ),

              // 3. Privacy Shield Footer
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 0, 20, 24),
                child: Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: TalentaTheme.emeraldBg,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: TalentaTheme.emeraldBorder),
                  ),
                  child: const Row(
                    children: [
                      Icon(
                        Icons.verified_user_rounded,
                        color: TalentaTheme.emeraldMatch,
                        size: 18,
                      ),
                      SizedBox(width: 10),
                      Expanded(
                        child: Text(
                          'Privasi Terlindungi: Nomor HP, Email & NIK di dalam CV Anda disensor otomatis.',
                          style: TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w600,
                            color: TalentaTheme.emeraldMatch,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _demoRoleCard({
    required String title,
    required String subtitle,
    required String badge,
    required Color accentColor,
    required Color bgColor,
    required IconData icon,
    required VoidCallback onTap,
  }) {
    return InkWell(
      onTap: _isLoading ? null : onTap,
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: TalentaTheme.alabasterBg,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: TalentaTheme.slate200),
        ),
        child: Row(
          children: [
            Container(
              width: 38,
              height: 38,
              decoration: BoxDecoration(
                color: bgColor,
                borderRadius: BorderRadius.circular(10),
              ),
              child: Icon(icon, color: accentColor, size: 20),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Flexible(
                        child: Text(
                          title,
                          style: const TextStyle(
                            fontWeight: FontWeight.w700,
                            fontSize: 12.5,
                            color: TalentaTheme.slateNavy,
                          ),
                        ),
                      ),
                      const SizedBox(width: 6),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                        decoration: BoxDecoration(
                          color: bgColor,
                          borderRadius: BorderRadius.circular(6),
                        ),
                        child: Text(
                          badge,
                          style: TextStyle(
                            fontSize: 9.5,
                            fontWeight: FontWeight.w800,
                            color: accentColor,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 2),
                  Text(
                    subtitle,
                    style: const TextStyle(fontSize: 11, color: TalentaTheme.slate500),
                  ),
                ],
              ),
            ),
            Icon(Icons.chevron_right_rounded, color: accentColor, size: 20),
          ],
        ),
      ),
    );
  }
}
