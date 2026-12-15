import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/talenta_models.dart';

/// Layanan penyimpanan lokal persisten (SharedPreferences) untuk:
/// - Sesi pengguna login (auto-login saat aplikasi dibuka kembali)
/// - Token autentikasi Bearer
/// - Pengaturan alamat URL Server FastAPI
class SessionStorage {
  static const String _keyUser = 'talenta_user_profile_v2';
  static const String _keyToken = 'talenta_access_token_v2';
  static const String _keyBaseUrl = 'talenta_api_base_url_v2';

  static Future<void> saveSession(UserProfile user, String token) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_keyUser, jsonEncode(user.toJson()));
      await prefs.setString(_keyToken, token);
    } catch (_) {
      // Abaikan jika dijalankan di lingkungan tanpa plugin penyimpanan lokal
    }
  }

  static Future<AuthSessionModel?> loadSession() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final userRaw = prefs.getString(_keyUser);
      final token = prefs.getString(_keyToken) ?? '';
      if (userRaw == null || userRaw.isEmpty || token.trim().isEmpty) {
        return null;
      }
      final decoded = jsonDecode(userRaw);
      if (decoded is Map<String, dynamic>) {
        return AuthSessionModel(
          user: UserProfile.fromJson(decoded),
          accessToken: token,
        );
      }
    } catch (_) {}
    return null;
  }

  static Future<void> clearSession() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.remove(_keyUser);
      await prefs.remove(_keyToken);
    } catch (_) {}
  }

  static Future<void> saveBaseUrl(String url) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_keyBaseUrl, url.trim());
    } catch (_) {}
  }

  static Future<String?> loadBaseUrl() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final saved = prefs.getString(_keyBaseUrl);
      if (saved != null && saved.trim().isNotEmpty) {
        return saved.trim();
      }
    } catch (_) {}
    return null;
  }
}
