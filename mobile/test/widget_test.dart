import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:talenta_mobile/main.dart';
import 'package:talenta_mobile/screens/admin/hrd_analytics_tab.dart';
import 'package:talenta_mobile/screens/admin/roles_crud_tab.dart';
import 'package:talenta_mobile/screens/auth_screen.dart';
import 'package:talenta_mobile/screens/candidate/career_results_tab.dart';
import 'package:talenta_mobile/screens/candidate/history_tab.dart';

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

  testWidgets('S2-06 CareerResultsTab renders empty state & triggers wizard CTA',
      (WidgetTester tester) async {
    var jumpedToWizard = false;
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: CareerResultsTab(
            analysisResult: null,
            alphaWeight: 0.6,
            showAiFormula: false,
            onToggleAiFormula: () {},
            onGoToWizard: () => jumpedToWizard = true,
            onLearnMissingSkill: (_) {},
            onOpenIdpSheet: (_, __) {},
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Belum Ada Hasil Analisis Karier'), findsOneWidget);
    await tester.tap(find.text('Mulai Unggah CV / Pilih Skill'));
    expect(jumpedToWizard, isTrue);
  });

  testWidgets('S2-06 HistoryTab renders empty state when candidate has no history',
      (WidgetTester tester) async {
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: HistoryTab(
            history: const [],
            onRefresh: () async {},
            onDeleteHistory: (_) {},
            onRerunHistory: (_) {},
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Riwayat Analisis Karier Saya'), findsOneWidget);
    expect(
      find.text(
        'Belum ada riwayat analisis yang tersimpan. Silakan jalankan analisis CV pada tab Beranda.',
      ),
      findsOneWidget,
    );
  });

  testWidgets('S2-06 HrdAnalyticsTab renders error banner & honest empty states',
      (WidgetTester tester) async {
    var retried = false;
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: HrdAnalyticsTab(
            stats: const {},
            topMissingSkills: const [],
            recentEvaluations: const [],
            loadError: 'Server tidak merespons',
            onRefresh: () async {
              retried = true;
            },
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.textContaining('Server tidak merespons'), findsOneWidget);
    expect(find.text('Skill Gap Utama: Belum ada data'), findsOneWidget);
    await tester.tap(find.text('Coba Lagi'));
    expect(retried, isTrue);
  });

  testWidgets('S2-06b RolesCrudTab shows loadError banner & keeps form dialog open on validation error',
      (WidgetTester tester) async {
    var retried = false;
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: RolesCrudTab(
            roles: const [],
            loadError: 'Koneksi gagal',
            onRefresh: () async {
              retried = true;
            },
            onConfirmDelete: (_, __) async => false,
            onShowSnack: (_, {bool isError = false}) {},
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.textContaining('Koneksi gagal'), findsOneWidget);
    await tester.tap(find.text('Coba Lagi'));
    expect(retried, isTrue);

    await tester.tap(find.text('Tambah'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Simpan Jabatan'));
    await tester.pumpAndSettle();

    // Dialog tetap terbuka dan menampilkan pesan validasi di dalam dialog
    expect(find.text('Tambah Jabatan Baru'), findsOneWidget);
    expect(find.text('Nama jabatan dan minimal 1 skill wajib diisi.'), findsOneWidget);
  });
}
