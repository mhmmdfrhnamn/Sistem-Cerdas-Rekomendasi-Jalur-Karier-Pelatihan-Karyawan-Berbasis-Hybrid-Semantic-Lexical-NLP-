import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import '../models/talenta_models.dart';

class UnauthorizedException implements Exception {
  final String message;
  const UnauthorizedException(this.message);

  @override
  String toString() => message;
}

class ApiService {
  /// Deteksi otomatis default URL FastAPI berdasarkan platform:
  /// - Android Emulator (non-web): http://10.0.2.2:8000/api
  /// - Windows / Web / iOS Simulator / macOS: http://127.0.0.1:8000/api
  /// Dapat diubah kapan saja lewat dialog Pengaturan Server & disimpan persisten.
  static String defaultBaseUrl() {
    if (!kIsWeb && defaultTargetPlatform == TargetPlatform.android) {
      return 'http://10.0.2.2:8000/api';
    }
    return 'http://127.0.0.1:8000/api';
  }

  static String baseUrl = defaultBaseUrl();
  static String? accessToken;
  static void Function(String message)? onUnauthorized;
  static DateTime? _lastUnauthorizedAt;

  /// Persistent HTTP client untuk connection pooling & mudah di-mock pada unit test.
  static http.Client httpClient = http.Client();

  static void resetHttpClient() {
    httpClient.close();
    httpClient = http.Client();
  }

  static Uri _buildPaginatedUri(
    String path, {
    int? skip,
    int? limit,
    Map<String, String>? extraQuery,
  }) {
    final uri = Uri.parse('$baseUrl$path');
    final params = <String, String>{};
    if (extraQuery != null) {
      params.addAll(extraQuery);
    }
    if (skip != null && skip >= 0) {
      params['skip'] = skip.toString();
    }
    if (limit != null && limit > 0) {
      params['limit'] = limit.toString();
    }
    return params.isEmpty ? uri : uri.replace(queryParameters: params);
  }

  static int _parseTotalCount(http.Response res, int fallbackCount) {
    final raw = res.headers['x-total-count'];
    final parsed = raw != null ? int.tryParse(raw.trim()) : null;
    if (parsed != null && parsed >= 0) return parsed;
    return fallbackCount;
  }

  static void _checkUnauthorized(http.Response res, {bool notifyGlobal = true}) {
    if (res.statusCode != 401) return;
    final msg = _extractError(
      res,
      'Sesi Anda telah berakhir. Silakan masuk kembali.',
    );
    accessToken = null;
    if (notifyGlobal) {
      final now = DateTime.now();
      if (_lastUnauthorizedAt == null ||
          now.difference(_lastUnauthorizedAt!) > const Duration(milliseconds: 1500)) {
        _lastUnauthorizedAt = now;
        onUnauthorized?.call(msg);
      }
    }
    throw UnauthorizedException(msg);
  }

  /// Memvalidasi URL Server FastAPI agar wajib memakai skema http/https dengan host valid.
  /// Mengembalikan null jika valid, atau pesan error berbahasa Indonesia jika tidak valid.
  static String? validateBaseUrl(String rawUrl) {
    final cleaned = rawUrl.trim();
    if (cleaned.isEmpty) {
      return 'URL Server API tidak boleh kosong.';
    }
    if (RegExp(r'\s').hasMatch(cleaned)) {
      return 'URL Server API tidak boleh mengandung spasi.';
    }
    final uri = Uri.tryParse(cleaned);
    if (uri == null || !uri.hasScheme || !uri.hasAuthority || uri.host.trim().isEmpty) {
      return 'Format URL tidak valid. Contoh: http://127.0.0.1:8000/api';
    }
    final scheme = uri.scheme.toLowerCase();
    if (scheme != 'http' && scheme != 'https') {
      return 'URL Server wajib menggunakan skema http:// atau https://.';
    }
    if (uri.userInfo.isNotEmpty) {
      return 'URL Server tidak boleh mengandung kredensial (user:pass@).';
    }
    if (uri.hasQuery || uri.hasFragment) {
      return 'Base URL Server tidak boleh mengandung query (?) atau fragment (#).';
    }
    if (uri.hasPort && (uri.port < 1 || uri.port > 65535)) {
      return 'Nomor port pada URL Server tidak valid (1–65535).';
    }
    return null;
  }

