import 'package:flutter/material.dart';
import '../core/theme.dart';
import '../models/talenta_models.dart';
import '../services/api_service.dart';
import '../services/session_storage.dart';

class AuthScreen extends StatefulWidget {
  final Future<void> Function(AuthSessionModel session) onAuthenticated;
  final String? initialError;

  const AuthScreen({
    super.key,
    required this.onAuthenticated,
    this.initialError,
  });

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

  @override
  void initState() {
    super.initState();
    _errorMsg = widget.initialError;
  }

  @override
  void didUpdateWidget(covariant AuthScreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.initialError != null && widget.initialError != oldWidget.initialError) {
      setState(() => _errorMsg = widget.initialError);
    }
  }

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
          role: 'employee',
          currentTitle: _titleCtrl.text.trim().isEmpty
              ? 'Kandidat / Karyawan'
              : _titleCtrl.text.trim(),
        );
        await widget.onAuthenticated(session);
      }
    } catch (e) {
      if (mounted) {
        final raw = e.toString().replaceFirst(RegExp(r'^Exception:\s*'), '');
        final isNetworkErr = raw.contains('Failed to fetch') ||
            raw.contains('SocketException') ||
            raw.contains('Connection refused') ||
            raw.contains('TimeoutException');
        setState(() {
          _errorMsg = isNetworkErr
              ? 'Gagal terhubung ke server (${ApiService.baseUrl}). Pastikan backend FastAPI aktif dan pengaturan Server API sesuai.'
              : raw;
        });
      }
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
          backgroundColor: Colors.white,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22)),
          title: const Text(
            'Pengaturan URL Server FastAPI',
            style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800),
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
                  style: TextStyle(fontSize: 11.5, color: TalentaTheme.textMuted),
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
                      color: pingOk == true ? TalentaTheme.sysGreenBg : TalentaTheme.sysRedBg,
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(
                        color: pingOk == true
                            ? TalentaTheme.sysGreenBorder
                            : TalentaTheme.sysRedBorder,
                      ),
                    ),
                    child: Text(
                      pingMessage!,
                      style: TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w700,
                        color: pingOk == true
                            ? TalentaTheme.sysGreenDark
                            : TalentaTheme.sysRedDark,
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
                final err = ApiService.validateBaseUrl(newUrl);
                if (err != null) {
                  setDialogState(() {
                    pingOk = false;
                    pingMessage = err;
                  });
                  return;
                }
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
      backgroundColor: TalentaTheme.canvasBg,
      body: SafeArea(
        child: Stack(
          children: [
            // Signature Spark Admin Soft Lime Ambient Glow (Top Left)
            Positioned(
              top: -70,
              left: -70,
              child: Container(
                width: 240,
                height: 240,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  gradient: RadialGradient(
                    colors: [
                      TalentaTheme.limeAccent.withAlpha(56),
                      TalentaTheme.limeAccent.withAlpha(0),
                    ],
                  ),
                ),
              ),
            ),
            SingleChildScrollView(
              padding: const EdgeInsets.fromLTRB(18, 12, 18, 28),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  // Top Utility Row (Server Settings)
                  Row(
                    mainAxisAlignment: MainAxisAlignment.end,
                    children: [
                      InkWell(
                        onTap: _showServerSettingsDialog,
                        borderRadius: BorderRadius.circular(14),
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(14),
                            border: Border.all(color: TalentaTheme.borderLight),
                          ),
                          child: const Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Icon(
                                Icons.settings_ethernet_rounded,
                                size: 16,
                                color: TalentaTheme.forestMedium,
                              ),
                              SizedBox(width: 6),
                              Text(
                                'Server API',
                                style: TextStyle(
                                  fontSize: 11.5,
                                  fontWeight: FontWeight.w700,
                                  color: TalentaTheme.textMain,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),

                  // Spark Centered Brand Identity
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const SparkAsteriskWidget(
                        size: 28,
                        color: TalentaTheme.forestMedium,
                      ),
                      const SizedBox(width: 10),
                      const Text(
                        'TALENTA',
                        style: TextStyle(
                          fontSize: 25,
                          fontWeight: FontWeight.w800,
                          color: TalentaTheme.forestDark,
                          letterSpacing: -0.6,
                        ),
                      ),
                      const SizedBox(width: 8),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 3),
                        decoration: BoxDecoration(
                          color: TalentaTheme.limeAccent,
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: const Text(
                          'v2.0',
                          style: TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.w800,
                            color: TalentaTheme.forestDark,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 6),
                  const Text(
                    'Sistem Cerdas Pemetaan Karier & Pelatihan Berbasis NLP',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: 12.5,
                      fontWeight: FontWeight.w500,
                      color: TalentaTheme.textMuted,
                    ),
                  ),
                  const SizedBox(height: 20),

                  // Centered Spark Floating Auth Card
                  TalentaTheme.buildCard(
                    radius: 24,
                    padding: const EdgeInsets.all(22),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        // Segmented Tab Switcher
                        Container(
                          padding: const EdgeInsets.all(4),
                          decoration: BoxDecoration(
                            color: TalentaTheme.canvasBg,
                            borderRadius: BorderRadius.circular(14),
                            border: Border.all(color: TalentaTheme.borderLight),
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
                                          ? TalentaTheme.forestMedium
                                          : Colors.transparent,
                                      borderRadius: BorderRadius.circular(10),
                                    ),
                                    alignment: Alignment.center,
                                    child: Text(
                                      'Masuk Akun',
                                      style: TextStyle(
                                        fontWeight: FontWeight.w700,
                                        fontSize: 12.5,
                                        color: _isLoginMode
                                            ? Colors.white
                                            : TalentaTheme.textMuted,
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
                                          ? TalentaTheme.forestMedium
                                          : Colors.transparent,
                                      borderRadius: BorderRadius.circular(10),
                                    ),
                                    alignment: Alignment.center,
                                    child: Text(
                                      'Daftar Baru',
                                      style: TextStyle(
                                        fontWeight: FontWeight.w700,
                                        fontSize: 12.5,
                                        color: !_isLoginMode
                                            ? Colors.white
                                            : TalentaTheme.textMuted,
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
                            padding: const EdgeInsets.all(11),
                            decoration: BoxDecoration(
                              color: TalentaTheme.sysRedBg,
                              borderRadius: BorderRadius.circular(12),
                              border: Border.all(color: TalentaTheme.sysRedBorder),
                            ),
                            child: Text(
                              _errorMsg!,
                              style: const TextStyle(
                                color: TalentaTheme.sysRedDark,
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
                          const SizedBox(height: 6),
                          const Text(
                            'Akun pendaftaran baru otomatis berperan sebagai Karyawan / Kandidat.',
                            style: TextStyle(fontSize: 11, color: TalentaTheme.textMuted),
                          ),
                          const SizedBox(height: 12),
                        ],

                        TextField(
                          controller: _emailCtrl,
                          keyboardType: TextInputType.emailAddress,
                          style: const TextStyle(fontSize: 13),
                          decoration: const InputDecoration(
                            labelText: 'Alamat Email',
                            hintText: 'nama@perusahaan.com',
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
                            hintText: _isLoginMode
                                ? 'Masukkan kata sandi'
                                : 'Minimal 8 karakter',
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
                        if (!_isLoginMode) ...[
                          const SizedBox(height: 6),
                          const Text(
                            'Gunakan minimal 8 karakter dengan kombinasi huruf dan angka.',
                            style: TextStyle(fontSize: 11, color: TalentaTheme.textMuted),
                          ),
                        ],
                        const SizedBox(height: 18),

                        ElevatedButton.icon(
                          onPressed: _isLoading ? null : _handleFormSubmit,
                          icon: _isLoading
                              ? const SizedBox(
                                  width: 15,
                                  height: 15,
                                  child: CircularProgressIndicator(
                                    strokeWidth: 2,
                                    color: TalentaTheme.limeAccent,
                                  ),
                                )
                              : const Icon(
                                  Icons.arrow_forward_rounded,
                                  size: 18,
                                  color: TalentaTheme.limeAccent,
                                ),
                          label: Text(_isLoginMode ? 'Masuk ke Portal' : 'Daftar & Masuk'),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),

                  // Privacy Shield Banner
                  Container(
                    padding: const EdgeInsets.all(13),
                    decoration: BoxDecoration(
                      color: TalentaTheme.sagePromo,
                      borderRadius: BorderRadius.circular(16),
                    ),
                    child: const Row(
                      children: [
                        Icon(
                          Icons.verified_user_rounded,
                          color: TalentaTheme.forestMedium,
                          size: 18,
                        ),
                        SizedBox(width: 10),
                        Expanded(
                          child: Text(
                            'Privasi Terlindungi: Nomor HP, Email & NIK pada CV otomatis disensor.',
                            style: TextStyle(
                              fontSize: 11.5,
                              fontWeight: FontWeight.w700,
                              color: TalentaTheme.forestDark,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
