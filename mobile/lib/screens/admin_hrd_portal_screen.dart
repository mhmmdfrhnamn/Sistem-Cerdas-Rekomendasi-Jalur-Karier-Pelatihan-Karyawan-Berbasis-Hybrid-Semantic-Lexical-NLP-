import 'package:flutter/material.dart';
import '../core/theme.dart';
import '../models/talenta_models.dart';
import '../services/api_service.dart';

class AdminHrdPortalScreen extends StatefulWidget {
  final UserProfile currentUser;
  final VoidCallback onLogout;
  final void Function(String role) onSwitchRole;

  const AdminHrdPortalScreen({
    super.key,
    required this.currentUser,
    required this.onLogout,
    required this.onSwitchRole,
  });

  @override
  State<AdminHrdPortalScreen> createState() => _AdminHrdPortalScreenState();
}

class _AdminHrdPortalScreenState extends State<AdminHrdPortalScreen> {
  int _selectedIndex = 0;
  bool _isLoading = false;

  Map<String, dynamic> _stats = {
    'total_job_roles': 16,
    'total_courses': 36,
    'total_taxonomy_terms': 51,
    'total_evaluations_run': 4,
    'avg_gap_per_candidate': 1.8,
    'qualified_percentage': 75.0,
    'top_priority_skill': 'Docker & Kubernetes',
  };
  List<dynamic> _topMissingSkills = [];
  List<dynamic> _recentEvaluations = [];

  List<JobRoleModel> _roles = [];
  List<CourseModel> _courses = [];
  List<SkillTaxonomyModel> _taxonomies = [];

  final _roleSearchCtrl = TextEditingController();
  final _taxSearchCtrl = TextEditingController();

  @override
  void initState() {
    super.initState();
    _selectedIndex = widget.currentUser.role == 'admin' ? 1 : 0;
    _refreshAllData();
  }

