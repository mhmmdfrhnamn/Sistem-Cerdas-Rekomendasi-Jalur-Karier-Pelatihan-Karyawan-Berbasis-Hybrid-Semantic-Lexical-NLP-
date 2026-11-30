import 'dart:convert';
import 'dart:typed_data';
import 'package:http/http.dart' as http;
import '../models/talenta_models.dart';

class ApiService {
  /// Default URL FastAPI Backend:
  /// - Gunakan http://10.0.2.2:8000/api untuk Android Emulator
  /// - Gunakan http://127.0.0.1:8000/api untuk Windows / Web / iOS Simulator
  /// - Bisa diubah langsung oleh user lewat dialog Pengaturan Server di AppBar
  static String baseUrl = 'http://127.0.0.1:8000/api';

  static Map<String, String> get _headers => {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      };

  // ===========================================================================
  // 1. AUTENTIKASI & MODE DEMO 1-KLIK
  // ===========================================================================
  static Future<UserProfile> login(String email, String password) async {
    final uri = Uri.parse('$baseUrl/auth/login');
    final res = await http
        .post(
          uri,
          headers: _headers,
          body: jsonEncode({'email': email, 'password': password}),
        )
        .timeout(const Duration(seconds: 10));

    if (res.statusCode == 200) {
      final data = jsonDecode(res.body);
      return UserProfile.fromJson(data['user']);
    } else {
      final err = jsonDecode(res.body);
      throw Exception(err['detail'] ?? 'Login gagal.');
    }
  }

