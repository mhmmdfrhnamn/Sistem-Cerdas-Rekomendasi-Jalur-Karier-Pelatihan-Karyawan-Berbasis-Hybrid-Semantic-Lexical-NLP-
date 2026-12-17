import 'package:flutter_test/flutter_test.dart';
import 'package:talenta_mobile/models/talenta_models.dart';

void main() {
  group('talenta_models JSON parsing & edge cases', () {
    test('UserProfile roundtrip & default fallbacks', () {
      final user = UserProfile.fromJson({
        'id': 'usr_01',
        'full_name': 'Andi Pratama',
        'email': 'andi@talenta.ai',
        'role': 'employee',
        'current_title': 'Backend Engineer',
      });
      expect(user.id, 'usr_01');
      expect(user.fullName, 'Andi Pratama');
      expect(user.toJson()['email'], 'andi@talenta.ai');

      final fallback = UserProfile.fromJson({});
      expect(fallback.fullName, 'Pengguna Talenta');
      expect(fallback.role, 'employee');
    });

    test('JobRoleModel & SkillTaxonomyModel parse lists safely', () {
      final role = JobRoleModel.fromJson({
        'id': 'role_1',
        'title': 'Backend Developer',
        'division': 'Engineering',
        'career_level': 'Mid',
        'description': 'Build APIs',
        'required_skills': ['Python', 'FastAPI'],
      });
      expect(role.requiredSkills, ['Python', 'FastAPI']);

      final emptyRole = JobRoleModel.fromJson({'id': 'role_2'});
      expect(emptyRole.requiredSkills, isEmpty);

      final tax = SkillTaxonomyModel.fromJson({
        'id': 'tax_1',
        'canonical_name': 'Flutter',
        'category': 'Mobile',
        'aliases': ['flutter sdk', 'dart flutter'],
      });
      expect(tax.canonicalName, 'Flutter');
      expect(tax.aliases.length, 2);
    });

    test('CourseModel handles numeric string duration & defaults', () {
      final c = CourseModel.fromJson({
        'id': 'crs_1',
        'title': 'Docker Mastery',
        'platform': 'Dicoding',
        'target_skill': 'Docker',
        'level': 'Intermediate',
        'duration_hours': '14',
        'course_url': 'https://dicoding.com/docker',
        'is_free': true,
        'rating': '4.9',
      });
      expect(c.durationHours, 14);
      expect(c.rating, 4.9);
      expect(c.isFree, isTrue);
    });

    test('AnalysisResultModel & AnalysisHistoryModel handle full and sparse payloads', () {
      final result = AnalysisResultModel.fromJson({
        'candidate_name': 'Andi',
        'extracted_skills': ['Python', 'FastAPI'],
        'is_scanned_pdf': false,
        'pii_redacted_stats': {
          'emails_redacted': 1,
          'phones_redacted': 1,
          'nik_redacted': 0,
        },
        'top_recommendations': [
          {
            'role_id': 'role_1',
            'role_title': 'Backend Developer',
            'division': 'Engineering',
            'career_level': 'Mid',
            'description': 'API Dev',
            'overall_match_percentage': 86.5,
            'lexical_score_percentage': 90.0,
            'semantic_score_percentage': 81.2,
            'matched_skills': ['Python', 'FastAPI'],
            'missing_skills': ['Docker'],
            'recommended_courses': [],
          },
        ],
        'inference_time_seconds': 0.015,
      });
      expect(result.extractedSkills, ['Python', 'FastAPI']);
      expect(result.piiRedactedStats?.totalRedacted, 2);
      expect(result.topRecommendations.first.overallMatchPercentage, 86.5);

      final hist = AnalysisHistoryModel.fromJson({
        'id': 'anl_1',
        'candidate_name': 'Andi',
        'top_role_title': 'Backend Developer',
        'overall_match_score': '84.5',
        'extracted_skills': ['Python'],
        'missing_skills': ['Docker'],
      });
      expect(hist.overallMatchScore, 84.5);
      expect(hist.missingSkills, ['Docker']);
    });

    test('PaginatedResult computes hasMore accurately', () {
      const page1 = PaginatedResult<int>(items: [1, 2, 3], total: 10, skip: 0, limit: 3);
      expect(page1.hasMore, isTrue);

      const lastPage = PaginatedResult<int>(items: [10], total: 10, skip: 9, limit: 3);
      expect(lastPage.hasMore, isFalse);

      const emptyPage = PaginatedResult<int>(items: [], total: 0, skip: 0, limit: 20);
      expect(emptyPage.hasMore, isFalse);
    });
  });
}
