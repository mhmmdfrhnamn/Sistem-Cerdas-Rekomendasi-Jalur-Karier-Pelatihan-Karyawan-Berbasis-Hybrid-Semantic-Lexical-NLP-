import 'package:flutter/material.dart';
import '../core/theme.dart';
import '../models/talenta_models.dart';
import '../services/api_service.dart';
import '../widgets/profile_settings_sheet.dart';

class AdminHrdPortalScreen extends StatefulWidget {
  final UserProfile currentUser;
  final Future<void> Function() onLogout;
  final Future<void> Function(String role) onSwitchRole;
  final Future<void> Function(UserProfile updated)? onUserUpdated;

  const AdminHrdPortalScreen({
    super.key,
    required this.currentUser,
    required this.onLogout,
    required this.onSwitchRole,
    this.onUserUpdated,
  });

  @override
  State<AdminHrdPortalScreen> createState() => _AdminHrdPortalScreenState();
}

class _AdminHrdPortalScreenState extends State<AdminHrdPortalScreen> {
  int _selectedIndex = 0;
  bool _isLoading = false;
  String? _loadError;

  Map<String, dynamic> _stats = {
    'total_job_roles': 0,
    'total_courses': 0,
    'total_taxonomy_terms': 0,
    'total_evaluations_run': 0,
    'avg_gap_per_candidate': 0.0,
    'qualified_percentage': 0.0,
    'top_priority_skill': '-',
  };
  List<dynamic> _topMissingSkills = [];
  List<dynamic> _recentEvaluations = [];

  List<JobRoleModel> _roles = [];
  List<CourseModel> _courses = [];
  List<SkillTaxonomyModel> _taxonomies = [];
  List<UserProfile> _users = [];

  final _roleSearchCtrl = TextEditingController();
  final _courseSearchCtrl = TextEditingController();
  final _taxSearchCtrl = TextEditingController();
  final _userSearchCtrl = TextEditingController();

  @override
  void initState() {
    super.initState();
    _selectedIndex = widget.currentUser.role == 'admin' ? 1 : 0;
    _refreshAllData();
  }

  @override
  void dispose() {
    _roleSearchCtrl.dispose();
    _courseSearchCtrl.dispose();
    _taxSearchCtrl.dispose();
    _userSearchCtrl.dispose();
    super.dispose();
  }

