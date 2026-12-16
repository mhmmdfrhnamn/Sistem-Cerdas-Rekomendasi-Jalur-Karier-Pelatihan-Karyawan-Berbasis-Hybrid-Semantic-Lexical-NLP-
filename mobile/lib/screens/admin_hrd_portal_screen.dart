import 'package:flutter/material.dart';
import '../core/theme.dart';
import '../models/talenta_models.dart';
import '../services/api_service.dart';
import '../widgets/profile_settings_sheet.dart';
import 'admin/courses_crud_tab.dart';
import 'admin/hrd_analytics_tab.dart';
import 'admin/roles_crud_tab.dart';
import 'admin/taxonomy_crud_tab.dart';
import 'admin/users_crud_tab.dart';

class AdminHrdPortalScreen extends StatefulWidget {
  final UserProfile currentUser;
  final Future<void> Function() onLogout;
  final Future<void> Function(UserProfile updated)? onUserUpdated;

  const AdminHrdPortalScreen({
    super.key,
    required this.currentUser,
    required this.onLogout,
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

  @override
  void initState() {
    super.initState();
    _selectedIndex = widget.currentUser.role == 'admin' ? 1 : 0;
    _refreshAllData();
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

  @override
  Widget build(BuildContext context) {
    final isAdmin = widget.currentUser.role == 'admin';
    final safeIndex = isAdmin
        ? (_selectedIndex > 4 ? 0 : _selectedIndex)
        : (_selectedIndex > 2 ? 0 : _selectedIndex);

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
              index: safeIndex,
              children: [
                HrdAnalyticsTab(
                  stats: _stats,
                  topMissingSkills: _topMissingSkills,
                  recentEvaluations: _recentEvaluations,
                  loadError: _loadError,
                  onRefresh: _refreshAllData,
                ),
                RolesCrudTab(
                  roles: _roles,
                  onRefresh: _refreshAllData,
                  onConfirmDelete: _confirmDelete,
                  onShowSnack: _showSnack,
                ),
                CoursesCrudTab(
                  courses: _courses,
                  onRefresh: _refreshAllData,
                  onConfirmDelete: _confirmDelete,
                  onShowSnack: _showSnack,
                ),
                if (isAdmin)
                  TaxonomyCrudTab(
                    taxonomies: _taxonomies,
                    onRefresh: _refreshAllData,
                    onConfirmDelete: _confirmDelete,
                    onShowSnack: _showSnack,
                  ),
                if (isAdmin)
                  UsersCrudTab(
                    currentUser: widget.currentUser,
                    users: _users,
                    loadError: _loadError,
                    onRefresh: _refreshAllData,
                    onConfirmDelete: _confirmDelete,
                    onShowSnack: _showSnack,
                  ),
              ],
            ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: safeIndex,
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
}