  static void setBaseUrl(String url) {
    final err = validateBaseUrl(url);
    if (err != null) {
      throw ArgumentError(err);
    }
    baseUrl = url.trim().replaceAll(RegExp(r'/+$'), '');
  }

  static Map<String, String> get _headers {
    final map = <String, String>{
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
    if (accessToken != null && accessToken!.isNotEmpty) {
      map['Authorization'] = 'Bearer $accessToken';
    }
    return map;
  }

  static String _extractError(http.Response res, String fallback) {
    try {
      final decoded = jsonDecode(res.body);
      if (decoded is Map<String, dynamic> && decoded['detail'] != null) {
        final detail = decoded['detail'];
        if (detail is String) {
          return detail;
        }
        if (detail is List && detail.isNotEmpty) {
          final messages = detail
              .map((item) => item is Map<String, dynamic>
                  ? (item['msg']?.toString() ?? '')
                      .replaceFirst(RegExp(r'^Value error,\s*', caseSensitive: false), '')
                  : item.toString())
              .where((s) => s.isNotEmpty)
              .toList();
          if (messages.isNotEmpty) {
            return messages.join(' • ');
          }
        }
      }
    } catch (e) {
      debugPrint('[ApiService] Respons error bukan JSON valid (HTTP ${res.statusCode}): $e');
    }
    return '$fallback (HTTP ${res.statusCode})';
  }

  /// Mengetes koneksi langsung ke root FastAPI (GET /)
  static Future<Map<String, dynamic>> pingServer([String? customApiUrl]) async {
    final rawTarget = (customApiUrl ?? baseUrl).trim();
    final validationError = validateBaseUrl(rawTarget);
    if (validationError != null) {
      return {'ok': false, 'message': validationError};
    }
    final targetApi = rawTarget.replaceAll(RegExp(r'/+$'), '');
    final rootUrl = targetApi.endsWith('/api')
        ? targetApi.substring(0, targetApi.length - 4)
        : targetApi;
    try {
      final uri = Uri.parse('$rootUrl/');
      final res = await httpClient.get(uri).timeout(const Duration(seconds: 5));
      if (res.statusCode == 200) {
        final data = jsonDecode(res.body);
        return {
          'ok': true,
          'message': 'Terhubung ke ${data['system'] ?? 'TALENTA FastAPI'} (v${data['version'] ?? '2.0'})',
        };
      }
      return {
        'ok': false,
        'message': 'Server merespons status HTTP ${res.statusCode}.',
      };
    } catch (e) {
      return {
        'ok': false,
        'message': 'Tidak dapat menjangkau server ($rootUrl). Pastikan Uvicorn aktif di port 8000.',
      };
    }
  }

  // ===========================================================================
  // 1. AUTENTIKASI & PROFIL PENGGUNA
  // ===========================================================================
  static Future<AuthSessionModel> login(String email, String password) async {
    final uri = Uri.parse('$baseUrl/auth/login');
    final res = await httpClient
        .post(
          uri,
          headers: _headers,
          body: jsonEncode({'email': email, 'password': password}),
        )
        .timeout(const Duration(seconds: 10));

    if (res.statusCode == 200) {
      final data = jsonDecode(res.body) as Map<String, dynamic>;
      final token = data['access_token']?.toString() ?? '';
      accessToken = token;
      return AuthSessionModel(
        user: UserProfile.fromJson(data['user'] as Map<String, dynamic>),
        accessToken: token,
      );
    }
    throw Exception(_extractError(res, 'Login gagal'));
  }

  static Future<AuthSessionModel> register({
    required String fullName,
    required String email,
    required String password,
    required String role,
    required String currentTitle,
  }) async {
    final uri = Uri.parse('$baseUrl/auth/register');
    final res = await httpClient
        .post(
          uri,
          headers: _headers,
          body: jsonEncode({
            'full_name': fullName,
            'email': email,
            'password': password,
            'role': role,
            'current_title': currentTitle,
          }),
        )
        .timeout(const Duration(seconds: 10));

    if (res.statusCode == 201 || res.statusCode == 200) {
      final data = jsonDecode(res.body) as Map<String, dynamic>;
      final token = data['access_token']?.toString() ?? '';
      accessToken = token;
      return AuthSessionModel(
        user: UserProfile.fromJson(data['user'] as Map<String, dynamic>),
        accessToken: token,
      );
    }
    throw Exception(_extractError(res, 'Registrasi gagal'));
  }

  static Future<UserProfile> getMe({bool notifyGlobal = true}) async {
    final uri = Uri.parse('$baseUrl/auth/me');
    final res = await httpClient
        .get(uri, headers: _headers)
        .timeout(const Duration(seconds: 6));
    _checkUnauthorized(res, notifyGlobal: notifyGlobal);
    if (res.statusCode == 200) {
      return UserProfile.fromJson(jsonDecode(res.body) as Map<String, dynamic>);
    }
    throw Exception(_extractError(res, 'Gagal memverifikasi sesi akun'));
  }

  static Future<UserProfile> updateProfile({
    String? fullName,
    String? currentTitle,
  }) async {
    final uri = Uri.parse('$baseUrl/auth/me');
    final body = <String, dynamic>{};
    if (fullName != null) body['full_name'] = fullName;
    if (currentTitle != null) body['current_title'] = currentTitle;

    final res = await httpClient
        .put(uri, headers: _headers, body: jsonEncode(body))
        .timeout(const Duration(seconds: 10));
    _checkUnauthorized(res);
    if (res.statusCode == 200) {
      return UserProfile.fromJson(jsonDecode(res.body) as Map<String, dynamic>);
    }
    throw Exception(_extractError(res, 'Gagal memperbarui profil'));
  }

  static Future<String> changePassword({
    required String currentPassword,
    required String newPassword,
  }) async {
    final uri = Uri.parse('$baseUrl/auth/change-password');
    final res = await httpClient
        .put(
          uri,
          headers: _headers,
          body: jsonEncode({
            'current_password': currentPassword,
            'new_password': newPassword,
          }),
        )
        .timeout(const Duration(seconds: 10));
    _checkUnauthorized(res);
    if (res.statusCode == 200) {
      final parsed = jsonDecode(res.body) as Map<String, dynamic>;
      final newToken = parsed['access_token']?.toString();
      if (newToken != null && newToken.isNotEmpty) {
        accessToken = newToken;
      }
      return parsed['message']?.toString() ?? 'Kata sandi berhasil diperbarui.';
    }
    throw Exception(_extractError(res, 'Gagal mengganti kata sandi'));
  }

  // ===========================================================================
  // 1B. MANAJEMEN PENGGUNA (KHUSUS ADMIN)
  // ===========================================================================
  static Future<PaginatedResult<UserProfile>> getUsersPage({
    String? query,
    int? skip,
    int? limit,
  }) async {
    final uri = _buildPaginatedUri(
      '/auth/users',
      skip: skip,
      limit: limit,
      extraQuery: (query != null && query.trim().isNotEmpty) ? {'q': query.trim()} : null,
    );
    final res = await httpClient
        .get(uri, headers: _headers)
        .timeout(const Duration(seconds: 8));
    _checkUnauthorized(res);
    if (res.statusCode == 200) {
      final list = jsonDecode(res.body) as List<dynamic>;
      final items = list
          .map((e) => UserProfile.fromJson(e as Map<String, dynamic>))
          .toList();
      return PaginatedResult<UserProfile>(
        items: items,
        total: _parseTotalCount(res, items.length),
        skip: skip ?? 0,
        limit: limit,
      );
    }
    throw Exception(_extractError(res, 'Gagal memuat daftar akun pengguna'));
  }

  static Future<List<UserProfile>> getUsers({int? skip, int? limit}) async {
    final page = await getUsersPage(skip: skip, limit: limit);
    return page.items;
  }

  static Future<UserProfile> adminCreateUser({
    required String fullName,
    required String email,
    required String password,
    required String role,
    String? currentTitle,
  }) async {
    final uri = Uri.parse('$baseUrl/auth/users');
    final res = await httpClient
        .post(
          uri,
          headers: _headers,
          body: jsonEncode({
            'full_name': fullName,
            'email': email,
            'password': password,
            'role': role,
            if (currentTitle != null && currentTitle.trim().isNotEmpty)
              'current_title': currentTitle.trim(),
          }),
        )
        .timeout(const Duration(seconds: 10));
    _checkUnauthorized(res);
    if (res.statusCode == 201 || res.statusCode == 200) {
      return UserProfile.fromJson(jsonDecode(res.body) as Map<String, dynamic>);
    }
    throw Exception(_extractError(res, 'Gagal membuat akun pengguna baru'));
  }

  static Future<UserProfile> adminUpdateUserRole({
    required String userId,
    required String role,
  }) async {
    final uri = Uri.parse('$baseUrl/auth/users/$userId/role');
    final res = await httpClient
        .patch(
          uri,
          headers: _headers,
          body: jsonEncode({'role': role}),
        )
        .timeout(const Duration(seconds: 10));
    _checkUnauthorized(res);
    if (res.statusCode == 200) {
      return UserProfile.fromJson(jsonDecode(res.body) as Map<String, dynamic>);
    }
    throw Exception(_extractError(res, 'Gagal mengubah peran pengguna'));
  }

  static Future<String> adminDeleteUser(String userId) async {
    final uri = Uri.parse('$baseUrl/auth/users/$userId');
    final res = await httpClient
        .delete(uri, headers: _headers)
        .timeout(const Duration(seconds: 10));
    _checkUnauthorized(res);
    if (res.statusCode == 200 || res.statusCode == 204) {
      if (res.body.isNotEmpty) {
        try {
          final parsed = jsonDecode(res.body) as Map<String, dynamic>;
          final msg = parsed['message']?.toString();
          if (msg != null && msg.isNotEmpty) return msg;
        } catch (e) {
          debugPrint('[ApiService] Gagal parse pesan delete user: $e');
        }
      }
      return 'Akun pengguna berhasil dihapus.';
    }
    throw Exception(_extractError(res, 'Gagal menghapus akun pengguna'));
  }

  // ===========================================================================
  // 2. ANALISIS CV PDF, SKILL MANUAL, & RIWAYAT
  // ===========================================================================
  static Future<AnalysisResultModel> uploadResumeBytes({
    required Uint8List fileBytes,
    required String fileName,
    required String candidateName,
    required double alphaWeight,
    String? userId,
  }) async {
    final uri = Uri.parse('$baseUrl/analyze/resume');
    final request = http.MultipartRequest('POST', uri);
    if (accessToken != null && accessToken!.isNotEmpty) {
      request.headers['Authorization'] = 'Bearer $accessToken';
    }
    request.fields['candidate_name'] = candidateName;
    request.fields['alpha_weight'] = alphaWeight.toString();
    if (userId != null) request.fields['user_id'] = userId;

    request.files.add(
      http.MultipartFile.fromBytes(
        'file',
        fileBytes,
        filename: fileName,
      ),
    );

    final streamed = await httpClient.send(request).timeout(const Duration(seconds: 25));
    final res = await http.Response.fromStream(streamed);
    _checkUnauthorized(res);

    if (res.statusCode == 200) {
      return AnalysisResultModel.fromJson(
        jsonDecode(res.body) as Map<String, dynamic>,
      );
    }
    throw Exception(_extractError(res, 'Gagal menganalisis CV PDF'));
  }

  static Future<AnalysisResultModel> analyzeSkills({
    required List<String> skills,
    required String candidateName,
    required double alphaWeight,
    String? userId,
    bool saveHistory = true,
  }) async {
    final uri = Uri.parse('$baseUrl/analyze/skills');
    final res = await httpClient
        .post(
          uri,
          headers: _headers,
          body: jsonEncode({
            'user_id': userId,
            'candidate_name': candidateName,
            'skills': skills,
            'alpha_weight': alphaWeight,
            'save_history': saveHistory,
          }),
        )
        .timeout(const Duration(seconds: 15));
    _checkUnauthorized(res);

    if (res.statusCode == 200) {
      return AnalysisResultModel.fromJson(
        jsonDecode(res.body) as Map<String, dynamic>,
      );
    }
    throw Exception(_extractError(res, 'Gagal menghitung kecocokan keahlian'));
  }

  static Future<PaginatedResult<AnalysisHistoryModel>> getHistoryPage({
    String? userId,
    int? skip,
    int? limit,
  }) async {
    final uri = _buildPaginatedUri(
      '/analyze/history',
      skip: skip,
      limit: limit,
      extraQuery: (userId != null && userId.isNotEmpty) ? {'user_id': userId} : null,
    );
    final res = await httpClient
        .get(uri, headers: _headers)
        .timeout(const Duration(seconds: 8));
    _checkUnauthorized(res);
    if (res.statusCode == 200) {
      final list = jsonDecode(res.body) as List<dynamic>;
      final items = list
          .map((e) => AnalysisHistoryModel.fromJson(e as Map<String, dynamic>))
          .toList();
      return PaginatedResult<AnalysisHistoryModel>(
        items: items,
        total: _parseTotalCount(res, items.length),
        skip: skip ?? 0,
        limit: limit,
      );
    }
    throw Exception(_extractError(res, 'Gagal memuat riwayat analisis'));
  }

  static Future<List<AnalysisHistoryModel>> getHistory({
    String? userId,
    int? skip,
    int? limit,
  }) async {
    final page = await getHistoryPage(userId: userId, skip: skip, limit: limit);
    return page.items;
  }

  static Future<void> deleteHistory(String recordId) async {
    final uri = Uri.parse('$baseUrl/analyze/history/$recordId');
    final res = await httpClient
        .delete(uri, headers: _headers)
        .timeout(const Duration(seconds: 8));
    _checkUnauthorized(res);
    if (res.statusCode != 200 && res.statusCode != 204) {
      throw Exception(_extractError(res, 'Gagal menghapus riwayat'));
    }
  }

  // ===========================================================================
  // 3. MASTER POSISI JABATAN (FULL CRUD)
  // ===========================================================================
  static Future<PaginatedResult<JobRoleModel>> getRolesPage({
    String? query,
    int? skip,
    int? limit,
  }) async {
    final uri = _buildPaginatedUri(
      '/roles',
      skip: skip,
      limit: limit,
      extraQuery: (query != null && query.trim().isNotEmpty) ? {'q': query.trim()} : null,
    );
    final res = await httpClient
        .get(uri, headers: _headers)
        .timeout(const Duration(seconds: 8));
    if (res.statusCode == 200) {
      final list = jsonDecode(res.body) as List<dynamic>;
      final items = list
          .map((e) => JobRoleModel.fromJson(e as Map<String, dynamic>))
          .toList();
      return PaginatedResult<JobRoleModel>(
        items: items,
        total: _parseTotalCount(res, items.length),
        skip: skip ?? 0,
        limit: limit,
      );
    }
    throw Exception(_extractError(res, 'Gagal memuat daftar posisi jabatan'));
  }

  static Future<List<JobRoleModel>> getRoles({int? skip, int? limit}) async {
    final page = await getRolesPage(skip: skip, limit: limit);
    return page.items;
  }

  static Future<JobRoleModel> createRole({
    required String title,
    required String division,
    required String careerLevel,
    required String description,
    required List<String> requiredSkills,
  }) async {
    final uri = Uri.parse('$baseUrl/roles');
    final res = await httpClient
        .post(
          uri,
          headers: _headers,
          body: jsonEncode({
            'title': title,
            'division': division,
            'career_level': careerLevel,
            'description': description,
            'required_skills': requiredSkills,
            'is_active': true,
          }),
        )
        .timeout(const Duration(seconds: 10));
    _checkUnauthorized(res);
    if (res.statusCode == 201 || res.statusCode == 200) {
      return JobRoleModel.fromJson(jsonDecode(res.body) as Map<String, dynamic>);
    }
    throw Exception(_extractError(res, 'Gagal menambah posisi jabatan'));
  }

  static Future<JobRoleModel> updateRole({
    required String id,
    required String title,
    required String division,
    required String careerLevel,
    required String description,
    required List<String> requiredSkills,
  }) async {
    final uri = Uri.parse('$baseUrl/roles/$id');
    final res = await httpClient
        .put(
          uri,
          headers: _headers,
          body: jsonEncode({
            'title': title,
            'division': division,
            'career_level': careerLevel,
            'description': description,
            'required_skills': requiredSkills,
          }),
        )
        .timeout(const Duration(seconds: 10));
    _checkUnauthorized(res);
    if (res.statusCode == 200) {
      return JobRoleModel.fromJson(jsonDecode(res.body) as Map<String, dynamic>);
    }
    throw Exception(_extractError(res, 'Gagal memperbarui posisi jabatan'));
  }

  static Future<String> deleteRole(String id) async {
    final uri = Uri.parse('$baseUrl/roles/$id');
    final res = await httpClient
        .delete(uri, headers: _headers)
        .timeout(const Duration(seconds: 10));
    _checkUnauthorized(res);
    if (res.statusCode == 200 || res.statusCode == 204) {
      if (res.body.isNotEmpty) {
        try {
          final parsed = jsonDecode(res.body) as Map<String, dynamic>;
          final msg = parsed['message']?.toString();
          if (msg != null && msg.isNotEmpty) return msg;
        } catch (e) {
          debugPrint('[ApiService] Gagal parse pesan delete role: $e');
        }
      }
      return 'Posisi jabatan telah dihapus.';
    }
    throw Exception(_extractError(res, 'Gagal menghapus posisi jabatan'));
  }

  // ===========================================================================
  // 4. KATALOG KURSUS PELATIHAN (FULL CRUD)
  // ===========================================================================
  static Future<PaginatedResult<CourseModel>> getCoursesPage({
    String? query,
    int? skip,
    int? limit,
  }) async {
    final uri = _buildPaginatedUri(
      '/courses',
      skip: skip,
      limit: limit,
      extraQuery: (query != null && query.trim().isNotEmpty) ? {'q': query.trim()} : null,
    );
    final res = await httpClient
        .get(uri, headers: _headers)
        .timeout(const Duration(seconds: 8));
    if (res.statusCode == 200) {
      final list = jsonDecode(res.body) as List<dynamic>;
      final items = list
          .map((e) => CourseModel.fromJson(e as Map<String, dynamic>))
          .toList();
      return PaginatedResult<CourseModel>(
        items: items,
        total: _parseTotalCount(res, items.length),
        skip: skip ?? 0,
        limit: limit,
      );
    }
    throw Exception(_extractError(res, 'Gagal memuat katalog kursus'));
  }

  static Future<List<CourseModel>> getCourses({int? skip, int? limit}) async {
    final page = await getCoursesPage(skip: skip, limit: limit);
    return page.items;
  }

  static Future<CourseModel> createCourse({
    required String title,
    required String platform,
    required String targetSkill,
    required int durationHours,
    required String courseUrl,
    String level = 'Intermediate',
  }) async {
    final uri = Uri.parse('$baseUrl/courses');
    final res = await httpClient
        .post(
          uri,
          headers: _headers,
          body: jsonEncode({
            'title': title,
            'platform': platform,
            'target_skill': targetSkill,
            'level': level,
            'duration_hours': durationHours,
            'course_url': courseUrl,
            'is_free': true,
            'rating': 4.8,
          }),
        )
        .timeout(const Duration(seconds: 10));
    _checkUnauthorized(res);
    if (res.statusCode == 201 || res.statusCode == 200) {
      return CourseModel.fromJson(jsonDecode(res.body) as Map<String, dynamic>);
    }
    throw Exception(_extractError(res, 'Gagal menambah kursus'));
  }

  static Future<CourseModel> updateCourse({
    required String id,
    required String title,
    required String platform,
    required String targetSkill,
    required int durationHours,
    required String courseUrl,
    String? level,
  }) async {
    final uri = Uri.parse('$baseUrl/courses/$id');
    final res = await httpClient
        .put(
          uri,
          headers: _headers,
          body: jsonEncode({
            'title': title,
            'platform': platform,
            'target_skill': targetSkill,
            'duration_hours': durationHours,
            'course_url': courseUrl,
            if (level != null) 'level': level,
          }),
        )
        .timeout(const Duration(seconds: 10));
    _checkUnauthorized(res);
    if (res.statusCode == 200) {
      return CourseModel.fromJson(jsonDecode(res.body) as Map<String, dynamic>);
    }
    throw Exception(_extractError(res, 'Gagal memperbarui kursus'));
  }

  static Future<void> deleteCourse(String id) async {
    final uri = Uri.parse('$baseUrl/courses/$id');
    final res = await httpClient
        .delete(uri, headers: _headers)
        .timeout(const Duration(seconds: 10));
    _checkUnauthorized(res);
    if (res.statusCode != 200 && res.statusCode != 204) {
      throw Exception(_extractError(res, 'Gagal menghapus kursus'));
    }
  }

  // ===========================================================================
  // 5. KAMUS KATA KUNCI & SINONIM SKILL (FULL CRUD)
  // ===========================================================================
  static Future<PaginatedResult<SkillTaxonomyModel>> getTaxonomiesPage({
    String? query,
    int? skip,
    int? limit,
  }) async {
    final uri = _buildPaginatedUri(
      '/taxonomies',
      skip: skip,
      limit: limit,
      extraQuery: (query != null && query.trim().isNotEmpty) ? {'q': query.trim()} : null,
    );
    final res = await httpClient
        .get(uri, headers: _headers)
        .timeout(const Duration(seconds: 8));
    if (res.statusCode == 200) {
      final list = jsonDecode(res.body) as List<dynamic>;
      final items = list
          .map((e) => SkillTaxonomyModel.fromJson(e as Map<String, dynamic>))
          .toList();
      return PaginatedResult<SkillTaxonomyModel>(
        items: items,
        total: _parseTotalCount(res, items.length),
        skip: skip ?? 0,
        limit: limit,
      );
    }
    throw Exception(_extractError(res, 'Gagal memuat kamus kata kunci keahlian'));
  }

  static Future<List<SkillTaxonomyModel>> getTaxonomies({
    int? skip,
    int? limit,
  }) async {
    final page = await getTaxonomiesPage(skip: skip, limit: limit);
    return page.items;
  }

  static Future<SkillTaxonomyModel> createTaxonomy({
    required String canonicalName,
    required String category,
    required List<String> aliases,
  }) async {
    final uri = Uri.parse('$baseUrl/taxonomies');
    final res = await httpClient
        .post(
          uri,
          headers: _headers,
          body: jsonEncode({
            'canonical_name': canonicalName,
            'category': category,
            'aliases': aliases,
          }),
        )
        .timeout(const Duration(seconds: 10));
    _checkUnauthorized(res);
    if (res.statusCode == 201 || res.statusCode == 200) {
      return SkillTaxonomyModel.fromJson(
        jsonDecode(res.body) as Map<String, dynamic>,
      );
    }
    throw Exception(_extractError(res, 'Gagal menambah kata kunci keahlian'));
  }

  static Future<SkillTaxonomyModel> updateTaxonomy({
    required String id,
    required String canonicalName,
    required String category,
    required List<String> aliases,
  }) async {
    final uri = Uri.parse('$baseUrl/taxonomies/$id');
    final res = await httpClient
        .put(
          uri,
          headers: _headers,
          body: jsonEncode({
            'canonical_name': canonicalName,
            'category': category,
            'aliases': aliases,
          }),
        )
        .timeout(const Duration(seconds: 10));
    _checkUnauthorized(res);
    if (res.statusCode == 200) {
      return SkillTaxonomyModel.fromJson(
        jsonDecode(res.body) as Map<String, dynamic>,
      );
    }
    throw Exception(_extractError(res, 'Gagal memperbarui kata kunci keahlian'));
  }

  static Future<void> deleteTaxonomy(String id) async {
    final uri = Uri.parse('$baseUrl/taxonomies/$id');
    final res = await httpClient
        .delete(uri, headers: _headers)
        .timeout(const Duration(seconds: 10));
    _checkUnauthorized(res);
    if (res.statusCode != 200 && res.statusCode != 204) {
      throw Exception(_extractError(res, 'Gagal menghapus kata kunci keahlian'));
    }
  }

  // ===========================================================================
  // 6. RINGKASAN ANALITIK HRD & SISTEM
  // ===========================================================================
  static Future<Map<String, dynamic>> getAnalyticsSummary() async {
    final uri = Uri.parse('$baseUrl/analytics/summary');
    final res = await httpClient
        .get(uri, headers: _headers)
        .timeout(const Duration(seconds: 8));
    _checkUnauthorized(res);
    if (res.statusCode == 200) {
      return jsonDecode(res.body) as Map<String, dynamic>;
    }
    throw Exception(_extractError(res, 'Gagal memuat ringkasan analitik HRD'));
  }
}
