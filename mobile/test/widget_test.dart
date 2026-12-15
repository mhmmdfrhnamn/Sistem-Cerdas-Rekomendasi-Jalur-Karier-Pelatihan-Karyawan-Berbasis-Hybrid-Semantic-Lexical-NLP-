import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:talenta_mobile/main.dart';
import 'package:talenta_mobile/screens/auth_screen.dart';

void main() {
  testWidgets('TALENTA v2.0 AuthScreen renders login & 1-click demo roles',
      (WidgetTester tester) async {
    await tester.pumpWidget(
      const TalentaArchitectMobileApp(skipSessionRestore: true),
    );
    await tester.pumpAndSettle();

    expect(find.text('Masuk Akun'), findsOneWidget);
    expect(find.text('Daftar Baru'), findsOneWidget);
    expect(find.text('Masuk sebagai Kandidat / Karyawan'), findsOneWidget);
    expect(find.text('Masuk sebagai Manajer HRD'), findsOneWidget);
    expect(find.text('Masuk sebagai Admin Sistem'), findsOneWidget);
  });

  testWidgets('S2-04 AuthScreen displays initial 401 session expired notice',
      (WidgetTester tester) async {
    const expiredMsg = 'Sesi Anda telah berakhir. Silakan masuk kembali.';
    await tester.pumpWidget(
      MaterialApp(
        home: AuthScreen(
          onAuthenticated: (_) async {},
          initialError: expiredMsg,
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text(expiredMsg), findsOneWidget);
  });
}
