import 'dart:typed_data';
import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import '../core/theme.dart';
import '../models/talenta_models.dart';
import '../services/api_service.dart';
import '../widgets/dokterian_components.dart';
import '../widgets/profile_settings_sheet.dart';
import 'candidate/candidate_shared_widgets.dart';
import 'candidate/career_results_tab.dart';
import 'candidate/cv_wizard_tab.dart';
import 'candidate/explore_tab.dart';
import 'candidate/history_tab.dart';
import 'candidate/idp_plan_sheet.dart';

class CandidatePortalScreen extends StatefulWidget {
  final UserProfile currentUser;
  final Future<void> Function() onLogout;
  final Future<void> Function(UserProfile updated)? onUserUpdated;

  const CandidatePortalScreen({
    super.key,
    required this.currentUser,
    required this.onLogout,
    this.onUserUpdated,
  });

  @override
  State<CandidatePortalScreen> createState() => _CandidatePortalScreenState();
}

class _CandidatePortalScreenState extends State<CandidatePortalScreen> {
  int _selectedIndex = 0;
  int _exploreSubTab = 0; // 0 = Katalog Kursus, 1 = Eksplorasi Jalur Karier

  // State for CV & Skills Wizard
  String _candidateName = 'Andi Pratama';
  String? _selectedFileName;
  int? _selectedFileSizeKb;
  Uint8List? _selectedFileBytes;
  List<String> _editableSkills = [];
  double _alphaWeight = 0.6;
  bool _isAnalyzing = false;
  bool _isInitialLoading = true;
  bool _showAiFormula = false;
  String? _noticeMessage;
  String? _errorMessage;

  final _newSkillCtrl = TextEditingController();
  final _catalogSearchCtrl = TextEditingController();

  // Fetched Data
  AnalysisResultModel? _analysisResult;
  List<CourseModel> _courses = [];
  List<JobRoleModel> _roles = [];
  List<AnalysisHistoryModel> _history = [];

  @override
  void initState() {
    super.initState();
    _candidateName = widget.currentUser.fullName;
    if (widget.currentUser.id == 'usr_karyawan_01') {
      _editableSkills = [
        'Python',
        'FastAPI',
        'PostgreSQL',
        'Docker',
        'Git',
        'REST API',
      ];
    }
    _loadInitialData();
  }

