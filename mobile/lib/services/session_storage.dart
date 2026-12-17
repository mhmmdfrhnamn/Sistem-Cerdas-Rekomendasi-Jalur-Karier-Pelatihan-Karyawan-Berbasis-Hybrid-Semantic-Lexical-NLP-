import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/talenta_models.dart';

/// Layanan penyimpanan lokal persisten untuk:
/// - Token autentikasi Bearer -> disimpan terenkripsi via FlutterSecureStorage
///   (Android Keystore / EncryptedSharedPreferences, iOS Keychain)
/// - Profil pengguna non-sensitif & URL Server FastAPI -> SharedPreferences
/// - Migrasi otomatis jika masih terdapat token plaintext legacy di SharedPreferences
class SessionStorage {
  static const String _keyUser = 'talenta_user_profile_v2';
  static const String _keyToken = 'talenta_access_token_v2';
  static const String _keyBaseUrl = 'talenta_api_base_url_v2';

  static const FlutterSecureStorage _secureStorage = FlutterSecureStorage(
    aOptions: AndroidOptions(
      encryptedSharedPreferences: true,
      resetOnError: true,
    ),
  );

  static Future<void> _writeTokenSecurely(String token) async {
    try {
      await _secureStorage.write(key: _keyToken, value: token);
      // Hapus salinan legacy plaintext di SharedPreferences bila ada
      try {
        final prefs = await SharedPreferences.getInstance();
        await prefs.remove(_keyToken);
      } catch (e) {
        debugPrint('[SessionStorage] Gagal membersihkan token legacy: $e');
      }
      return;
    } on MissingPluginException catch (e) {
      // Fallback hanya diizinkan pada lingkungan test/headless tanpa plugin keystore native
      debugPrint('[SessionStorage] SecureStorage tidak tersedia (mode test), fallback prefs: $e');
      try {
        final prefs = await SharedPreferences.getInstance();
        await prefs.setString(_keyToken, token);
      } catch (fallbackErr) {
        debugPrint('[SessionStorage] Fallback simpan token gagal: $fallbackErr');
      }
    } catch (e) {
      // Jangan pernah downgrade diam-diam ke plaintext SharedPreferences pada error runtime perangkat nyata
      debugPrint('[SessionStorage] Gagal menulis SecureStorage (token tidak diturunkan ke plaintext): $e');
    }
  }

  static Future<String> _readTokenSecurely(SharedPreferences prefs) async {
    try {
      final secureToken = await _secureStorage.read(key: _keyToken);
      if (secureToken != null && secureToken.trim().isNotEmpty) {
        return secureToken.trim();
      }
    } on MissingPluginException catch (e) {
      debugPrint('[SessionStorage] SecureStorage read tidak tersedia (mode test/non-native): $e');
    } catch (e) {
      debugPrint('[SessionStorage] Gagal membaca SecureStorage: $e');
    }

    // Migrasi otomatis token legacy dari SharedPreferences ke SecureStorage
    final legacyToken = (prefs.getString(_keyToken) ?? '').trim();
    if (legacyToken.isNotEmpty) {
      await _writeTokenSecurely(legacyToken);
      return legacyToken;
    }
    return '';
  }

  static Future<void> saveSession(UserProfile user, String token) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_keyUser, jsonEncode(user.toJson()));
    } catch (e) {
      debugPrint('[SessionStorage] Gagal menyimpan profil sesi: $e');
    }
    await _writeTokenSecurely(token);
  }

  static Future<AuthSessionModel?> loadSession() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final userRaw = prefs.getString(_keyUser);
      final token = await _readTokenSecurely(prefs);
      if (userRaw == null || userRaw.isEmpty || token.isEmpty) {
        return null;
      }
      final decoded = jsonDecode(userRaw);
      if (decoded is Map<String, dynamic>) {
        return AuthSessionModel(
          user: UserProfile.fromJson(decoded),
          accessToken: token,
        );
      }
    } catch (e) {
      debugPrint('[SessionStorage] Gagal memuat sesi tersimpan: $e');
    }
    return null;
  }

  static Future<void> clearSession() async {
    try {
      await _secureStorage.delete(key: _keyToken);
    } on MissingPluginException {
      // Abaikan pada widget test environment tanpa channel native
    } catch (e) {
      debugPrint('[SessionStorage] Gagal menghapus token dari SecureStorage: $e');
    }
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.remove(_keyUser);
      await prefs.remove(_keyToken);
    } catch (e) {
      debugPrint('[SessionStorage] Gagal membersihkan SharedPreferences: $e');
    }
  }

  static Future<void> saveBaseUrl(String url) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_keyBaseUrl, url.trim());
    } catch (e) {
      debugPrint('[SessionStorage] Gagal menyimpan Base URL: $e');
    }
  }

  static Future<String?> loadBaseUrl() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final saved = prefs.getString(_keyBaseUrl);
      if (saved != null && saved.trim().isNotEmpty) {
        return saved.trim();
      }
    } catch (e) {
      debugPrint('[SessionStorage] Gagal memuat Base URL: $e');
    }
    return null;
  }
}
