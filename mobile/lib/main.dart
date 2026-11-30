import 'package:flutter/material.dart';
import 'core/theme.dart';
import 'models/talenta_models.dart';
import 'screens/admin_hrd_portal_screen.dart';
import 'screens/auth_screen.dart';
import 'screens/candidate_portal_screen.dart';
import 'services/api_service.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const TalentaArchitectMobileApp());
}

class TalentaArchitectMobileApp extends StatefulWidget {
  const TalentaArchitectMobileApp({super.key});

  @override
  State<TalentaArchitectMobileApp> createState() =>
      _TalentaArchitectMobileAppState();
}

class _TalentaArchitectMobileAppState extends State<TalentaArchitectMobileApp> {
  UserProfile? _currentUser;

  void _handleAuthenticated(UserProfile user) {
    setState(() {
      _currentUser = user;
    });
  }

  void _handleLogout() {
    setState(() {
      _currentUser = null;
    });
  }

  Future<void> _handleSwitchRole(String targetRole) async {
    final switchedUser = await ApiService.demoLogin(targetRole);
    setState(() {
      _currentUser = switchedUser;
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
    if (_currentUser == null) {
      return AuthScreen(onAuthenticated: _handleAuthenticated);
    }

    if (_currentUser!.role == 'hrd' || _currentUser!.role == 'admin') {
      return AdminHrdPortalScreen(
        currentUser: _currentUser!,
        onLogout: _handleLogout,
        onSwitchRole: _handleSwitchRole,
      );
    }

    return CandidatePortalScreen(
      currentUser: _currentUser!,
      onLogout: _handleLogout,
      onSwitchRole: _handleSwitchRole,
    );
  }
}