  @override
  void didUpdateWidget(covariant CandidatePortalScreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.currentUser.fullName != widget.currentUser.fullName &&
        _candidateName == oldWidget.currentUser.fullName) {
      setState(() {
        _candidateName = widget.currentUser.fullName;
      });
    }
  }

  @override
  void dispose() {
    _newSkillCtrl.dispose();
    _catalogSearchCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadInitialData() async {
    try {
      String? fetchError;
      final results = await Future.wait([
        ApiService.getCourses().catchError((e) {
          fetchError ??= e.toString().replaceAll('Exception: ', '').trim();
          return <CourseModel>[];
        }),
        ApiService.getRoles().catchError((e) {
          fetchError ??= e.toString().replaceAll('Exception: ', '').trim();
          return <JobRoleModel>[];
        }),
        ApiService.getHistory(userId: widget.currentUser.id).catchError((e) {
          fetchError ??= e.toString().replaceAll('Exception: ', '').trim();
          return <AnalysisHistoryModel>[];
        }),
      ]);
      if (mounted) {
        setState(() {
          _courses = results[0] as List<CourseModel>;
          _roles = results[1] as List<JobRoleModel>;
          _history = results[2] as List<AnalysisHistoryModel>;
          if (fetchError != null && _errorMessage == null) {
            _errorMessage = 'Sebagian data gagal dimuat dari server: $fetchError';
          }
        });
      }
    } catch (e) {
      debugPrint('[CandidatePortal] Gagal memuat data awal: $e');
    } finally {
      if (mounted && _isInitialLoading) {
        setState(() => _isInitialLoading = false);
      }
    }
  }

  Future<void> _pickAndUploadPdf() async {
    try {
      final result = await FilePicker.platform.pickFiles(
        type: FileType.custom,
        allowedExtensions: ['pdf'],
        withData: true,
      );
      if (result != null && result.files.isNotEmpty) {
        final file = result.files.first;
        if (file.bytes == null) return;

        setState(() {
          _selectedFileName = file.name;
          _selectedFileSizeKb = (file.size / 1024).round();
          _selectedFileBytes = file.bytes;
          _candidateName = file.name.replaceAll('.pdf', '');
          _isAnalyzing = true;
          _errorMessage = null;
          _noticeMessage = 'Membaca keahlian & menyensor data pribadi dari ${file.name}...';
        });

        final res = await ApiService.uploadResumeBytes(
          fileBytes: _selectedFileBytes!,
          fileName: file.name,
          candidateName: _candidateName,
          alphaWeight: _alphaWeight,
          userId: widget.currentUser.id,
        );

        if (!mounted) return;
        setState(() {
          _analysisResult = res;
          _errorMessage = null;
          if (res.isScannedPdf) {
            _noticeMessage = res.warning ??
                'Dokumen PDF berupa hasil scan gambar tanpa teks. Silakan tambah keahlian Anda secara manual di bawah.';
          } else {
            if (res.extractedSkills.isNotEmpty) {
              _editableSkills = List.from(res.extractedSkills);
            }
            final redactedTotal = res.piiRedactedStats?.totalRedacted ?? 0;
            _noticeMessage =
                'Ditemukan ${res.extractedSkills.length} keahlian dari ${file.name}'
                '${redactedTotal > 0 ? " ($redactedTotal data pribadi disensor otomatis)" : ""}.';
            _selectedIndex = 1;
          }
        });
        await _loadInitialData();
      }
    } catch (e) {
      if (mounted) {
        final errText = e.toString().replaceAll('Exception: ', '').trim();
        setState(() {
          _noticeMessage = null;
          _errorMessage = errText.isNotEmpty
              ? 'Gagal mengunggah CV PDF: $errText'
              : 'Gagal mengunggah CV PDF ke server. Pastikan server FastAPI aktif dan dapat dijangkau.';
        });
      }
    } finally {
      if (mounted) {
        setState(() => _isAnalyzing = false);
      }
    }
  }

  Future<void> _runSkillsAnalysis({bool jumpToResults = true}) async {
    if (_editableSkills.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Tambahkan minimal 1 keahlian terlebih dahulu.')),
      );
      return;
    }
    setState(() {
      _isAnalyzing = true;
      _errorMessage = null;
      _noticeMessage = 'Menghitung rekomendasi karier terbaik untuk $_candidateName...';
    });

    try {
      final res = await ApiService.analyzeSkills(
        skills: _editableSkills,
        candidateName: _candidateName,
        alphaWeight: _alphaWeight,
        userId: widget.currentUser.id,
      );
      if (!mounted) return;
      setState(() {
        _analysisResult = res;
        _errorMessage = null;
        _noticeMessage =
            'Selesai! Menampilkan ${res.topRecommendations.length} posisi karier paling cocok untuk $_candidateName.';
        if (jumpToResults) _selectedIndex = 1;
      });
      await _loadInitialData();
    } catch (e) {
      if (mounted) {
        final errText = e.toString().replaceAll('Exception: ', '').trim();
        setState(() {
          _noticeMessage = null;
          _errorMessage = errText.isNotEmpty
              ? 'Gagal menganalisis keahlian: $errText'
              : 'Server analisis tidak dapat dijangkau. Periksa koneksi jaringan atau URL server Anda.';
        });
      }
    } finally {
      if (mounted) {
        setState(() => _isAnalyzing = false);
      }
    }
  }

  void _addManualSkill() {
    final trimmed = _newSkillCtrl.text.trim();
    if (trimmed.isNotEmpty && !_editableSkills.contains(trimmed)) {
      setState(() {
        _editableSkills.add(trimmed);
        _newSkillCtrl.clear();
        _noticeMessage =
            'Keahlian "$trimmed" ditambahkan. Tekan tombol di bawah untuk melihat hasil terbaru.';
      });
    }
  }

  Future<void> _confirmDeleteHistory(AnalysisHistoryModel item) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text(
          'Hapus Riwayat?',
          style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
        ),
        content: Text(
          'Hapus riwayat analisis "${item.candidateName} → ${item.topRoleTitle}" dari database?',
          style: const TextStyle(fontSize: 12.5),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Batal')),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: TalentaTheme.roseGap),
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('Hapus'),
          ),
        ],
      ),
    );

    if (confirmed == true) {
      try {
        await ApiService.deleteHistory(item.id);
        await _loadInitialData();
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Riwayat analisis berhasil dihapus.')),
          );
        }
      } catch (e) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text(e.toString().replaceAll('Exception: ', ''))),
          );
        }
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        bottom: false,
        child: Column(
          children: [
            DokterianGreetingHeader(
              greeting: 'Halo,',
              displayName: widget.currentUser.fullName,
              roleBadge: 'Kandidat',
              onProfileTap: () => showProfileSettingsSheet(
                context,
                currentUser: widget.currentUser,
                onProfileUpdated: widget.onUserUpdated,
              ),
              onLogoutTap: () async => widget.onLogout(),
            ),
            Expanded(
              child: IndexedStack(
                index: _selectedIndex,
                children: [
                  CvWizardTab(
                    candidateName: _candidateName,
                    selectedFileName: _selectedFileName,
                    selectedFileSizeKb: _selectedFileSizeKb,
                    editableSkills: _editableSkills,
                    alphaWeight: _alphaWeight,
                    isAnalyzing: _isAnalyzing,
                    isScannedWarn: _analysisResult?.isScannedPdf == true,
                    noticeMessage: _noticeMessage,
                    errorMessage: _errorMessage,
                    newSkillCtrl: _newSkillCtrl,
                    demoPresets: kCandidateDemoPresets,
                    onDismissError: () => setState(() => _errorMessage = null),
                    onRetryAnalyze: () => _runSkillsAnalysis(jumpToResults: true),
                    onSelectPreset: (preset) {
                      setState(() {
                        _candidateName = preset['name'] as String;
                        _editableSkills = List<String>.from(preset['skills'] as List);
                        _selectedFileName = null;
                      });
                      _runSkillsAnalysis(jumpToResults: true);
                    },
                    onPickPdf: _pickAndUploadPdf,
                    onRemoveSkill: (skill) => setState(() => _editableSkills.remove(skill)),
                    onAddManualSkill: _addManualSkill,
                    onAlphaChanged: (val) => setState(() => _alphaWeight = val),
                    onRunAnalysis: () => _runSkillsAnalysis(jumpToResults: true),
                    onQuickNavigate: (tabIdx) => setState(() => _selectedIndex = tabIdx),
                  ),
                  CareerResultsTab(
                    analysisResult: _analysisResult,
                    alphaWeight: _alphaWeight,
                    showAiFormula: _showAiFormula,
                    onToggleAiFormula: () => setState(() => _showAiFormula = !_showAiFormula),
                    onGoToWizard: () => setState(() => _selectedIndex = 0),
                    onLearnMissingSkill: (skill) {
                      _catalogSearchCtrl.text = skill;
                      setState(() {
                        _exploreSubTab = 0;
                        _selectedIndex = 2;
                      });
                    },
                    onOpenIdpSheet: (res, topRole) => showIdpPlanSheet(
                      context,
                      result: res,
                      topRole: topRole,
                    ),
                  ),
                  ExploreTab(
                    exploreSubTab: _exploreSubTab,
                    courses: _courses,
                    roles: _roles,
                    isLoading: _isInitialLoading,
                    catalogSearchCtrl: _catalogSearchCtrl,
                    onRefresh: _loadInitialData,
                    onSubTabChanged: (sub) => setState(() => _exploreSubTab = sub),
                    onSearchChanged: () => setState(() {}),
                  ),
                  HistoryTab(
                    history: _history,
                    isLoading: _isInitialLoading,
                    onRefresh: _loadInitialData,
                    onDeleteHistory: _confirmDeleteHistory,
                    onRerunHistory: (item) {
                      setState(() {
                        _candidateName = item.candidateName;
                        _editableSkills = List.from(item.extractedSkills);
                      });
                      _runSkillsAnalysis(jumpToResults: true);
                    },
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
      bottomNavigationBar: DokterianBottomNavBar(
        selectedIndex: _selectedIndex,
        onDestinationSelected: (idx) => setState(() => _selectedIndex = idx),
        items: const [
          DokterianNavItem(
            icon: Icons.home_outlined,
            activeIcon: Icons.home_rounded,
            label: 'Beranda',
          ),
          DokterianNavItem(
            icon: Icons.workspace_premium_outlined,
            activeIcon: Icons.workspace_premium_rounded,
            label: 'Karier',
          ),
          DokterianNavItem(
            icon: Icons.explore_outlined,
            activeIcon: Icons.explore_rounded,
            label: 'Eksplorasi',
          ),
          DokterianNavItem(
            icon: Icons.history_outlined,
            activeIcon: Icons.history_rounded,
            label: 'Riwayat',
          ),
        ],
      ),
    );
  }
}