  void _showSnack(String msg, {bool isError = false}) {
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(msg),
        backgroundColor: isError ? TalentaTheme.roseGap : TalentaTheme.slateNavy,
      ),
    );
  }

  Future<bool> _confirmDelete(String entityType, String label) async {
    final res = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(
          'Hapus $entityType?',
          style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
        ),
        content: Text(
          'Apakah Anda yakin ingin menghapus "$label"? Tindakan ini langsung memperbarui database.',
          style: const TextStyle(fontSize: 12.5),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('Batal'),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: TalentaTheme.roseGap),
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('Ya, Hapus'),
          ),
        ],
      ),
    );
    return res == true;
  }

  Future<void> _refreshAllData() async {
    setState(() {
      _isLoading = true;
      _loadError = null;
    });
    try {
      String? fetchError;
      final isAdmin = widget.currentUser.role == 'admin';
      final results = await Future.wait([
        ApiService.getAnalyticsSummary().catchError((e) {
          fetchError = e.toString().replaceAll('Exception: ', '').trim();
          return <String, dynamic>{};
        }),
        ApiService.getRoles().catchError((_) => <JobRoleModel>[]),
        ApiService.getCourses().catchError((_) => <CourseModel>[]),
        ApiService.getTaxonomies().catchError((_) => <SkillTaxonomyModel>[]),
        isAdmin
            ? ApiService.getUsers().catchError((e) {
                fetchError ??= e.toString().replaceAll('Exception: ', '').trim();
                return <UserProfile>[];
              })
            : Future.value(<UserProfile>[]),
      ]);

      if (!mounted) return;
      final summary = results[0] as Map<String, dynamic>;
      setState(() {
        _loadError = fetchError;
        if (summary['stats'] != null) {
          _stats = Map<String, dynamic>.from(summary['stats']);
        }
        if (summary['top_missing_skills'] != null) {
          _topMissingSkills = List<dynamic>.from(summary['top_missing_skills']);
        } else {
          _topMissingSkills = [];
        }
        if (summary['recent_evaluations'] != null) {
          _recentEvaluations = List<dynamic>.from(summary['recent_evaluations']);
        } else {
          _recentEvaluations = [];
        }
        _roles = results[1] as List<JobRoleModel>;
        _courses = results[2] as List<CourseModel>;
        _taxonomies = results[3] as List<SkillTaxonomyModel>;
        _users = results[4] as List<UserProfile>;
      });
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  // ===========================================================================
  // DIALOG FULL CRUD POSISI JABATAN (TAMBAH / EDIT)
  // ===========================================================================
  void _showRoleFormDialog({JobRoleModel? existing}) {
    final titleCtrl = TextEditingController(text: existing?.title ?? '');
    final divCtrl =
        TextEditingController(text: existing?.division ?? 'Software Engineering');
    final levelCtrl =
        TextEditingController(text: existing?.careerLevel ?? 'Mid-Senior');
    final descCtrl = TextEditingController(text: existing?.description ?? '');
    final skillsCtrl = TextEditingController(
      text: existing != null
          ? existing.requiredSkills.join(', ')
          : 'Python, FastAPI, PostgreSQL, Docker',
    );

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(
          existing != null ? 'Edit Jabatan: ${existing.title}' : 'Tambah Jabatan Baru',
          style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
        ),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: titleCtrl,
                style: const TextStyle(fontSize: 12.5),
                decoration: const InputDecoration(labelText: 'Nama Posisi Jabatan'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: divCtrl,
                style: const TextStyle(fontSize: 12.5),
                decoration: const InputDecoration(labelText: 'Divisi / Bidang'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: levelCtrl,
                style: const TextStyle(fontSize: 12.5),
                decoration: const InputDecoration(labelText: 'Tingkatan Level'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: descCtrl,
                maxLines: 2,
                style: const TextStyle(fontSize: 12.5),
                decoration: const InputDecoration(labelText: 'Deskripsi Singkat'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: skillsCtrl,
                style: const TextStyle(fontSize: 12.5),
                decoration: const InputDecoration(
                  labelText: 'Syarat Keahlian Wajib (Pisahkan koma)',
                ),
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Batal'),
          ),
          ElevatedButton(
            onPressed: () async {
              final titleVal = titleCtrl.text.trim();
              final divVal = divCtrl.text.trim();
              final levelVal = levelCtrl.text.trim();
              final descVal = descCtrl.text.trim();
              final skills = skillsCtrl.text
                  .split(',')
                  .map((s) => s.trim())
                  .where((s) => s.isNotEmpty)
                  .toList();
              if (titleVal.isEmpty || skills.isEmpty) {
                _showSnack('Nama jabatan dan minimal 1 skill wajib diisi.', isError: true);
                return;
              }

              Navigator.pop(ctx);
              try {
                if (existing != null) {
                  await ApiService.updateRole(
                    id: existing.id,
                    title: titleVal,
                    division: divVal,
                    careerLevel: levelVal,
                    description: descVal,
                    requiredSkills: skills,
                  );
                  _showSnack('Jabatan "$titleVal" berhasil diperbarui.');
                } else {
                  await ApiService.createRole(
                    title: titleVal,
                    division: divVal,
                    careerLevel: levelVal,
                    description: descVal.isEmpty
                        ? 'Standar posisi $titleVal'
                        : descVal,
                    requiredSkills: skills,
                  );
                  _showSnack('Jabatan "$titleVal" berhasil ditambahkan.');
                }
                await _refreshAllData();
              } catch (e) {
                _showSnack(e.toString().replaceAll('Exception: ', ''), isError: true);
              }
            },
            child: const Text('Simpan Jabatan'),
          ),
        ],
      ),
    ).then((_) {
      titleCtrl.dispose();
      divCtrl.dispose();
      levelCtrl.dispose();
      descCtrl.dispose();
      skillsCtrl.dispose();
    });
  }

  // ===========================================================================
  // DIALOG FULL CRUD KURSUS PELATIHAN (TAMBAH / EDIT)
  // ===========================================================================
  void _showCourseFormDialog({CourseModel? existing}) {
    final titleCtrl = TextEditingController(text: existing?.title ?? '');
    final skillCtrl = TextEditingController(text: existing?.targetSkill ?? '');
    final platformCtrl = TextEditingController(text: existing?.platform ?? 'Dicoding');
    final levelCtrl = TextEditingController(text: existing?.level ?? 'Intermediate');
    final hoursCtrl =
        TextEditingController(text: (existing?.durationHours ?? 12).toString());
    final urlCtrl =
        TextEditingController(text: existing?.courseUrl ?? 'https://www.dicoding.com');

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(
          existing != null ? 'Edit Kursus Pelatihan' : 'Tambah Kursus Pelatihan Baru',
          style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
        ),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: titleCtrl,
                style: const TextStyle(fontSize: 12.5),
                decoration: const InputDecoration(labelText: 'Judul Kursus'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: skillCtrl,
                style: const TextStyle(fontSize: 12.5),
                decoration: const InputDecoration(labelText: 'Target Keahlian (Skill)'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: platformCtrl,
                style: const TextStyle(fontSize: 12.5),
                decoration: const InputDecoration(labelText: 'Platform Penyedia'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: levelCtrl,
                style: const TextStyle(fontSize: 12.5),
                decoration: const InputDecoration(labelText: 'Level (Beginner/Intermediate/Advanced)'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: hoursCtrl,
                keyboardType: TextInputType.number,
                style: const TextStyle(fontSize: 12.5),
                decoration: const InputDecoration(labelText: 'Durasi Belajar (Jam)'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: urlCtrl,
                style: const TextStyle(fontSize: 12.5),
                decoration: const InputDecoration(labelText: 'URL Materi Kursus'),
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Batal'),
          ),
          ElevatedButton(
            onPressed: () async {
              final titleVal = titleCtrl.text.trim();
              final skillVal = skillCtrl.text.trim();
              final platformVal = platformCtrl.text.trim();
              final levelVal = levelCtrl.text.trim();
              final durationVal = int.tryParse(hoursCtrl.text.trim()) ?? 12;
              final urlVal = urlCtrl.text.trim();

              if (titleVal.isEmpty || skillVal.isEmpty) {
                _showSnack('Judul kursus dan target keahlian wajib diisi.', isError: true);
                return;
              }
              Navigator.pop(ctx);
              try {
                if (existing != null) {
                  await ApiService.updateCourse(
                    id: existing.id,
                    title: titleVal,
                    platform: platformVal,
                    targetSkill: skillVal,
                    level: levelVal,
                    durationHours: durationVal,
                    courseUrl: urlVal,
                  );
                  _showSnack('Kursus "$titleVal" berhasil diperbarui.');
                } else {
                  await ApiService.createCourse(
                    title: titleVal,
                    platform: platformVal,
                    targetSkill: skillVal,
                    level: levelVal,
                    durationHours: durationVal,
                    courseUrl: urlVal,
                  );
                  _showSnack('Kursus "$titleVal" berhasil ditambahkan.');
                }
                await _refreshAllData();
              } catch (e) {
                _showSnack(e.toString().replaceAll('Exception: ', ''), isError: true);
              }
            },
            child: const Text('Simpan Kursus'),
          ),
        ],
      ),
    ).then((_) {
      titleCtrl.dispose();
      skillCtrl.dispose();
      platformCtrl.dispose();
      levelCtrl.dispose();
      hoursCtrl.dispose();
      urlCtrl.dispose();
    });
  }

  // ===========================================================================
  // DIALOG FULL CRUD KAMUS SKILL & SINONIM (TAMBAH / EDIT)
  // ===========================================================================
  void _showTaxonomyFormDialog({SkillTaxonomyModel? existing}) {
    final nameCtrl = TextEditingController(text: existing?.canonicalName ?? '');
    final catCtrl = TextEditingController(text: existing?.category ?? 'Mobile & Frontend');
    final aliasCtrl = TextEditingController(
      text: existing != null ? existing.aliases.join(', ') : '',
    );

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(
          existing != null
              ? 'Edit Kamus Skill: ${existing.canonicalName}'
              : 'Tambah Kata Kunci & Sinonim Skill',
          style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
        ),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: nameCtrl,
                style: const TextStyle(fontSize: 12.5),
                decoration: const InputDecoration(
                  labelText: 'Nama Keahlian Utama (Contoh: Flutter)',
                ),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: catCtrl,
                style: const TextStyle(fontSize: 12.5),
                decoration: const InputDecoration(labelText: 'Kategori Keahlian'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: aliasCtrl,
                style: const TextStyle(fontSize: 12.5),
                decoration: const InputDecoration(
                  labelText: 'Variasi Kata / Singkatan di CV (Pisahkan koma)',
                  hintText: 'flutter, flutter sdk, dart flutter',
                ),
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Batal'),
          ),
          ElevatedButton(
            onPressed: () async {
              final nameVal = nameCtrl.text.trim();
              final catVal = catCtrl.text.trim();
              if (nameVal.isEmpty) {
                _showSnack('Nama keahlian utama wajib diisi.', isError: true);
                return;
              }
              final aliases = aliasCtrl.text
                  .split(',')
                  .map((s) => s.trim().toLowerCase())
                  .where((s) => s.isNotEmpty)
                  .toList();
              final finalAliases = aliases.isEmpty
                  ? [nameVal.toLowerCase()]
                  : aliases;

              Navigator.pop(ctx);
              try {
                if (existing != null) {
                  await ApiService.updateTaxonomy(
                    id: existing.id,
                    canonicalName: nameVal,
                    category: catVal,
                    aliases: finalAliases,
                  );
                  _showSnack('Kamus skill "$nameVal" berhasil diperbarui.');
                } else {
                  await ApiService.createTaxonomy(
                    canonicalName: nameVal,
                    category: catVal,
                    aliases: finalAliases,
                  );
                  _showSnack('Kamus skill "$nameVal" berhasil ditambahkan.');
                }
                await _refreshAllData();
              } catch (e) {
                _showSnack(e.toString().replaceAll('Exception: ', ''), isError: true);
              }
            },
            child: const Text('Simpan ke Kamus'),
          ),
        ],
      ),
    ).then((_) {
      nameCtrl.dispose();
      catCtrl.dispose();
      aliasCtrl.dispose();
    });
  }

  @override
  Widget build(BuildContext context) {
    final isAdmin = widget.currentUser.role == 'admin';

    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            const SparkAsteriskWidget(size: 22, color: TalentaTheme.limeAccent),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Panel Manajemen HRD & Admin',
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800),
                  ),
                  Text(
                    '${widget.currentUser.fullName} • ${isAdmin ? "Mode Admin Sistem" : "Mode Manajer HRD"}',
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(fontSize: 11, color: TalentaTheme.limeAccent),
                  ),
                ],
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            onPressed: () => showProfileSettingsSheet(
              context,
              currentUser: widget.currentUser,
              onProfileUpdated: widget.onUserUpdated,
            ),
            tooltip: 'Profil & Ganti Sandi',
            icon: const Icon(Icons.manage_accounts_rounded, size: 22),
          ),
          IconButton(
            onPressed: _refreshAllData,
            tooltip: 'Muat Ulang Data',
            icon: const Icon(Icons.refresh_rounded, size: 20),
          ),
          IconButton(
            onPressed: () async => widget.onLogout(),
            tooltip: 'Keluar / Ganti Akun',
            icon: const Icon(Icons.logout_rounded, color: TalentaTheme.limeAccent),
          ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : IndexedStack(
              index: isAdmin
                  ? (_selectedIndex > 4 ? 0 : _selectedIndex)
                  : (_selectedIndex > 2 ? 0 : _selectedIndex),
              children: [
                _buildHrdAnalyticsTab(),
                _buildManageRolesCrudTab(),
                _buildManageCoursesCrudTab(),
                if (isAdmin) _buildManageTaxonomyCrudTab(),
                if (isAdmin) _buildManageUsersCrudTab(),
              ],
            ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: isAdmin
            ? (_selectedIndex > 4 ? 0 : _selectedIndex)
            : (_selectedIndex > 2 ? 0 : _selectedIndex),
        onDestinationSelected: (idx) => setState(() => _selectedIndex = idx),
        destinations: [
          NavigationDestination(
            icon: const Icon(Icons.bar_chart_outlined),
            selectedIcon: const Icon(Icons.bar_chart_rounded),
            label: isAdmin ? 'Analitik' : 'Analitik HRD',
          ),
          NavigationDestination(
            icon: const Icon(Icons.work_outline_rounded),
            selectedIcon: const Icon(Icons.work_rounded),
            label: 'Jabatan (${_roles.length})',
          ),
          NavigationDestination(
            icon: const Icon(Icons.menu_book_outlined),
            selectedIcon: const Icon(Icons.menu_book_rounded),
            label: 'Kursus (${_courses.length})',
          ),
          if (isAdmin)
            NavigationDestination(
              icon: const Icon(Icons.spellcheck_rounded),
              selectedIcon: const Icon(Icons.spellcheck_rounded),
              label: 'Kamus (${_taxonomies.length})',
            ),
          if (isAdmin)
            NavigationDestination(
              icon: const Icon(Icons.people_outline_rounded),
              selectedIcon: const Icon(Icons.people_rounded),
              label: 'Akun (${_users.length})',
            ),
        ],
      ),
    );
  }

  // ===========================================================================
  // TAB 1: RINGKASAN ANALITIK HRD & KESIAPAN TIM
  // ===========================================================================
  Widget _buildHrdAnalyticsTab() {
    final missingList = _topMissingSkills;
    final rawPriority = _stats['top_priority_skill']?.toString();
    final prioritySkill =
        (rawPriority != null && rawPriority.isNotEmpty && rawPriority != '-')
            ? rawPriority
            : 'Belum ada data';
    final maxMissingCount = missingList.fold<int>(
      1,
      (prev, item) {
        final c = int.tryParse(item['count']?.toString() ?? '0') ?? 0;
        return c > prev ? c : prev;
      },
    );

    return RefreshIndicator(
      onRefresh: _refreshAllData,
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (_loadError != null) ...[
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: TalentaTheme.roseBg,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: TalentaTheme.roseGap.withAlpha(90)),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.error_outline_rounded, color: TalentaTheme.roseGap, size: 18),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        'Gagal memuat analitik dari server: $_loadError',
                        style: const TextStyle(
                          fontSize: 11.5,
                          fontWeight: FontWeight.w700,
                          color: TalentaTheme.roseGap,
                        ),
                      ),
                    ),
                    TextButton(
                      onPressed: _refreshAllData,
                      child: const Text('Coba Lagi', style: TextStyle(fontSize: 11.5)),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 12),
            ],
            TalentaTheme.buildHeroBanner(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: Colors.white.withAlpha(26),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: const Text(
                      'Prioritas Pelatihan Tim • Real-Time',
                      style: TextStyle(
                        color: TalentaTheme.limeAccent,
                        fontSize: 10.5,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  ),
                  const SizedBox(height: 10),
                  Text(
                    'Skill Gap Utama: $prioritySkill',
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 16,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  const SizedBox(height: 4),
                  const Text(
                    'Data tersinkronisasi penuh dengan Web React & Database SQLite.',
                    style: TextStyle(
                      color: TalentaTheme.sidebarMuted,
                      fontSize: 11.5,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 14),
            Row(
              children: [
                Expanded(
                  child: _kpiCard(
                    label: 'Total Kandidat',
                    value: '${_stats["total_evaluations_run"] ?? 0} Orang',
                    sub: 'Sudah dievaluasi',
                    color: TalentaTheme.skyPrimary,
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: _kpiCard(
                    label: 'Siap Promosi',
                    value: '${_stats["qualified_percentage"] ?? 0.0}%',
                    sub: 'Kecocokan ≥ 75%',
                    color: TalentaTheme.emeraldMatch,
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: _kpiCard(
                    label: 'Rata-rata Kurang',
                    value: '${_stats["avg_gap_per_candidate"] ?? 0.0} Skill',
                    sub: 'Per kandidat',
                    color: TalentaTheme.roseGap,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 14),

            TalentaTheme.buildCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Keahlian yang Paling Banyak Belum Dikuasai Tim',
                    style: TextStyle(
                      fontWeight: FontWeight.w800,
                      fontSize: 13.5,
                      color: TalentaTheme.slateNavy,
                    ),
                  ),
                  const SizedBox(height: 4),
                  const Text(
                    'Daftar prioritas kursus pelatihan yang paling dibutuhkan karyawan:',
                    style: TextStyle(fontSize: 11, color: TalentaTheme.slate500),
                  ),
                  const SizedBox(height: 12),
                  if (missingList.isEmpty)
                    const Padding(
                      padding: EdgeInsets.symmetric(vertical: 12),
                      child: Text(
                        'Belum ada data kesenjangan keahlian. Data akan muncul otomatis setelah kandidat menjalankan evaluasi CV.',
                        style: TextStyle(fontSize: 11.5, color: TalentaTheme.slate500),
                      ),
                    )
                  else
                    ...missingList.map((item) {
                      final skillName = item['skill']?.toString() ?? '-';
                      final count = int.tryParse(item['count']?.toString() ?? '0') ?? 0;
                      final ratio = (count / maxMissingCount).clamp(0.15, 1.0);
                      return Padding(
                        padding: const EdgeInsets.only(bottom: 10),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(
                                  skillName,
                                  style: const TextStyle(
                                    fontWeight: FontWeight.w700,
                                    fontSize: 12,
                                    color: TalentaTheme.slateNavy,
                                  ),
                                ),
                                Text(
                                  '$count orang butuh kursus',
                                  style: const TextStyle(
                                    fontSize: 11,
                                    fontWeight: FontWeight.w700,
                                    color: TalentaTheme.roseGap,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 4),
                            ClipRRect(
                              borderRadius: BorderRadius.circular(6),
                              child: LinearProgressIndicator(
                                value: ratio,
                                minHeight: 7,
                                backgroundColor: TalentaTheme.slate100,
                                valueColor: const AlwaysStoppedAnimation<Color>(
                                  TalentaTheme.roseGap,
                                ),
                              ),
                            ),
                          ],
                        ),
                      );
                    }),
                ],
              ),
            ),
            const SizedBox(height: 12),

            TalentaTheme.buildCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Riwayat Evaluasi Kandidat & Karyawan Terkini',
                    style: TextStyle(
                      fontWeight: FontWeight.w800,
                      fontSize: 13.5,
                      color: TalentaTheme.slateNavy,
                    ),
                  ),
                  const SizedBox(height: 10),
                  if (_recentEvaluations.isEmpty)
                    const Padding(
                      padding: EdgeInsets.symmetric(vertical: 10),
                      child: Text(
                        'Belum ada riwayat evaluasi kandidat yang tercatat di database.',
                        style: TextStyle(fontSize: 11.5, color: TalentaTheme.slate500),
                      ),
                    )
                  else
                    ..._recentEvaluations.map((ev) {
                    final name = ev['candidate_name']?.toString() ?? 'Kandidat';
                    final role = ev['top_role']?.toString() ?? '-';
                    final score = ev['match_score']?.toString() ?? '0';
                    final missing = (ev['missing_skills'] as List<dynamic>? ?? [])
                        .map((e) => e.toString())
                        .join(', ');
                    return Container(
                      margin: const EdgeInsets.only(bottom: 8),
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: TalentaTheme.alabasterBg,
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(color: TalentaTheme.slate200),
                      ),
                      child: Row(
                        children: [
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  '$name → $role',
                                  style: const TextStyle(
                                    fontWeight: FontWeight.w700,
                                    fontSize: 12.5,
                                    color: TalentaTheme.slateNavy,
                                  ),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  missing.isEmpty
                                      ? 'Semua skill terpenuhi'
                                      : 'Perlu dipelajari: $missing',
                                  style: const TextStyle(
                                    fontSize: 11,
                                    color: TalentaTheme.roseGap,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                            decoration: BoxDecoration(
                              color: TalentaTheme.emeraldBg,
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Text(
                              '$score%',
                              style: const TextStyle(
                                fontWeight: FontWeight.w800,
                                fontSize: 12,
                                color: TalentaTheme.emeraldMatch,
                              ),
                            ),
                          ),
                        ],
                      ),
                    );
                  }),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _kpiCard({
    required String label,
    required String value,
    required String sub,
    required Color color,
  }) {
    return TalentaTheme.buildCard(
      padding: const EdgeInsets.all(11),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: const TextStyle(
              fontSize: 10,
              fontWeight: FontWeight.w700,
              color: TalentaTheme.slate500,
            ),
          ),
          const SizedBox(height: 5),
          Text(
            value,
            style: TextStyle(
              fontSize: 15,
              fontWeight: FontWeight.w800,
              color: color,
            ),
          ),
          const SizedBox(height: 2),
          Text(sub, style: const TextStyle(fontSize: 9.5, color: TalentaTheme.slate400)),
        ],
      ),
    );
  }

  // ===========================================================================
  // TAB 2: KELOLA STANDAR POSISI JABATAN (FULL CRUD)
  // ===========================================================================
  Widget _buildManageRolesCrudTab() {
    final q = _roleSearchCtrl.text.trim().toLowerCase();
    final filtered = _roles.where((r) {
      if (q.isEmpty) return true;
      return r.title.toLowerCase().contains(q) || r.division.toLowerCase().contains(q);
    }).toList();

    return RefreshIndicator(
      onRefresh: _refreshAllData,
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Daftar Standar Posisi Jabatan (${_roles.length})',
                        style: const TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w800,
                          color: TalentaTheme.slateNavy,
                        ),
                      ),
                      const Text(
                        'Tambah, ubah, atau hapus jabatan beserta syarat keahliannya',
                        style: TextStyle(fontSize: 11, color: TalentaTheme.slate500),
                      ),
                    ],
                  ),
                ),
                ElevatedButton.icon(
                  onPressed: () => _showRoleFormDialog(),
                  icon: const Icon(Icons.add, size: 16),
                  label: const Text('Tambah'),
                ),
              ],
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _roleSearchCtrl,
              onChanged: (_) => setState(() {}),
              style: const TextStyle(fontSize: 12.5),
              decoration: const InputDecoration(
                hintText: 'Cari nama jabatan atau divisi...',
                prefixIcon: Icon(Icons.search, size: 18),
              ),
            ),
            const SizedBox(height: 12),
            ...filtered.map(
              (role) => Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: TalentaTheme.buildCard(
                  padding: const EdgeInsets.all(14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                            decoration: BoxDecoration(
                              color: TalentaTheme.skyLight,
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              '${role.careerLevel} • ${role.division}',
                              style: const TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.w700,
                                color: TalentaTheme.skyPrimary,
                              ),
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                            decoration: BoxDecoration(
                              color: TalentaTheme.emeraldBg,
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: const Text(
                              'Aktif',
                              style: TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.w700,
                                color: TalentaTheme.emeraldMatch,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),
                      Text(
                        role.title,
                        style: const TextStyle(
                          fontSize: 14.5,
                          fontWeight: FontWeight.w800,
                          color: TalentaTheme.slateNavy,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        role.description,
                        style: const TextStyle(fontSize: 11.5, color: TalentaTheme.slate600),
                      ),
                      const SizedBox(height: 10),
                      Wrap(
                        spacing: 6,
                        runSpacing: 6,
                        children: role.requiredSkills
                            .map(
                              (s) => Container(
                                padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                                decoration: BoxDecoration(
                                  color: TalentaTheme.slate100,
                                  borderRadius: BorderRadius.circular(6),
                                  border: Border.all(color: TalentaTheme.slate200),
                                ),
                                child: Text(
                                  s,
                                  style: const TextStyle(
                                    fontSize: 10.5,
                                    fontWeight: FontWeight.w600,
                                    color: TalentaTheme.slate700,
                                  ),
                                ),
                              ),
                            )
                            .toList(),
                      ),
                      const Divider(height: 20),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.end,
                        children: [
                          TextButton.icon(
                            onPressed: () => _showRoleFormDialog(existing: role),
                            icon: const Icon(Icons.edit_outlined, size: 15),
                            label: const Text('Edit Jabatan', style: TextStyle(fontSize: 11.5)),
                          ),
                          const SizedBox(width: 6),
                          TextButton.icon(
                            onPressed: () async {
                              if (await _confirmDelete('Jabatan', role.title)) {
                                try {
                                  final msg = await ApiService.deleteRole(role.id);
                                  _showSnack(msg);
                                  await _refreshAllData();
                                } catch (e) {
                                  _showSnack(
                                    e.toString().replaceAll('Exception: ', ''),
                                    isError: true,
                                  );
                                }
                              }
                            },
                            icon: const Icon(
                              Icons.delete_outline,
                              size: 15,
                              color: TalentaTheme.roseGap,
                            ),
                            label: const Text(
                              'Hapus',
                              style: TextStyle(fontSize: 11.5, color: TalentaTheme.roseGap),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ===========================================================================
  // TAB 3: KELOLA KATALOG KURSUS (FULL CRUD + SEARCH + EDIT + KONFIRMASI HAPUS)
  // ===========================================================================
  Widget _buildManageCoursesCrudTab() {
    final q = _courseSearchCtrl.text.trim().toLowerCase();
    final filtered = _courses.where((c) {
      if (q.isEmpty) return true;
      return c.title.toLowerCase().contains(q) ||
          c.targetSkill.toLowerCase().contains(q) ||
          c.platform.toLowerCase().contains(q);
    }).toList();

    return RefreshIndicator(
      onRefresh: _refreshAllData,
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Kelola Katalog Kursus (${_courses.length})',
                        style: const TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w800,
                          color: TalentaTheme.slateNavy,
                        ),
                      ),
                      const Text(
                        'Tambah, edit, atau hapus modul pelatihan gratis penutup gap',
                        style: TextStyle(fontSize: 11, color: TalentaTheme.slate500),
                      ),
                    ],
                  ),
                ),
                ElevatedButton.icon(
                  onPressed: () => _showCourseFormDialog(),
                  icon: const Icon(Icons.add, size: 16),
                  label: const Text('Tambah'),
                ),
              ],
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _courseSearchCtrl,
              onChanged: (_) => setState(() {}),
              style: const TextStyle(fontSize: 12.5),
              decoration: const InputDecoration(
                hintText: 'Cari judul kursus, target skill, atau platform...',
                prefixIcon: Icon(Icons.search, size: 18),
              ),
            ),
            const SizedBox(height: 12),
            ...filtered.map(
              (crs) => Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: TalentaTheme.buildCard(
                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 4),
                  child: ListTile(
                    title: Text(
                      crs.title,
                      style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12.5),
                    ),
                    subtitle: Text(
                      'Skill: ${crs.targetSkill} • ${crs.platform} • ${crs.level} (${crs.durationHours} Jam)',
                      style: const TextStyle(fontSize: 11, color: TalentaTheme.slate500),
                    ),
                    trailing: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        IconButton(
                          tooltip: 'Edit Kursus',
                          icon: const Icon(
                            Icons.edit_outlined,
                            color: TalentaTheme.skyPrimary,
                            size: 18,
                          ),
                          onPressed: () => _showCourseFormDialog(existing: crs),
                        ),
                        IconButton(
                          tooltip: 'Hapus Kursus',
                          icon: const Icon(
                            Icons.delete_outline,
                            color: TalentaTheme.roseGap,
                            size: 18,
                          ),
                          onPressed: () async {
                            if (await _confirmDelete('Kursus', crs.title)) {
                              try {
                                await ApiService.deleteCourse(crs.id);
                                _showSnack('Kursus "${crs.title}" telah dihapus.');
                                await _refreshAllData();
                              } catch (e) {
                                _showSnack(
                                  e.toString().replaceAll('Exception: ', ''),
                                  isError: true,
                                );
                              }
                            }
                          },
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ===========================================================================
  // TAB 4: KELOLA KAMUS KATA KUNCI & SINONIM SKILL (FULL CRUD + EDIT + KONFIRMASI)
  // ===========================================================================
  Widget _buildManageTaxonomyCrudTab() {
    final q = _taxSearchCtrl.text.trim().toLowerCase();
    final filtered = _taxonomies.where((t) {
      if (q.isEmpty) return true;
      return t.canonicalName.toLowerCase().contains(q) ||
          t.category.toLowerCase().contains(q) ||
          t.aliases.any((a) => a.toLowerCase().contains(q));
    }).toList();

    return RefreshIndicator(
      onRefresh: _refreshAllData,
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Kamus Kata Kunci & Sinonim (${_taxonomies.length})',
                        style: const TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w800,
                          color: TalentaTheme.slateNavy,
                        ),
                      ),
                      const Text(
                        'AI mengenali variasi singkatan skill di CV tanpa rumus rumit',
                        style: TextStyle(fontSize: 11, color: TalentaTheme.slate500),
                      ),
                    ],
                  ),
                ),
                ElevatedButton.icon(
                  onPressed: () => _showTaxonomyFormDialog(),
                  icon: const Icon(Icons.add, size: 16),
                  label: const Text('Tambah'),
                ),
              ],
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _taxSearchCtrl,
              onChanged: (_) => setState(() {}),
              style: const TextStyle(fontSize: 12.5),
              decoration: const InputDecoration(
                hintText: 'Cari keahlian atau singkatan (misal: k8s, python, react)...',
                prefixIcon: Icon(Icons.search, size: 18),
              ),
            ),
            const SizedBox(height: 12),
            ...filtered.map(
              (tax) => Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: TalentaTheme.buildCard(
                  padding: const EdgeInsets.all(13),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Expanded(
                            child: Text(
                              tax.canonicalName,
                              style: const TextStyle(
                                fontWeight: FontWeight.w800,
                                fontSize: 13.5,
                                color: TalentaTheme.slateNavy,
                              ),
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                            decoration: BoxDecoration(
                              color: TalentaTheme.purpleBg,
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              tax.category,
                              style: const TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.w700,
                                color: TalentaTheme.purpleAdmin,
                              ),
                            ),
                          ),
                          IconButton(
                            tooltip: 'Edit Kamus Skill',
                            onPressed: () => _showTaxonomyFormDialog(existing: tax),
                            icon: const Icon(
                              Icons.edit_outlined,
                              size: 17,
                              color: TalentaTheme.skyPrimary,
                            ),
                          ),
                          IconButton(
                            tooltip: 'Hapus Kamus Skill',
                            onPressed: () async {
                              if (await _confirmDelete('Kamus Skill', tax.canonicalName)) {
                                try {
                                  await ApiService.deleteTaxonomy(tax.id);
                                  _showSnack('Kamus skill "${tax.canonicalName}" telah dihapus.');
                                  await _refreshAllData();
                                } catch (e) {
                                  _showSnack(
                                    e.toString().replaceAll('Exception: ', ''),
                                    isError: true,
                                  );
                                }
                              }
                            },
                            icon: const Icon(
                              Icons.delete_outline,
                              size: 17,
                              color: TalentaTheme.roseGap,
                            ),
                          ),
                        ],
                      ),
                      const Text(
                        'Variasi Kata di CV yang Dikenali Otomatis:',
                        style: TextStyle(fontSize: 10.5, color: TalentaTheme.slate500),
                      ),
                      const SizedBox(height: 6),
                      Wrap(
                        spacing: 6,
                        runSpacing: 6,
                        children: tax.aliases
                            .map(
                              (a) => Container(
                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                                decoration: BoxDecoration(
                                  color: TalentaTheme.skyLight,
                                  borderRadius: BorderRadius.circular(6),
                                ),
                                child: Text(
                                  a,
                                  style: const TextStyle(
                                    fontSize: 10.5,
                                    fontFamily: 'monospace',
                                    fontWeight: FontWeight.w600,
                                    color: TalentaTheme.skyPrimary,
                                  ),
                                ),
                              ),
                            )
                            .toList(),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ===========================================================================
  // DIALOG & TAB 5: MANAJEMEN PENGGUNA (KHUSUS ADMIN)
  // ===========================================================================
  void _showCreateUserDialog() {
    final nameCtrl = TextEditingController();
    final emailCtrl = TextEditingController();
    final titleCtrl = TextEditingController();
    final passwordCtrl = TextEditingController();
    String selectedRole = 'hrd';
    bool isSubmitting = false;
    String? dialogError;

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
          title: const Text(
            'Buat Akun Pengguna Baru',
            style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800),
          ),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                if (dialogError != null) ...[
                  Container(
                    padding: const EdgeInsets.all(10),
                    decoration: BoxDecoration(
                      color: TalentaTheme.roseBg,
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Text(
                      dialogError!,
                      style: const TextStyle(
                        fontSize: 11.5,
                        fontWeight: FontWeight.w700,
                        color: TalentaTheme.roseGap,
                      ),
                    ),
                  ),
                  const SizedBox(height: 10),
                ],
                TextField(
                  controller: nameCtrl,
                  style: const TextStyle(fontSize: 12.5),
                  decoration: const InputDecoration(labelText: 'Nama Lengkap'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: emailCtrl,
                  keyboardType: TextInputType.emailAddress,
                  style: const TextStyle(fontSize: 12.5),
                  decoration: const InputDecoration(labelText: 'Alamat Email'),
                ),
                const SizedBox(height: 10),
                DropdownButtonFormField<String>(
                  initialValue: selectedRole,
                  decoration: const InputDecoration(labelText: 'Peran Akun (Role)'),
                  items: const [
                    DropdownMenuItem(value: 'hrd', child: Text('Manajer HRD')),
                    DropdownMenuItem(value: 'admin', child: Text('Admin Sistem')),
                    DropdownMenuItem(value: 'employee', child: Text('Karyawan / Kandidat')),
                  ],
                  onChanged: isSubmitting
                      ? null
                      : (val) {
                          if (val != null) setDialogState(() => selectedRole = val);
                        },
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: titleCtrl,
                  style: const TextStyle(fontSize: 12.5),
                  decoration: const InputDecoration(labelText: 'Jabatan (Opsional)'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: passwordCtrl,
                  obscureText: true,
                  style: const TextStyle(fontSize: 12.5),
                  decoration: const InputDecoration(
                    labelText: 'Kata Sandi Awal (min. 8 huruf & angka)',
                  ),
                ),
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: isSubmitting ? null : () => Navigator.pop(ctx),
              child: const Text('Batal'),
            ),
            ElevatedButton(
              onPressed: isSubmitting
                  ? null
                  : () async {
                      final name = nameCtrl.text.trim();
                      final email = emailCtrl.text.trim();
                      final password = passwordCtrl.text;
                      if (name.length < 2 || email.isEmpty || password.length < 8) {
                        setDialogState(() {
                          dialogError =
                              'Lengkapi nama (min. 2 huruf), email valid, dan sandi minimal 8 karakter.';
                        });
                        return;
                      }
                      setDialogState(() {
                        isSubmitting = true;
                        dialogError = null;
                      });
                      try {
                        final created = await ApiService.adminCreateUser(
                          fullName: name,
                          email: email,
                          password: password,
                          role: selectedRole,
                          currentTitle: titleCtrl.text.trim(),
                        );
                        if (ctx.mounted) Navigator.pop(ctx);
                        _showSnack('Akun "${created.fullName}" berhasil dibuat.');
                        await _refreshAllData();
                      } catch (e) {
                        setDialogState(() {
                          isSubmitting = false;
                          dialogError = e.toString().replaceAll('Exception: ', '');
                        });
                      }
                    },
              child: Text(isSubmitting ? 'Menyimpan...' : 'Buat Akun'),
            ),
          ],
        ),
      ),
    ).then((_) {
      nameCtrl.dispose();
      emailCtrl.dispose();
      titleCtrl.dispose();
      passwordCtrl.dispose();
    });
  }

  Widget _buildManageUsersCrudTab() {
    final q = _userSearchCtrl.text.trim().toLowerCase();
    final filtered = _users.where((u) {
      if (q.isEmpty) return true;
      return u.fullName.toLowerCase().contains(q) ||
          u.email.toLowerCase().contains(q) ||
          u.role.toLowerCase().contains(q);
    }).toList();

    return RefreshIndicator(
      onRefresh: _refreshAllData,
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Manajemen Pengguna (${_users.length})',
                        style: const TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w800,
                          color: TalentaTheme.slateNavy,
                        ),
                      ),
                      const Text(
                        'Buat akun HRD/Admin resmi & atur peran RBAC',
                        style: TextStyle(fontSize: 11, color: TalentaTheme.slate500),
                      ),
                    ],
                  ),
                ),
                ElevatedButton.icon(
                  onPressed: _showCreateUserDialog,
                  icon: const Icon(Icons.person_add_alt_1_rounded, size: 16),
                  label: const Text('Tambah'),
                ),
              ],
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _userSearchCtrl,
              onChanged: (_) => setState(() {}),
              style: const TextStyle(fontSize: 12.5),
              decoration: const InputDecoration(
                hintText: 'Cari nama, email, atau peran...',
                prefixIcon: Icon(Icons.search, size: 18),
              ),
            ),
            const SizedBox(height: 12),
            if (_loadError != null && _users.isEmpty) ...[
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: TalentaTheme.roseBg,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: TalentaTheme.roseGap.withAlpha(90)),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.error_outline_rounded, color: TalentaTheme.roseGap, size: 18),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        'Gagal memuat akun: $_loadError',
                        style: const TextStyle(
                          fontSize: 11.5,
                          fontWeight: FontWeight.w700,
                          color: TalentaTheme.roseGap,
                        ),
                      ),
                    ),
                    TextButton(
                      onPressed: _refreshAllData,
                      child: const Text('Coba Lagi', style: TextStyle(fontSize: 11.5)),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 12),
            ],
            if (filtered.isEmpty)
              TalentaTheme.buildCard(
                padding: const EdgeInsets.all(20),
                child: Text(
                  _users.isEmpty
                      ? 'Belum ada akun pengguna yang tercatat.'
                      : 'Tidak ada akun pengguna yang cocok dengan pencarian.',
                  textAlign: TextAlign.center,
                  style: const TextStyle(fontSize: 12, color: TalentaTheme.slate500),
                ),
              ),
            ...filtered.map((user) {
              final isSelf = user.id == widget.currentUser.id;
              return Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: TalentaTheme.buildCard(
                  padding: const EdgeInsets.all(14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          CircleAvatar(
                            radius: 17,
                            backgroundColor: TalentaTheme.slateNavy,
                            child: Text(
                              user.fullName.isNotEmpty
                                  ? user.fullName[0].toUpperCase()
                                  : 'U',
                              style: const TextStyle(
                                color: TalentaTheme.limeAccent,
                                fontWeight: FontWeight.w800,
                                fontSize: 13,
                              ),
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Flexible(
                                      child: Text(
                                        user.fullName,
                                        overflow: TextOverflow.ellipsis,
                                        style: const TextStyle(
                                          fontWeight: FontWeight.w800,
                                          fontSize: 13.5,
                                          color: TalentaTheme.slateNavy,
                                        ),
                                      ),
                                    ),
                                    if (isSelf) ...[
                                      const SizedBox(width: 6),
                                      Container(
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 6,
                                          vertical: 2,
                                        ),
                                        decoration: BoxDecoration(
                                          color: TalentaTheme.emeraldBg,
                                          borderRadius: BorderRadius.circular(6),
                                        ),
                                        child: const Text(
                                          'Anda',
                                          style: TextStyle(
                                            fontSize: 9.5,
                                            fontWeight: FontWeight.w800,
                                            color: TalentaTheme.emeraldMatch,
                                          ),
                                        ),
                                      ),
                                    ],
                                  ],
                                ),
                                Text(
                                  '${user.email} • ${user.currentTitle}',
                                  overflow: TextOverflow.ellipsis,
                                  style: const TextStyle(
                                    fontSize: 11,
                                    color: TalentaTheme.slate500,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                      const Divider(height: 18),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          DropdownButton<String>(
                            value: user.role,
                            underline: const SizedBox.shrink(),
                            style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w700,
                              color: TalentaTheme.slateNavy,
                            ),
                            items: const [
                              DropdownMenuItem(value: 'employee', child: Text('Karyawan')),
                              DropdownMenuItem(value: 'hrd', child: Text('Manajer HRD')),
                              DropdownMenuItem(value: 'admin', child: Text('Admin Sistem')),
                            ],
                            onChanged: isSelf
                                ? null
                                : (nextRole) async {
                                    if (nextRole == null || nextRole == user.role) return;
                                    try {
                                      await ApiService.adminUpdateUserRole(
                                        userId: user.id,
                                        role: nextRole,
                                      );
                                      _showSnack('Peran "${user.fullName}" diubah ke $nextRole.');
                                      await _refreshAllData();
                                    } catch (e) {
                                      _showSnack(
                                        e.toString().replaceAll('Exception: ', ''),
                                        isError: true,
                                      );
                                    }
                                  },
                          ),
                          TextButton.icon(
                            onPressed: isSelf
                                ? null
                                : () async {
                                    if (await _confirmDelete('Akun', user.email)) {
                                      try {
                                        final msg = await ApiService.adminDeleteUser(user.id);
                                        _showSnack(msg);
                                        await _refreshAllData();
                                      } catch (e) {
                                        _showSnack(
                                          e.toString().replaceAll('Exception: ', ''),
                                          isError: true,
                                        );
                                      }
                                    }
                                  },
                            icon: Icon(
                              Icons.delete_outline,
                              size: 16,
                              color: isSelf ? TalentaTheme.slate400 : TalentaTheme.roseGap,
                            ),
                            label: Text(
                              'Hapus',
                              style: TextStyle(
                                fontSize: 11.5,
                                color: isSelf ? TalentaTheme.slate400 : TalentaTheme.roseGap,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              );
            }),
          ],
        ),
      ),
    );
  }
}
