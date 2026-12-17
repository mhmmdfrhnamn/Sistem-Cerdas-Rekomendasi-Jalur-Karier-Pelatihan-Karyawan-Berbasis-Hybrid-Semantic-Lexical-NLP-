class UserProfile {
  final String id;
  final String fullName;
  final String email;
  final String role; // 'employee', 'hrd', 'admin'
  final String currentTitle;

  UserProfile({
    required this.id,
    required this.fullName,
    required this.email,
    required this.role,
    required this.currentTitle,
  });

  factory UserProfile.fromJson(Map<String, dynamic> json) {
    return UserProfile(
      id: json['id']?.toString() ?? 'usr_demo',
      fullName: json['full_name']?.toString() ?? 'Andi Pratama',
      email: json['email']?.toString() ?? 'karyawan@talenta.ai',
      role: json['role']?.toString() ?? 'employee',
      currentTitle: json['current_title']?.toString() ?? 'Kandidat / Karyawan',
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'full_name': fullName,
        'email': email,
        'role': role,
        'current_title': currentTitle,
      };
}

class AuthSessionModel {
  final UserProfile user;
  final String accessToken;

  AuthSessionModel({
    required this.user,
    required this.accessToken,
  });
}

class JobRoleModel {
  final String id;
  final String title;
  final String division;
  final String careerLevel;
  final String description;
  final List<String> requiredSkills;
  final bool isActive;

  JobRoleModel({
    required this.id,
    required this.title,
    required this.division,
    required this.careerLevel,
    required this.description,
    required this.requiredSkills,
    this.isActive = true,
  });

  factory JobRoleModel.fromJson(Map<String, dynamic> json) {
    return JobRoleModel(
      id: json['id']?.toString() ?? '',
      title: json['title']?.toString() ?? '',
      division: json['division']?.toString() ?? '',
      careerLevel: json['career_level']?.toString() ?? '',
      description: json['description']?.toString() ?? '',
      requiredSkills: (json['required_skills'] as List<dynamic>? ?? [])
          .map((e) => e.toString())
          .toList(),
      isActive: json['is_active'] ?? true,
    );
  }
}

class CourseModel {
  final String id;
  final String title;
  final String platform;
  final String targetSkill;
  final String level;
  final int durationHours;
  final String courseUrl;
  final bool isFree;
  final double rating;

  CourseModel({
    required this.id,
    required this.title,
    required this.platform,
    required this.targetSkill,
    required this.level,
    required this.durationHours,
    required this.courseUrl,
    this.isFree = true,
    this.rating = 4.8,
  });

  factory CourseModel.fromJson(Map<String, dynamic> json) {
    return CourseModel(
      id: json['id']?.toString() ?? '',
      title: json['title']?.toString() ?? '',
      platform: json['platform']?.toString() ?? '',
      targetSkill: json['target_skill']?.toString() ?? '',
      level: json['level']?.toString() ?? 'Intermediate',
      durationHours: int.tryParse(json['duration_hours']?.toString() ?? '10') ?? 10,
      courseUrl: json['course_url']?.toString() ?? 'https://www.dicoding.com',
      isFree: json['is_free'] ?? true,
      rating: double.tryParse(json['rating']?.toString() ?? '4.8') ?? 4.8,
    );
  }
}

class SkillTaxonomyModel {
  final String id;
  final String canonicalName;
  final List<String> aliases;
  final String category;

  SkillTaxonomyModel({
    required this.id,
    required this.canonicalName,
    required this.aliases,
    required this.category,
  });

  factory SkillTaxonomyModel.fromJson(Map<String, dynamic> json) {
    return SkillTaxonomyModel(
      id: json['id']?.toString() ?? '',
      canonicalName: json['canonical_name']?.toString() ?? '',
      aliases: (json['aliases'] as List<dynamic>? ?? [])
          .map((e) => e.toString())
          .toList(),
      category: json['category']?.toString() ?? 'Umum',
    );
  }
}

class RoleRecommendationModel {
  final String roleId;
  final String roleTitle;
  final String division;
  final String careerLevel;
  final String description;
  final double overallMatchPercentage;
  final double lexicalMatchPercentage;
  final double semanticMatchPercentage;
  final List<String> matchedSkills;
  final List<String> missingSkills;

  RoleRecommendationModel({
    required this.roleId,
    required this.roleTitle,
    required this.division,
    required this.careerLevel,
    required this.description,
    required this.overallMatchPercentage,
    required this.lexicalMatchPercentage,
    required this.semanticMatchPercentage,
    required this.matchedSkills,
    required this.missingSkills,
  });

  factory RoleRecommendationModel.fromJson(Map<String, dynamic> json) {
    return RoleRecommendationModel(
      roleId: json['role_id']?.toString() ?? '',
      roleTitle: json['role_title']?.toString() ?? '',
      division: json['division']?.toString() ?? '',
      careerLevel: json['career_level']?.toString() ?? '',
      description: json['description']?.toString() ?? '',
      overallMatchPercentage:
          double.tryParse(json['overall_match_percentage']?.toString() ?? '0') ?? 0.0,
      lexicalMatchPercentage:
          double.tryParse(json['lexical_match_percentage']?.toString() ?? '0') ?? 0.0,
      semanticMatchPercentage:
          double.tryParse(json['semantic_match_percentage']?.toString() ?? '0') ?? 0.0,
      matchedSkills: (json['matched_skills'] as List<dynamic>? ?? [])
          .map((e) => e.toString())
          .toList(),
      missingSkills: (json['missing_skills'] as List<dynamic>? ?? [])
          .map((e) => e.toString())
          .toList(),
    );
  }
}

class PiiRedactedStats {
  final int emailsRedacted;
  final int phonesRedacted;
  final int nikRedacted;

  PiiRedactedStats({
    this.emailsRedacted = 0,
    this.phonesRedacted = 0,
    this.nikRedacted = 0,
  });

  int get totalRedacted => emailsRedacted + phonesRedacted + nikRedacted;

  factory PiiRedactedStats.fromJson(Map<String, dynamic> json) {
    return PiiRedactedStats(
      emailsRedacted: int.tryParse(json['emails_redacted']?.toString() ?? '0') ?? 0,
      phonesRedacted: int.tryParse(json['phones_redacted']?.toString() ?? '0') ?? 0,
      nikRedacted: int.tryParse(json['nik_redacted']?.toString() ?? '0') ?? 0,
    );
  }
}

class AnalysisResultModel {
  final String? recordId;
  final String candidateName;
  final bool isScannedPdf;
  final String? warning;
  final int totalSkillsDetected;
  final List<String> extractedSkills;
  final PiiRedactedStats? piiRedactedStats;
  final List<RoleRecommendationModel> topRecommendations;
  final List<CourseModel> recommendedCourses;
  final double inferenceTimeSeconds;
  final String engineModel;

  AnalysisResultModel({
    this.recordId,
    required this.candidateName,
    this.isScannedPdf = false,
    this.warning,
    required this.totalSkillsDetected,
    required this.extractedSkills,
    this.piiRedactedStats,
    required this.topRecommendations,
    required this.recommendedCourses,
    required this.inferenceTimeSeconds,
    this.engineModel = 'Hybrid Semantic-Lexical NLP',
  });

  factory AnalysisResultModel.fromJson(Map<String, dynamic> json) {
    final piiRaw = json['pii_redacted_stats'];
    return AnalysisResultModel(
      recordId: json['record_id']?.toString(),
      candidateName: json['candidate_name']?.toString() ?? 'Kandidat',
      isScannedPdf: json['is_scanned_pdf'] == true,
      warning: json['warning']?.toString(),
      totalSkillsDetected:
          int.tryParse(json['total_skills_detected']?.toString() ?? '0') ?? 0,
      extractedSkills: (json['extracted_skills'] as List<dynamic>? ?? [])
          .map((e) => e.toString())
          .toList(),
      piiRedactedStats: piiRaw is Map<String, dynamic>
          ? PiiRedactedStats.fromJson(piiRaw)
          : null,
      topRecommendations: (json['top_recommendations'] as List<dynamic>? ?? [])
          .map((e) => RoleRecommendationModel.fromJson(e as Map<String, dynamic>))
          .toList(),
      recommendedCourses: (json['recommended_courses'] as List<dynamic>? ?? [])
          .map((e) => CourseModel.fromJson(e as Map<String, dynamic>))
          .toList(),
      inferenceTimeSeconds:
          double.tryParse(json['inference_time_seconds']?.toString() ?? '0.01') ?? 0.01,
      engineModel: json['engine_model']?.toString() ?? 'Hybrid Semantic-Lexical NLP',
    );
  }
}

class AnalysisHistoryModel {
  final String id;
  final String candidateName;
  final String topRoleTitle;
  final double overallMatchScore;
  final List<String> extractedSkills;
  final List<String> missingSkills;
  final String createdAt;

  AnalysisHistoryModel({
    required this.id,
    required this.candidateName,
    required this.topRoleTitle,
    required this.overallMatchScore,
    required this.extractedSkills,
    required this.missingSkills,
    required this.createdAt,
  });

  factory AnalysisHistoryModel.fromJson(Map<String, dynamic> json) {
    return AnalysisHistoryModel(
      id: json['id']?.toString() ?? '',
      candidateName: json['candidate_name']?.toString() ?? 'Kandidat',
      topRoleTitle: json['top_role_title']?.toString() ?? '-',
      overallMatchScore:
          double.tryParse(json['overall_match_score']?.toString() ?? '0') ?? 0.0,
      extractedSkills: (json['extracted_skills'] as List<dynamic>? ?? [])
          .map((e) => e.toString())
          .toList(),
      missingSkills: (json['missing_skills'] as List<dynamic>? ?? [])
          .map((e) => e.toString())
          .toList(),
      createdAt: json['created_at']?.toString() ?? 'Tersimpan',
    );
  }
}

/// Hasil respons daftar berpaginasi yang membaca header `X-Total-Count` dari FastAPI.
class PaginatedResult<T> {
  final List<T> items;
  final int total;
  final int skip;
  final int? limit;

  const PaginatedResult({
    required this.items,
    required this.total,
    this.skip = 0,
    this.limit,
  });

  bool get hasMore => (skip + items.length) < total;
}
