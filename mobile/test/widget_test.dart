import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:talenta_mobile/main.dart';
import 'package:talenta_mobile/models/talenta_models.dart';
import 'package:talenta_mobile/screens/admin/hrd_analytics_tab.dart';
import 'package:talenta_mobile/screens/admin/roles_crud_tab.dart';
import 'package:talenta_mobile/screens/admin/users_crud_tab.dart';
import 'package:talenta_mobile/screens/auth_screen.dart';
import 'package:talenta_mobile/screens/candidate/career_results_tab.dart';
import 'package:talenta_mobile/screens/candidate/cv_wizard_tab.dart';
import 'package:talenta_mobile/screens/candidate/explore_tab.dart';
import 'package:talenta_mobile/screens/candidate/history_tab.dart';
import 'package:talenta_mobile/widgets/dokterian_components.dart';

void main() {
  setUpAll(() {
    GoogleFonts.config.allowRuntimeFetching = false;
  });

  testWidgets('TALENTA v2.0 AuthScreen renders clean manual login & register without demo buttons',
      (WidgetTester tester) async {
    await tester.pumpWidget(
      const TalentaArchitectMobileApp(skipSessionRestore: true),
    );
    await tester.pumpAndSettle();

    expect(find.text('Masuk Akun'), findsOneWidget);
    expect(find.text('Daftar Baru'), findsOneWidget);
    expect(find.text('Masuk ke Portal'), findsOneWidget);
    expect(find.text('MODE DEMO 1-KLIK'), findsNothing);
    expect(find.text('Masuk sebagai Kandidat / Karyawan'), findsNothing);
    expect(find.text('Masuk sebagai Manajer HRD'), findsNothing);
    expect(find.text('Masuk sebagai Admin Sistem'), findsNothing);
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

    expect(find.text('Tambah Jabatan Baru'), findsOneWidget);
    expect(find.text('Nama jabatan dan minimal 1 skill wajib diisi.'), findsOneWidget);
  });

  testWidgets('S3-05 CvWizardTab displays error banner with retry & dismiss actions',
      (WidgetTester tester) async {
    final skillCtrl = TextEditingController();
    addTearDown(skillCtrl.dispose);
    var retried = false;
    var dismissed = false;

    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: CvWizardTab(
            candidateName: 'Andi Pratama',
            selectedFileName: null,
            selectedFileSizeKb: null,
            editableSkills: const ['Python', 'FastAPI'],
            alphaWeight: 0.6,
            isAnalyzing: false,
            isScannedWarn: false,
            noticeMessage: null,
            errorMessage: 'Koneksi backend terputus',
            newSkillCtrl: skillCtrl,
            demoPresets: const [],
            onDismissError: () => dismissed = true,
            onRetryAnalyze: () => retried = true,
            onSelectPreset: (_) {},
            onPickPdf: () {},
            onRemoveSkill: (_) {},
            onAddManualSkill: () {},
            onAlphaChanged: (_) {},
            onRunAnalysis: () {},
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Koneksi backend terputus'), findsOneWidget);
    await tester.tap(find.text('Coba Lagi'));
    expect(retried, isTrue);
    await tester.tap(find.text('Tutup'));
    expect(dismissed, isTrue);
  });

  testWidgets('S3-05 ExploreTab filters courses and switches to career roles tab',
      (WidgetTester tester) async {
    final searchCtrl = TextEditingController();
    addTearDown(searchCtrl.dispose);
    var selectedSub = 0;

    final courses = [
      CourseModel(
        id: 'c1',
        title: 'Python FastAPI Mastery',
        platform: 'Dicoding',
        targetSkill: 'FastAPI',
        level: 'Intermediate',
        durationHours: 14,
        courseUrl: 'https://www.dicoding.com',
        isFree: true,
        rating: 4.9,
      ),
    ];
    final roles = [
      JobRoleModel(
        id: 'r1',
        title: 'Backend Developer',
        division: 'Software Engineering',
        careerLevel: 'Mid-Senior',
        description: 'Membangun API handal.',
        requiredSkills: const ['Python', 'FastAPI'],
        isActive: true,
      ),
    ];

    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: StatefulBuilder(
            builder: (context, setState) => ExploreTab(
              exploreSubTab: selectedSub,
              courses: courses,
              roles: roles,
              catalogSearchCtrl: searchCtrl,
              onRefresh: () async {},
              onSubTabChanged: (idx) => setState(() => selectedSub = idx),
              onSearchChanged: () => setState(() {}),
            ),
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Python FastAPI Mastery'), findsOneWidget);
    await tester.tap(find.text('Jalur Karier (1)'));
    await tester.pumpAndSettle();
    expect(find.text('Backend Developer'), findsOneWidget);
  });

  testWidgets('S3-05 UsersCrudTab enforces self-action guard and renders error state',
      (WidgetTester tester) async {
    final adminUser = UserProfile(
      id: 'usr_admin_01',
      fullName: 'Admin Utama',
      email: 'admin@talenta.ai',
      role: 'admin',
      currentTitle: 'Administrator',
    );

    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: UsersCrudTab(
            currentUser: adminUser,
            users: [adminUser],
            loadError: null,
            onRefresh: () async {},
            onConfirmDelete: (_, __) async => false,
            onShowSnack: (_, {bool isError = false}) {},
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Admin Utama'), findsOneWidget);
    expect(find.text('Anda'), findsOneWidget);
    // Tombol Hapus pada akun sendiri harus nonaktif (onPressed == null)
    final deleteBtn = tester.widget<ButtonStyleButton>(
      find.ancestor(
        of: find.text('Hapus'),
        matching: find.byWidgetPredicate((w) => w is ButtonStyleButton),
      ),
    );
    expect(deleteBtn.onPressed, isNull);
  });

  testWidgets('M2 narrow viewport (360x740) renders Dokterian components & skeleton without overflow',
      (WidgetTester tester) async {
    tester.view.physicalSize = const Size(360, 740);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(() {
      tester.view.resetPhysicalSize();
      tester.view.resetDevicePixelRatio();
    });

    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          backgroundColor: Colors.white,
          body: SafeArea(
            child: Column(
              children: [
                DokterianGreetingHeader(
                  displayName: 'Andi Pratama Putra',
                  roleBadge: 'Kandidat',
                  onProfileTap: () {},
                  onLogoutTap: () {},
                ),
                Expanded(
                  child: ListView(
                    padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),
                    children: [
                      DokterianFeaturedCard(
                        leadingIcon: Icons.auto_awesome_rounded,
                        title: 'Analisis CV & Karier AI',
                        subtitle: 'Hybrid NLP • Privasi PII Terlindungi',
                        metaLeftIcon: Icons.verified_rounded,
                        metaLeftText: '6 Skill Terdaftar',
                        metaRightIcon: Icons.tune_rounded,
                        metaRightText: 'Bobot α 60%',
                        onTap: () {},
                      ),
                      const SizedBox(height: 16),
                      DokterianQuickActionRow(
                        items: [
                          QuickActionItem(icon: Icons.upload_file_rounded, label: 'Unggah CV', onTap: () {}),
                          QuickActionItem(icon: Icons.workspace_premium_rounded, label: 'Karier', onTap: () {}),
                          QuickActionItem(icon: Icons.menu_book_rounded, label: 'Kursus', onTap: () {}),
                          QuickActionItem(icon: Icons.history_rounded, label: 'Riwayat', onTap: () {}),
                        ],
                      ),
                      const SizedBox(height: 16),
                      const DokterianSectionHeader(
                        title: 'Daftar Rekomendasi Karier',
                        subtitle: 'Diproses secara real-time oleh engine Hybrid NLP',
                      ),
                      const SizedBox(height: 12),
                      const DokterianSkeletonCard(),
                    ],
                  ),
                ),
              ],
            ),
          ),
          bottomNavigationBar: DokterianBottomNavBar(
            selectedIndex: 0,
            onDestinationSelected: (_) {},
            items: const [
              DokterianNavItem(icon: Icons.home_outlined, activeIcon: Icons.home_rounded, label: 'Beranda'),
              DokterianNavItem(icon: Icons.workspace_premium_outlined, activeIcon: Icons.workspace_premium_rounded, label: 'Karier'),
              DokterianNavItem(icon: Icons.explore_outlined, activeIcon: Icons.explore_rounded, label: 'Eksplorasi'),
              DokterianNavItem(icon: Icons.history_outlined, activeIcon: Icons.history_rounded, label: 'Riwayat'),
            ],
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Hi Andi Pratama Putra'), findsOneWidget);
    expect(find.text('Daftar Rekomendasi Karier'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
