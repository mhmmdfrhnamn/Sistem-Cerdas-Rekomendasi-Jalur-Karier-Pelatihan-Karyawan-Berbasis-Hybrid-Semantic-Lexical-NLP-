import 'package:flutter/material.dart';
import 'core/theme.dart';
import 'models/talenta_models.dart';
import 'screens/admin_hrd_portal_screen.dart';
import 'screens/auth_screen.dart';
import 'screens/candidate_portal_screen.dart';
import 'services/api_service.dart';
import 'services/session_storage.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const TalentaArchitectMobileApp());
}

class TalentaArchitectMobileApp extends StatefulWidget {
  final bool skipSessionRestore;

  const TalentaArchitectMobileApp({
    super.key,
    this.skipSessionRestore = false,
  });

  @override
  State<TalentaArchitectMobileApp> createState() =>
      _TalentaArchitectMobileAppState();
}

class _TalentaArchitectMobileAppState extends State<TalentaArchitectMobileApp> {
  UserProfile? _currentUser;
  bool _isBootstrapping = true;

  @override
  void initState() {
    super.initState();
    if (widget.skipSessionRestore) {
      _isBootstrapping = false;
    } else {
      _restoreSavedSession();
    }
  }

  Future<void> _restoreSavedSession() async {
    try {
      final savedUrl = await SessionStorage.loadBaseUrl();
      if (savedUrl != null) {
        ApiService.setBaseUrl(savedUrl);
      }

      final session = await SessionStorage.loadSession();
      if (session != null) {
        ApiService.accessToken = session.accessToken;
        if (mounted) {
          setState(() {
            _currentUser = session.user;
          });
        }
      }
    } finally {
      if (mounted) {
        setState(() => _isBootstrapping = false);
      }
    }
  }

  Future<void> _handleAuthenticated(AuthSessionModel session) async {
    ApiService.accessToken = session.accessToken;
    await SessionStorage.saveSession(session.user, session.accessToken);
    if (!mounted) return;
    setState(() {
      _currentUser = session.user;
    });
  }

  Future<void> _handleLogout() async {
    ApiService.accessToken = null;
    await SessionStorage.clearSession();
    if (!mounted) return;
    setState(() {
      _currentUser = null;
    });
  }

  Future<void> _handleSwitchRole(String targetRole) async {
    final switchedSession = await ApiService.demoLogin(targetRole);
    await SessionStorage.saveSession(
      switchedSession.user,
      switchedSession.accessToken,
    );
    if (!mounted) return;
    setState(() {
      _currentUser = switchedSession.user;
    });
  }

  Future<void> _handleUserUpdated(UserProfile updated) async {
    final tok = ApiService.accessToken ?? '';
    if (tok.isNotEmpty) {
      await SessionStorage.saveSession(updated, tok);
    }
    if (!mounted) return;
    setState(() {
      _currentUser = updated;
    });
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'TALENTA v2.0 - Asisten Karier & Pelatihan Cerdas',
      debugShowCheckedModeBanner: false,
      theme: TalentaTheme.lightTheme,
      home: _buildActiveScreen(),
    );
  }

  Widget _buildActiveScreen() {
    if (_isBootstrapping) {
      return const Scaffold(
        backgroundColor: TalentaTheme.slateNavy,
        body: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(Icons.auto_awesome, color: TalentaTheme.skyAccent, size: 42),
              SizedBox(height: 14),
              Text(
                'TALENTA v2.0',
                style: TextStyle(
                  color: Colors.white,
                  fontSize: 20,
                  fontWeight: FontWeight.w800,
                  letterSpacing: 0.6,
                ),
              ),
              SizedBox(height: 14),
              SizedBox(
                width: 24,
                height: 24,
                child: CircularProgressIndicator(
                  strokeWidth: 2.5,
                  color: TalentaTheme.skyAccent,
                ),
              ),
            ],
          ),
        ),
      );
    }

    if (_currentUser == null) {
      return AuthScreen(onAuthenticated: _handleAuthenticated);
    }

    if (_currentUser!.role == 'hrd' || _currentUser!.role == 'admin') {
      return AdminHrdPortalScreen(
        currentUser: _currentUser!,
        onLogout: _handleLogout,
        onSwitchRole: _handleSwitchRole,
        onUserUpdated: _handleUserUpdated,
      );
    }

    return CandidatePortalScreen(
      currentUser: _currentUser!,
      onLogout: _handleLogout,
      onSwitchRole: _handleSwitchRole,
      onUserUpdated: _handleUserUpdated,
    );
  }
}
