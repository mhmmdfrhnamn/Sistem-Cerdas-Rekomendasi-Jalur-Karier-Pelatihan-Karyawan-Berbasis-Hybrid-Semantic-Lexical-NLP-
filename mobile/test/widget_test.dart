import 'package:flutter_test/flutter_test.dart';
import 'package:talenta_mobile/main.dart';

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
}
