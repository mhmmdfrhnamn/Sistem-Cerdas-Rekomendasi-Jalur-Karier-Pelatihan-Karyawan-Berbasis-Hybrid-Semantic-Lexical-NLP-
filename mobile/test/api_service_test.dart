import 'dart:convert';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:talenta_mobile/services/api_service.dart';

void main() {
  tearDown(() {
    ApiService.resetHttpClient();
    ApiService.accessToken = null;
    ApiService.onUnauthorized = null;
    ApiService.setBaseUrl('http://127.0.0.1:8000/api');
  });

  group('ApiService URL validation', () {
    test('accepts valid http and https base URLs', () {
      expect(ApiService.validateBaseUrl('http://127.0.0.1:8000/api'), isNull);
      expect(ApiService.validateBaseUrl('https://api.talenta.id/api'), isNull);
      expect(ApiService.validateBaseUrl('http://192.168.1.10:8000/api'), isNull);
    });

    test('rejects invalid schemes, credentials, query, fragment, and whitespace', () {
      expect(ApiService.validateBaseUrl(''), isNotNull);
      expect(ApiService.validateBaseUrl('http://127.0.0.1:8000/api test'), isNotNull);
      expect(ApiService.validateBaseUrl('javascript:alert(1)'), isNotNull);
      expect(ApiService.validateBaseUrl('file:///etc/passwd'), isNotNull);
      expect(ApiService.validateBaseUrl('http://admin:pass@127.0.0.1:8000/api'), isNotNull);
      expect(ApiService.validateBaseUrl('http://127.0.0.1:8000/api?x=1'), isNotNull);
      expect(ApiService.validateBaseUrl('http://127.0.0.1:8000/api#frag'), isNotNull);
      expect(() => ApiService.setBaseUrl('ftp://example.com'), throwsArgumentError);
    });
  });

  group('ApiService MockClient HTTP behavior', () {
    test('login HTTP 200 stores bearer token and parses user profile', () async {
      ApiService.httpClient = MockClient((req) async {
        expect(req.method, 'POST');
        expect(req.url.path, '/api/auth/login');
        return http.Response(
          jsonEncode({
            'access_token': 'jwt_mock_token_123',
            'user': {
              'id': 'usr_01',
              'full_name': 'Andi Pratama',
              'email': 'karyawan@talenta.ai',
              'role': 'employee',
              'current_title': 'Kandidat',
            },
          }),
          200,
          headers: {'content-type': 'application/json'},
        );
      });

      final session = await ApiService.login('karyawan@talenta.ai', 'talenta123');
      expect(session.accessToken, 'jwt_mock_token_123');
      expect(ApiService.accessToken, 'jwt_mock_token_123');
      expect(session.user.email, 'karyawan@talenta.ai');
    });

    test('login HTTP 422 formats FastAPI validation error list cleanly', () async {
      ApiService.httpClient = MockClient((_) async {
        return http.Response(
          jsonEncode({
            'detail': [
              {'msg': 'Value error, Email tidak valid'},
              {'msg': 'Value error, Kata sandi minimal 8 karakter'},
            ],
          }),
          422,
          headers: {'content-type': 'application/json'},
        );
      });

      await expectLater(
        ApiService.login('bad', '123'),
        throwsA(
          predicate<Exception>(
            (e) =>
                e.toString().contains('Email tidak valid') &&
                e.toString().contains('Kata sandi minimal 8 karakter') &&
                !e.toString().contains('Value error,'),
          ),
        ),
      );
    });

    test('getUsersPage sends q, skip, limit & parses X-Total-Count header', () async {
      ApiService.accessToken = 'admin_jwt';
      ApiService.httpClient = MockClient((req) async {
        expect(req.headers['Authorization'], 'Bearer admin_jwt');
        expect(req.url.queryParameters['q'], 'hrd2');
        expect(req.url.queryParameters['skip'], '25');
        expect(req.url.queryParameters['limit'], '25');
        return http.Response(
          jsonEncode([
            {
              'id': 'usr_26',
              'full_name': 'HRD Dua',
              'email': 'hrd2@talenta.ai',
              'role': 'hrd',
              'current_title': 'HRD',
            },
          ]),
          200,
          headers: {
            'content-type': 'application/json',
            'x-total-count': '40',
          },
        );
      });

      final page = await ApiService.getUsersPage(query: 'hrd2', skip: 25, limit: 25);
      expect(page.items.length, 1);
      expect(page.total, 40);
      expect(page.hasMore, isTrue);
    });

    test('HTTP 401 clears token, fires onUnauthorized, and throws UnauthorizedException', () async {
      ApiService.accessToken = 'expired_jwt';
      String? notifiedMsg;
      ApiService.onUnauthorized = (msg) => notifiedMsg = msg;

      ApiService.httpClient = MockClient((_) async {
        return http.Response(
          jsonEncode({'detail': 'Token sudah kedaluwarsa.'}),
          401,
          headers: {'content-type': 'application/json'},
        );
      });

      await expectLater(
        ApiService.getHistoryPage(userId: 'usr_01'),
        throwsA(isA<UnauthorizedException>()),
      );
      expect(ApiService.accessToken, isNull);
      expect(notifiedMsg, 'Token sudah kedaluwarsa.');
    });

    test('pingServer rejects invalid URL before network call and succeeds on 200', () async {
      final invalidRes = await ApiService.pingServer('javascript:alert(1)');
      expect(invalidRes['ok'], isFalse);

      ApiService.httpClient = MockClient((req) async {
        expect(req.url.toString(), 'http://127.0.0.1:8000/');
        return http.Response('{"status":"ok"}', 200);
      });
      final okRes = await ApiService.pingServer('http://127.0.0.1:8000/api');
      expect(okRes['ok'], isTrue);
    });
  });
}
