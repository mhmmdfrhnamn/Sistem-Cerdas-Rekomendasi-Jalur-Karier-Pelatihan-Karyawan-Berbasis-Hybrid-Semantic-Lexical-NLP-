import 'package:flutter/material.dart';
import '../core/theme.dart';
import '../models/talenta_models.dart';
import '../services/api_service.dart';
import '../widgets/dokterian_components.dart';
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

  static const int _pageSize = 25;
  List<JobRoleModel> _roles = [];
  List<CourseModel> _courses = [];
  List<SkillTaxonomyModel> _taxonomies = [];
  List<UserProfile> _users = [];
  int _rolesTotal = 0;
  int _coursesTotal = 0;
  int _taxonomiesTotal = 0;
  int _usersTotal = 0;
  bool _loadingMoreRoles = false;
  bool _loadingMoreCourses = false;
  bool _loadingMoreTaxonomies = false;
  bool _loadingMoreUsers = false;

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
          fetchError ??= e.toString().replaceAll('Exception: ', '').trim();
          return <String, dynamic>{};
        }),
        ApiService.getRolesPage(skip: 0, limit: _pageSize)
            .then<PaginatedResult<JobRoleModel>?>((v) => v)
            .catchError((e) {
          fetchError ??= e.toString().replaceAll('Exception: ', '').trim();
          return null;
        }),
        ApiService.getCoursesPage(skip: 0, limit: _pageSize)
            .then<PaginatedResult<CourseModel>?>((v) => v)
            .catchError((e) {
          fetchError ??= e.toString().replaceAll('Exception: ', '').trim();
          return null;
        }),
        ApiService.getTaxonomiesPage(skip: 0, limit: _pageSize)
            .then<PaginatedResult<SkillTaxonomyModel>?>((v) => v)
            .catchError((e) {
          fetchError ??= e.toString().replaceAll('Exception: ', '').trim();
          return null;
        }),
        isAdmin
            ? ApiService.getUsersPage(skip: 0, limit: _pageSize)
                .then<PaginatedResult<UserProfile>?>((v) => v)
                .catchError((e) {
                fetchError ??= e.toString().replaceAll('Exception: ', '').trim();
                return null;
              })
            : Future<PaginatedResult<UserProfile>?>.value(
                const PaginatedResult<UserProfile>(items: [], total: 0),
              ),
      ]);

      if (!mounted) return;
      final summary = results[0] as Map<String, dynamic>;
      final rolesRes = results[1] as PaginatedResult<JobRoleModel>?;
      final coursesRes = results[2] as PaginatedResult<CourseModel>?;
      final taxRes = results[3] as PaginatedResult<SkillTaxonomyModel>?;
      final usersRes = results[4] as PaginatedResult<UserProfile>?;
      setState(() {
        _loadError = fetchError;
        if (summary['stats'] != null) {
          _stats = Map<String, dynamic>.from(summary['stats']);
        }
        if (summary['top_missing_skills'] != null) {
          _topMissingSkills = List<dynamic>.from(summary['top_missing_skills']);
        } else if (summary.isNotEmpty) {
          _topMissingSkills = [];
        }
        if (summary['recent_evaluations'] != null) {
          _recentEvaluations = List<dynamic>.from(summary['recent_evaluations']);
        } else if (summary.isNotEmpty) {
          _recentEvaluations = [];
        }
        if (rolesRes != null) {
          _roles = rolesRes.items;
          _rolesTotal = rolesRes.total;
        }
        if (coursesRes != null) {
          _courses = coursesRes.items;
          _coursesTotal = coursesRes.total;
        }
        if (taxRes != null) {
          _taxonomies = taxRes.items;
          _taxonomiesTotal = taxRes.total;
        }
        if (usersRes != null) {
          _users = usersRes.items;
          _usersTotal = usersRes.total;
        }
      });
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  Future<void> _loadMoreRoles() async {
    if (_loadingMoreRoles || _roles.length >= _rolesTotal) return;
    setState(() => _loadingMoreRoles = true);
    try {
      final page = await ApiService.getRolesPage(skip: _roles.length, limit: _pageSize);
      if (!mounted) return;
      final ids = _roles.map((r) => r.id).toSet();
      final merged = [..._roles, ...page.items.where((r) => !ids.contains(r.id))];
      setState(() {
        _roles = merged;
        _rolesTotal = page.items.isEmpty ? merged.length : page.total;
      });
    } catch (e) {
      _showSnack(e.toString().replaceAll('Exception: ', ''), isError: true);
    } finally {
      if (mounted) setState(() => _loadingMoreRoles = false);
    }
  }

  Future<void> _loadMoreCourses() async {
    if (_loadingMoreCourses || _courses.length >= _coursesTotal) return;
    setState(() => _loadingMoreCourses = true);
    try {
      final page = await ApiService.getCoursesPage(skip: _courses.length, limit: _pageSize);
      if (!mounted) return;
      final ids = _courses.map((c) => c.id).toSet();
      final merged = [..._courses, ...page.items.where((c) => !ids.contains(c.id))];
      setState(() {
        _courses = merged;
        _coursesTotal = page.items.isEmpty ? merged.length : page.total;
      });
    } catch (e) {
      _showSnack(e.toString().replaceAll('Exception: ', ''), isError: true);
    } finally {
      if (mounted) setState(() => _loadingMoreCourses = false);
    }
  }

  Future<void> _loadMoreTaxonomies() async {
    if (_loadingMoreTaxonomies || _taxonomies.length >= _taxonomiesTotal) return;
    setState(() => _loadingMoreTaxonomies = true);
    try {
      final page = await ApiService.getTaxonomiesPage(skip: _taxonomies.length, limit: _pageSize);
      if (!mounted) return;
      final ids = _taxonomies.map((t) => t.id).toSet();
      final merged = [..._taxonomies, ...page.items.where((t) => !ids.contains(t.id))];
      setState(() {
        _taxonomies = merged;
        _taxonomiesTotal = page.items.isEmpty ? merged.length : page.total;
      });
    } catch (e) {
      _showSnack(e.toString().replaceAll('Exception: ', ''), isError: true);
    } finally {
      if (mounted) setState(() => _loadingMoreTaxonomies = false);
    }
  }

  Future<void> _loadMoreUsers() async {
    if (_loadingMoreUsers || _users.length >= _usersTotal) return;
    setState(() => _loadingMoreUsers = true);
    try {
      final page = await ApiService.getUsersPage(skip: _users.length, limit: _pageSize);
      if (!mounted) return;
      final ids = _users.map((u) => u.id).toSet();
      final merged = [..._users, ...page.items.where((u) => !ids.contains(u.id))];
      setState(() {
        _users = merged;
        _usersTotal = page.items.isEmpty ? merged.length : page.total;
      });
    } catch (e) {
      _showSnack(e.toString().replaceAll('Exception: ', ''), isError: true);
    } finally {
      if (mounted) setState(() => _loadingMoreUsers = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final isAdmin = widget.currentUser.role == 'admin';
    final safeIndex = isAdmin
        ? (_selectedIndex > 4 ? 0 : _selectedIndex)
        : (_selectedIndex > 2 ? 0 : _selectedIndex);

    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        bottom: false,
        child: Column(
          children: [
            DokterianGreetingHeader(
              greeting: 'Halo,',
              displayName: widget.currentUser.fullName,
              roleBadge: isAdmin ? 'Admin Sistem' : 'Manajer HRD',
              onRefreshTap: _refreshAllData,
              onProfileTap: () => showProfileSettingsSheet(
                context,
                currentUser: widget.currentUser,
                onProfileUpdated: widget.onUserUpdated,
              ),
              onLogoutTap: () async => widget.onLogout(),
            ),
            if (_isLoading)
              const LinearProgressIndicator(
                minHeight: 2.5,
                backgroundColor: TalentaTheme.softSurface,
                valueColor: AlwaysStoppedAnimation<Color>(TalentaTheme.forestMedium),
              ),
            Expanded(
              child: (_isLoading && _roles.isEmpty && _courses.isEmpty && _recentEvaluations.isEmpty)
                  ? const DokterianLoadingList(itemCount: 4)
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
                          totalCount: _rolesTotal,
                          isLoadingMore: _loadingMoreRoles,
                          onLoadMore: _loadMoreRoles,
                          loadError: _loadError,
                          onRefresh: _refreshAllData,
                          onConfirmDelete: _confirmDelete,
                          onShowSnack: _showSnack,
                        ),
                        CoursesCrudTab(
                          courses: _courses,
                          totalCount: _coursesTotal,
                          isLoadingMore: _loadingMoreCourses,
                          onLoadMore: _loadMoreCourses,
                          loadError: _loadError,
                          onRefresh: _refreshAllData,
                          onConfirmDelete: _confirmDelete,
                          onShowSnack: _showSnack,
                        ),
                        if (isAdmin)
                          TaxonomyCrudTab(
                            taxonomies: _taxonomies,
                            totalCount: _taxonomiesTotal,
                            isLoadingMore: _loadingMoreTaxonomies,
                            onLoadMore: _loadMoreTaxonomies,
                            loadError: _loadError,
                            onRefresh: _refreshAllData,
                            onConfirmDelete: _confirmDelete,
                            onShowSnack: _showSnack,
                          ),
                        if (isAdmin)
                          UsersCrudTab(
                            currentUser: widget.currentUser,
                            users: _users,
                            totalCount: _usersTotal,
                            isLoadingMore: _loadingMoreUsers,
                            onLoadMore: _loadMoreUsers,
                            loadError: _loadError,
                            onRefresh: _refreshAllData,
                            onConfirmDelete: _confirmDelete,
                            onShowSnack: _showSnack,
                          ),
                      ],
                    ),
            ),
          ],
        ),
      ),
      bottomNavigationBar: DokterianBottomNavBar(
        selectedIndex: safeIndex,
        onDestinationSelected: (idx) => setState(() => _selectedIndex = idx),
        items: [
          DokterianNavItem(
            icon: Icons.bar_chart_outlined,
            activeIcon: Icons.bar_chart_rounded,
            label: isAdmin ? 'Analitik' : 'Analitik HRD',
          ),
          DokterianNavItem(
            icon: Icons.work_outline_rounded,
            activeIcon: Icons.work_rounded,
            label: 'Jabatan (${_rolesTotal > 0 ? _rolesTotal : _roles.length})',
          ),
          DokterianNavItem(
            icon: Icons.menu_book_outlined,
            activeIcon: Icons.menu_book_rounded,
            label: 'Kursus (${_coursesTotal > 0 ? _coursesTotal : _courses.length})',
          ),
          if (isAdmin)
            DokterianNavItem(
              icon: Icons.spellcheck_rounded,
              activeIcon: Icons.spellcheck_rounded,
              label: 'Kamus (${_taxonomiesTotal > 0 ? _taxonomiesTotal : _taxonomies.length})',
            ),
          if (isAdmin)
            DokterianNavItem(
              icon: Icons.people_outline_rounded,
              activeIcon: Icons.people_rounded,
              label: 'Akun (${_usersTotal > 0 ? _usersTotal : _users.length})',
            ),
        ],
      ),
    );
  }
}