  static Future<UserProfile> register({
    required String fullName,
    required String email,
    required String password,
    required String role,
    required String currentTitle,
  }) async {
    final uri = Uri.parse('$baseUrl/auth/register');
    final res = await http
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
      final data = jsonDecode(res.body);
      return UserProfile.fromJson(data['user']);
    } else {
      final err = jsonDecode(res.body);
      throw Exception(err['detail'] ?? 'Registrasi gagal.');
    }
  }

  static Future<UserProfile> demoLogin(String role) async {
    try {
      final uri = Uri.parse('$baseUrl/auth/demo');
      final res = await http
          .post(
            uri,
            headers: _headers,
            body: jsonEncode({'role': role}),
          )
          .timeout(const Duration(seconds: 6));

      if (res.statusCode == 200) {
        final data = jsonDecode(res.body);
        return UserProfile.fromJson(data['user']);
      }
    } catch (_) {
      // Fallback profil lokal jika backend belum dinyalakan
    }

    if (role == 'hrd') {
      return UserProfile(
        id: 'usr_hrd_01',
        fullName: 'Siti Nurhaliza, M.Psi',
        email: 'hrd@talenta.ai',
        role: 'hrd',
        currentTitle: 'Manajer HRD & Pelatihan',
      );
    } else if (role == 'admin') {
      return UserProfile(
        id: 'usr_admin_01',
        fullName: 'Admin Sistem Talenta',
        email: 'admin@talenta.ai',
        role: 'admin',
        currentTitle: 'Administrator Sistem & Data',
      );
    }
    return UserProfile(
      id: 'usr_karyawan_01',
      fullName: 'Andi Pratama',
      email: 'karyawan@talenta.ai',
      role: 'employee',
      currentTitle: 'Kandidat / Karyawan',
    );
  }

  // ===========================================================================
  // 2. ANALISIS CV PDF & DAFTAR KEAHLIAN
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

    final streamed = await request.send().timeout(const Duration(seconds: 25));
    final res = await http.Response.fromStream(streamed);

    if (res.statusCode == 200) {
      return AnalysisResultModel.fromJson(jsonDecode(res.body));
    } else {
      throw Exception('Gagal menganalisis PDF (${res.statusCode})');
    }
  }

  static Future<AnalysisResultModel> analyzeSkills({
    required List<String> skills,
    required String candidateName,
    required double alphaWeight,
    String? userId,
    bool saveHistory = true,
  }) async {
    final uri = Uri.parse('$baseUrl/analyze/skills');
    final res = await http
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

    if (res.statusCode == 200) {
      return AnalysisResultModel.fromJson(jsonDecode(res.body));
    } else {
      throw Exception('Gagal menghitung kecocokan keahlian.');
    }
  }

  static Future<List<AnalysisHistoryModel>> getHistory({String? userId}) async {
    final query = userId != null ? '?user_id=$userId' : '';
    final uri = Uri.parse('$baseUrl/analyze/history$query');
    final res = await http.get(uri, headers: _headers).timeout(const Duration(seconds: 8));
    if (res.statusCode == 200) {
      final list = jsonDecode(res.body) as List<dynamic>;
      return list
          .map((e) => AnalysisHistoryModel.fromJson(e as Map<String, dynamic>))
          .toList();
    }
    return [];
  }

  // ===========================================================================
  // 3. MASTER POSISI JABATAN (FULL CRUD)
  // ===========================================================================
  static Future<List<JobRoleModel>> getRoles() async {
    final uri = Uri.parse('$baseUrl/roles');
    final res = await http.get(uri, headers: _headers).timeout(const Duration(seconds: 8));
    if (res.statusCode == 200) {
      final list = jsonDecode(res.body) as List<dynamic>;
      return list.map((e) => JobRoleModel.fromJson(e as Map<String, dynamic>)).toList();
    }
    return [];
  }

  static Future<JobRoleModel> createRole({
    required String title,
    required String division,
    required String careerLevel,
    required String description,
    required List<String> requiredSkills,
  }) async {
    final uri = Uri.parse('$baseUrl/roles');
    final res = await http.post(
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
    );
    if (res.statusCode == 201 || res.statusCode == 200) {
      return JobRoleModel.fromJson(jsonDecode(res.body));
    }
    throw Exception('Gagal menambah posisi jabatan.');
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
    final res = await http.put(
      uri,
      headers: _headers,
      body: jsonEncode({
        'title': title,
        'division': division,
        'career_level': careerLevel,
        'description': description,
        'required_skills': requiredSkills,
      }),
    );
    if (res.statusCode == 200) {
      return JobRoleModel.fromJson(jsonDecode(res.body));
    }
    throw Exception('Gagal memperbarui posisi jabatan.');
  }

  static Future<void> deleteRole(String id) async {
    final uri = Uri.parse('$baseUrl/roles/$id');
    await http.delete(uri, headers: _headers);
  }

  // ===========================================================================
  // 4. KATALOG KURSUS PELATIHAN (FULL CRUD)
  // ===========================================================================
  static Future<List<CourseModel>> getCourses() async {
    final uri = Uri.parse('$baseUrl/courses');
    final res = await http.get(uri, headers: _headers).timeout(const Duration(seconds: 8));
    if (res.statusCode == 200) {
      final list = jsonDecode(res.body) as List<dynamic>;
      return list.map((e) => CourseModel.fromJson(e as Map<String, dynamic>)).toList();
    }
    return [];
  }

  static Future<CourseModel> createCourse({
    required String title,
    required String platform,
    required String targetSkill,
    required int durationHours,
    required String courseUrl,
  }) async {
    final uri = Uri.parse('$baseUrl/courses');
    final res = await http.post(
      uri,
      headers: _headers,
      body: jsonEncode({
        'title': title,
        'platform': platform,
        'target_skill': targetSkill,
        'level': 'Intermediate',
        'duration_hours': durationHours,
        'course_url': courseUrl,
        'is_free': true,
        'rating': 4.8,
      }),
    );
    if (res.statusCode == 201 || res.statusCode == 200) {
      return CourseModel.fromJson(jsonDecode(res.body));
    }
    throw Exception('Gagal menambah kursus.');
  }

  static Future<void> deleteCourse(String id) async {
    final uri = Uri.parse('$baseUrl/courses/$id');
    await http.delete(uri, headers: _headers);
  }

  // ===========================================================================
  // 5. KAMUS KATA KUNCI & SINONIM SKILL (FULL CRUD)
  // ===========================================================================
  static Future<List<SkillTaxonomyModel>> getTaxonomies() async {
    final uri = Uri.parse('$baseUrl/taxonomies');
    final res = await http.get(uri, headers: _headers).timeout(const Duration(seconds: 8));
    if (res.statusCode == 200) {
      final list = jsonDecode(res.body) as List<dynamic>;
      return list
          .map((e) => SkillTaxonomyModel.fromJson(e as Map<String, dynamic>))
          .toList();
    }
    return [];
  }

  static Future<SkillTaxonomyModel> createTaxonomy({
    required String canonicalName,
    required String category,
    required List<String> aliases,
  }) async {
    final uri = Uri.parse('$baseUrl/taxonomies');
    final res = await http.post(
      uri,
      headers: _headers,
      body: jsonEncode({
        'canonical_name': canonicalName,
        'category': category,
        'aliases': aliases,
      }),
    );
    if (res.statusCode == 201 || res.statusCode == 200) {
      return SkillTaxonomyModel.fromJson(jsonDecode(res.body));
    }
    throw Exception('Gagal menambah kata kunci keahlian.');
  }

  static Future<void> deleteTaxonomy(String id) async {
    final uri = Uri.parse('$baseUrl/taxonomies/$id');
    await http.delete(uri, headers: _headers);
  }

  // ===========================================================================
  // 6. RINGKASAN ANALITIK HRD & SISTEM
  // ===========================================================================
  static Future<Map<String, dynamic>> getAnalyticsSummary() async {
    final uri = Uri.parse('$baseUrl/analytics/summary');
    final res = await http.get(uri, headers: _headers).timeout(const Duration(seconds: 8));
    if (res.statusCode == 200) {
      return jsonDecode(res.body) as Map<String, dynamic>;
    }
    return {};
  }
}