  Future<void> _refreshAllData() async {
    setState(() => _isLoading = true);
    try {
      final results = await Future.wait([
        ApiService.getAnalyticsSummary().catchError((_) => <String, dynamic>{}),
        ApiService.getRoles().catchError((_) => <JobRoleModel>[]),
        ApiService.getCourses().catchError((_) => <CourseModel>[]),
        ApiService.getTaxonomies().catchError((_) => <SkillTaxonomyModel>[]),
      ]);

      if (!mounted) return;
      final summary = results[0] as Map<String, dynamic>;
      setState(() {
        if (summary['stats'] != null) {
          _stats = Map<String, dynamic>.from(summary['stats']);
        }
        if (summary['top_missing_skills'] != null) {
          _topMissingSkills = List<dynamic>.from(summary['top_missing_skills']);
        }
        if (summary['recent_evaluations'] != null) {
          _recentEvaluations = List<dynamic>.from(summary['recent_evaluations']);
        }
        _roles = results[1] as List<JobRoleModel>;
        _courses = results[2] as List<CourseModel>;
        _taxonomies = results[3] as List<SkillTaxonomyModel>;
      });
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  // ===========================================================================
  // DIALOG CRUD POSISI JABATAN (TAMBAH / EDIT)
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
              final skills = skillsCtrl.text
                  .split(',')
                  .map((s) => s.trim())
                  .where((s) => s.isNotEmpty)
                  .toList();
              if (titleCtrl.text.trim().isEmpty || skills.isEmpty) return;

              Navigator.pop(ctx);
              try {
                if (existing != null) {
                  await ApiService.updateRole(
                    id: existing.id,
                    title: titleCtrl.text.trim(),
                    division: divCtrl.text.trim(),
                    careerLevel: levelCtrl.text.trim(),
                    description: descCtrl.text.trim(),
                    requiredSkills: skills,
                  );
                } else {
                  await ApiService.createRole(
                    title: titleCtrl.text.trim(),
                    division: divCtrl.text.trim(),
                    careerLevel: levelCtrl.text.trim(),
                    description: descCtrl.text.trim().isEmpty
                        ? 'Standar posisi ${titleCtrl.text.trim()}'
                        : descCtrl.text.trim(),
                    requiredSkills: skills,
                  );
                }
                _refreshAllData();
              } catch (_) {}
            },
            child: const Text('Simpan Jabatan'),
          ),
        ],
      ),
    );
  }

  // ===========================================================================
  // DIALOG CRUD KURSUS PELATIHAN (TAMBAH)
  // ===========================================================================
  void _showCourseFormDialog() {
    final titleCtrl = TextEditingController();
    final skillCtrl = TextEditingController();
    final platformCtrl = TextEditingController(text: 'Dicoding');
    final hoursCtrl = TextEditingController(text: '12');
    final urlCtrl = TextEditingController(text: 'https://www.dicoding.com');

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text(
          'Tambah Kursus Pelatihan Baru',
          style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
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
              if (titleCtrl.text.trim().isEmpty || skillCtrl.text.trim().isEmpty) return;
              Navigator.pop(ctx);
              try {
                await ApiService.createCourse(
                  title: titleCtrl.text.trim(),
                  platform: platformCtrl.text.trim(),
                  targetSkill: skillCtrl.text.trim(),
                  durationHours: int.tryParse(hoursCtrl.text.trim()) ?? 12,
                  courseUrl: urlCtrl.text.trim(),
                );
                _refreshAllData();
              } catch (_) {}
            },
            child: const Text('Simpan Kursus'),
          ),
        ],
      ),
    );
  }

  // ===========================================================================
  // DIALOG CRUD KAMUS SKILL & SINONIM (TAMBAH)
  // ===========================================================================
  void _showTaxonomyFormDialog() {
    final nameCtrl = TextEditingController();
    final catCtrl = TextEditingController(text: 'Mobile & Frontend');
    final aliasCtrl = TextEditingController();

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text(
          'Tambah Kata Kunci & Sinonim Skill',
          style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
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
              if (nameCtrl.text.trim().isEmpty) return;
              final aliases = aliasCtrl.text
                  .split(',')
                  .map((s) => s.trim().toLowerCase())
                  .where((s) => s.isNotEmpty)
                  .toList();
              Navigator.pop(ctx);
              try {
                await ApiService.createTaxonomy(
                  canonicalName: nameCtrl.text.trim(),
                  category: catCtrl.text.trim(),
                  aliases: aliases.isEmpty
                      ? [nameCtrl.text.trim().toLowerCase()]
                      : aliases,
                );
                _refreshAllData();
              } catch (_) {}
            },
            child: const Text('Simpan ke Kamus'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isAdmin = widget.currentUser.role == 'admin';

    return Scaffold(
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Panel Manajemen HRD & Admin',
              style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800),
            ),
            Text(
              '${widget.currentUser.fullName} • ${isAdmin ? "Mode Admin Sistem" : "Mode Manajer HRD"}',
              style: const TextStyle(fontSize: 11, color: TalentaTheme.skyAccent),
            ),
          ],
        ),
        actions: [
          IconButton(
            onPressed: _refreshAllData,
            icon: const Icon(Icons.refresh_rounded, size: 20),
          ),
          PopupMenuButton<String>(
            icon: const Icon(Icons.switch_account_rounded),
            onSelected: (value) {
              if (value == 'logout') {
                widget.onLogout();
              } else {
                widget.onSwitchRole(value);
              }
            },
            itemBuilder: (ctx) => [
              const PopupMenuItem(
                value: 'employee',
                child: Text('Beralih ke Mode Kandidat / User', style: TextStyle(fontSize: 12.5)),
              ),
              const PopupMenuItem(
                value: 'hrd',
                child: Text('Beralih ke Mode Manajer HRD', style: TextStyle(fontSize: 12.5)),
              ),
              const PopupMenuItem(
                value: 'admin',
                child: Text('Beralih ke Mode Admin Sistem', style: TextStyle(fontSize: 12.5)),
              ),
              const PopupMenuDivider(),
              const PopupMenuItem(
                value: 'logout',
                child: Text(
                  'Keluar / Ganti Akun',
                  style: TextStyle(fontSize: 12.5, color: TalentaTheme.roseGap),
                ),
              ),
            ],
          ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : IndexedStack(
              index: _selectedIndex,
              children: [
                _buildHrdAnalyticsTab(),
                _buildManageRolesCrudTab(),
                _buildManageCoursesCrudTab(),
                _buildManageTaxonomyCrudTab(),
              ],
            ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _selectedIndex,
        onDestinationSelected: (idx) => setState(() => _selectedIndex = idx),
        backgroundColor: Colors.white,
        indicatorColor: TalentaTheme.skyLight,
        destinations: [
          const NavigationDestination(
            icon: Icon(Icons.bar_chart_outlined),
            selectedIcon: Icon(Icons.bar_chart_rounded, color: TalentaTheme.skyPrimary),
            label: 'Analitik HRD',
          ),
          NavigationDestination(
            icon: const Icon(Icons.work_outline_rounded),
            selectedIcon: const Icon(Icons.work_rounded, color: TalentaTheme.skyPrimary),
            label: 'Jabatan (${_roles.length})',
          ),
          NavigationDestination(
            icon: const Icon(Icons.menu_book_outlined),
            selectedIcon: const Icon(Icons.menu_book_rounded, color: TalentaTheme.skyPrimary),
            label: 'Kursus (${_courses.length})',
          ),
          NavigationDestination(
            icon: const Icon(Icons.spellcheck_rounded),
            selectedIcon: const Icon(Icons.spellcheck_rounded, color: TalentaTheme.skyPrimary),
            label: 'Kamus (${_taxonomies.length})',
          ),
        ],
      ),
    );
  }

  // ===========================================================================
  // TAB 1: RINGKASAN ANALITIK HRD & KESIAPAN TIM (STITCH SCREEN 4)
  // ===========================================================================
  Widget _buildHrdAnalyticsTab() {
    final missingList = _topMissingSkills.isNotEmpty
        ? _topMissingSkills
        : [
            {'skill': 'Docker & Kubernetes', 'count': 14},
            {'skill': 'Tableau / Power BI', 'count': 11},
            {'skill': 'Redis Caching', 'count': 9},
            {'skill': 'Machine Learning', 'count': 7},
          ];

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // 3 Compact KPI Metric Cards
          Row(
            children: [
              Expanded(
                child: _kpiCard(
                  label: 'Total Kandidat',
                  value: '${_stats["total_evaluations_run"] ?? 4} Orang',
                  sub: 'Sudah dievaluasi',
                  color: TalentaTheme.skyPrimary,
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: _kpiCard(
                  label: 'Siap Promosi',
                  value: '${_stats["qualified_percentage"] ?? 75.0}%',
                  sub: 'Kecocokan ≥ 75%',
                  color: TalentaTheme.emeraldMatch,
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: _kpiCard(
                  label: 'Rata-rata Kurang',
                  value: '${_stats["avg_gap_per_candidate"] ?? 1.8} Skill',
                  sub: 'Per kandidat',
                  color: TalentaTheme.roseGap,
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),

          // Skill Gap Frequency Card
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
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
                  ...missingList.map((item) {
                    final skillName = item['skill']?.toString() ?? '-';
                    final count = int.tryParse(item['count']?.toString() ?? '1') ?? 1;
                    final ratio = (count / 15).clamp(0.15, 1.0);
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
          ),
          const SizedBox(height: 12),

          // Recent Candidate Evaluations List
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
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
          ),
        ],
      ),
    );
  }

  Widget _kpiCard({
    required String label,
    required String value,
    required String sub,
    required Color color,
  }) {
    return Card(
      child: Padding(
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

    return SingleChildScrollView(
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
            (role) => Card(
              margin: const EdgeInsets.only(bottom: 10),
              child: Padding(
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
                            await ApiService.deleteRole(role.id);
                            _refreshAllData();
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
    );
  }

  // ===========================================================================
  // TAB 3: KELOLA KATALOG KURSUS (FULL CRUD)
  // ===========================================================================
  Widget _buildManageCoursesCrudTab() {
    return SingleChildScrollView(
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
                      'Modul pelatihan gratis penutup kekurangan skill kandidat',
                      style: TextStyle(fontSize: 11, color: TalentaTheme.slate500),
                    ),
                  ],
                ),
              ),
              ElevatedButton.icon(
                onPressed: _showCourseFormDialog,
                icon: const Icon(Icons.add, size: 16),
                label: const Text('Tambah'),
              ),
            ],
          ),
          const SizedBox(height: 12),
          ..._courses.map(
            (crs) => Card(
              margin: const EdgeInsets.only(bottom: 10),
              child: ListTile(
                title: Text(
                  crs.title,
                  style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12.5),
                ),
                subtitle: Text(
                  'Target Skill: ${crs.targetSkill} • ${crs.platform} (${crs.durationHours} Jam)',
                  style: const TextStyle(fontSize: 11, color: TalentaTheme.slate500),
                ),
                trailing: IconButton(
                  icon: const Icon(Icons.delete_outline, color: TalentaTheme.roseGap, size: 18),
                  onPressed: () async {
                    await ApiService.deleteCourse(crs.id);
                    _refreshAllData();
                  },
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  // ===========================================================================
  // TAB 4: KELOLA KAMUS KATA KUNCI & SINONIM SKILL (FULL CRUD)
  // ===========================================================================
  Widget _buildManageTaxonomyCrudTab() {
    final q = _taxSearchCtrl.text.trim().toLowerCase();
    final filtered = _taxonomies.where((t) {
      if (q.isEmpty) return true;
      return t.canonicalName.toLowerCase().contains(q) ||
          t.category.toLowerCase().contains(q) ||
          t.aliases.any((a) => a.toLowerCase().contains(q));
    }).toList();

    return SingleChildScrollView(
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
                onPressed: _showTaxonomyFormDialog,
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
            (tax) => Card(
              margin: const EdgeInsets.only(bottom: 10),
              child: Padding(
                padding: const EdgeInsets.all(13),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          tax.canonicalName,
                          style: const TextStyle(
                            fontWeight: FontWeight.w800,
                            fontSize: 13.5,
                            color: TalentaTheme.slateNavy,
                          ),
                        ),
                        Row(
                          children: [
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
                              onPressed: () async {
                                await ApiService.deleteTaxonomy(tax.id);
                                _refreshAllData();
                              },
                              icon: const Icon(
                                Icons.delete_outline,
                                size: 17,
                                color: TalentaTheme.roseGap,
                              ),
                            ),
                          ],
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
    );
  }
}
