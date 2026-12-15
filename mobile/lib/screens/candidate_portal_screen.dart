import 'dart:typed_data';
import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../core/theme.dart';
import '../models/talenta_models.dart';
import '../services/api_service.dart';
import '../widgets/competency_radar_widget.dart';
import '../widgets/profile_settings_sheet.dart';

class CandidatePortalScreen extends StatefulWidget {
  final UserProfile currentUser;
  final Future<void> Function() onLogout;
  final Future<void> Function(String role) onSwitchRole;
  final Future<void> Function(UserProfile updated)? onUserUpdated;

  const CandidatePortalScreen({
    super.key,
    required this.currentUser,
    required this.onLogout,
    required this.onSwitchRole,
    this.onUserUpdated,
  });

  @override
  State<CandidatePortalScreen> createState() => _CandidatePortalScreenState();
}

class _CandidatePortalScreenState extends State<CandidatePortalScreen> {
  int _selectedIndex = 0;
  int _exploreSubTab = 0; // 0 = Katalog Kursus, 1 = Eksplorasi 16 Jalur Karier

  // State for CV & Skills Wizard
  String _candidateName = 'Andi Pratama';
  String? _selectedFileName;
  int? _selectedFileSizeKb;
  Uint8List? _selectedFileBytes;
  List<String> _editableSkills = [];
  double _alphaWeight = 0.6;
  bool _isAnalyzing = false;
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

  final List<Map<String, dynamic>> _demoPresets = [
    {
      'label': 'Andi (Backend Dev)',
      'name': 'Andi Pratama',
      'skills': ['Python', 'FastAPI', 'PostgreSQL', 'Docker', 'Git', 'REST API'],
    },
    {
      'label': 'Salsabila (Data Analyst)',
      'name': 'Salsabila Putri',
      'skills': [
        'Python',
        'SQL',
        'Tableau',
        'Pandas & NumPy',
        'Data Visualization',
        'Statistics',
      ],
    },
    {
      'label': 'Kevin (UI/UX Designer)',
      'name': 'Kevin Sanjaya',
      'skills': ['UI/UX Design', 'Figma', 'User Research', 'Agile Scrum'],
    },
  ];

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
    } catch (_) {}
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

  void _showIdpPlanSheet(AnalysisResultModel result, RoleRecommendationModel topRole) {
    final totalHours = result.recommendedCourses.fold<int>(
      0,
      (sum, item) => sum + item.durationHours,
    );

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (ctx) => DraggableScrollableSheet(
        expand: false,
        initialChildSize: 0.72,
        maxChildSize: 0.92,
        builder: (_, scrollCtrl) => SingleChildScrollView(
          controller: scrollCtrl,
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Center(
                child: Container(
                  width: 40,
                  height: 4,
                  decoration: BoxDecoration(
                    color: TalentaTheme.slate200,
                    borderRadius: BorderRadius.circular(4),
                  ),
                ),
              ),
              const SizedBox(height: 16),
              Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: TalentaTheme.slateNavy,
                  borderRadius: BorderRadius.circular(14),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.assignment_turned_in_rounded,
                        color: TalentaTheme.skyAccent, size: 28),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'RENCANA BELAJAR INDIVIDU (IDP)',
                            style: TextStyle(
                              color: TalentaTheme.skyAccent,
                              fontSize: 10.5,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          Text(
                            '${result.candidateName} → ${topRole.roleTitle}',
                            style: const TextStyle(
                              color: Colors.white,
                              fontSize: 15,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          Text(
                            'Kecocokan Saat Ini: ${topRole.overallMatchPercentage}% • Estimasi Belajar: $totalHours Jam',
                            style: const TextStyle(
                              color: TalentaTheme.slate400,
                              fontSize: 11,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),
              const Text(
                '1. Keahlian Wajib yang Perlu Ditutup (Skill Gap)',
                style: TextStyle(
                  fontWeight: FontWeight.w800,
                  fontSize: 13,
                  color: TalentaTheme.slateNavy,
                ),
              ),
              const SizedBox(height: 8),
              if (topRole.missingSkills.isEmpty)
                const Text(
                  'Selamat! Seluruh kualifikasi wajib untuk posisi ini sudah Anda miliki.',
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                    color: TalentaTheme.emeraldMatch,
                  ),
                )
              else
                Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  children: topRole.missingSkills
                      .map(
                        (s) => Chip(
                          label: Text(
                            s,
                            style: const TextStyle(
                              fontSize: 11.5,
                              fontWeight: FontWeight.w700,
                              color: TalentaTheme.roseGap,
                            ),
                          ),
                          backgroundColor: TalentaTheme.roseBg,
                        ),
                      )
                      .toList(),
                ),
              const SizedBox(height: 16),
              Text(
                '2. Roadmap Kursus Terkurasi (${result.recommendedCourses.length} Modul)',
                style: const TextStyle(
                  fontWeight: FontWeight.w800,
                  fontSize: 13,
                  color: TalentaTheme.slateNavy,
                ),
              ),
              const SizedBox(height: 8),
              ...result.recommendedCourses.asMap().entries.map((e) {
                final idx = e.key + 1;
                final crs = e.value;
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
                      CircleAvatar(
                        radius: 13,
                        backgroundColor: TalentaTheme.skyPrimary,
                        child: Text(
                          '$idx',
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 11,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              crs.title,
                              style: const TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.w700,
                                color: TalentaTheme.slateNavy,
                              ),
                            ),
                            Text(
                              'Target: ${crs.targetSkill} • ${crs.platform} • ${crs.durationHours} Jam',
                              style: const TextStyle(
                                fontSize: 10.5,
                                color: TalentaTheme.slate500,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                );
              }),
              const SizedBox(height: 12),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: () => Navigator.pop(ctx),
                  child: const Text('Tutup Pratinjau IDP'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Future<void> _confirmDeleteHistory(AnalysisHistoryModel item) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Hapus Riwayat?', style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold)),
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
      appBar: AppBar(
        title: Row(
          children: [
            const SparkAsteriskWidget(size: 22, color: TalentaTheme.limeAccent),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Halo, ${widget.currentUser.fullName}',
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w800),
                  ),
                  const Text(
                    'TALENTA • Portal Kandidat & Analisis CV',
                    style: TextStyle(fontSize: 11, color: TalentaTheme.limeAccent),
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
            onPressed: () async => widget.onLogout(),
            tooltip: 'Keluar / Ganti Akun',
            icon: const Icon(Icons.logout_rounded, color: TalentaTheme.limeAccent),
          ),
        ],
      ),
      body: IndexedStack(
        index: _selectedIndex,
        children: [
          _buildStep1And2WizardTab(),
          _buildStep3ResultsTab(),
          _buildCatalogTab(),
          _buildHistoryTab(),
        ],
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _selectedIndex,
        onDestinationSelected: (idx) => setState(() => _selectedIndex = idx),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.upload_file_outlined),
            selectedIcon: Icon(Icons.upload_file_rounded),
            label: 'Beranda & CV',
          ),
          NavigationDestination(
            icon: Icon(Icons.workspace_premium_outlined),
            selectedIcon: Icon(Icons.workspace_premium_rounded),
            label: 'Hasil Karier',
          ),
          NavigationDestination(
            icon: Icon(Icons.explore_outlined),
            selectedIcon: Icon(Icons.explore_rounded),
            label: 'Eksplorasi',
          ),
          NavigationDestination(
            icon: Icon(Icons.history_outlined),
            selectedIcon: Icon(Icons.history_rounded),
            label: 'Riwayat',
          ),
        ],
      ),
    );
  }

  // ===========================================================================
  // TAB 1: BERANDA, UNGGAH CV & EDIT SKILL INTERAKTIF (STITCH SCREEN 2)
  // ===========================================================================
  Widget _buildStep1And2WizardTab() {
    final isScannedWarn = _analysisResult?.isScannedPdf == true;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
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
                    'Hybrid NLP • Privasi PII Terlindungi',
                    style: TextStyle(
                      color: TalentaTheme.limeAccent,
                      fontSize: 10.5,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                ),
                const SizedBox(height: 10),
                const Text(
                  'Cek Kecocokan CV & Temukan Pelatihan Gratis',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 16.5,
                    fontWeight: FontWeight.w800,
                    height: 1.25,
                  ),
                ),
                const SizedBox(height: 4),
                const Text(
                  'Unggah CV PDF atau gunakan sampel 1-klik di bawah ini.',
                  style: TextStyle(
                    color: TalentaTheme.sidebarMuted,
                    fontSize: 11.5,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          _build3StepTracker(activeStep: 2),
          const SizedBox(height: 14),

          if (_errorMessage != null) ...[
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: TalentaTheme.roseBg,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: TalentaTheme.roseGap.withAlpha(90)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Icon(
                        Icons.error_outline_rounded,
                        size: 18,
                        color: TalentaTheme.roseGap,
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          _errorMessage!,
                          style: const TextStyle(
                            fontSize: 11.5,
                            fontWeight: FontWeight.w700,
                            color: TalentaTheme.roseGap,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.end,
                    children: [
                      TextButton(
                        onPressed: () => setState(() => _errorMessage = null),
                        child: const Text('Tutup', style: TextStyle(fontSize: 11.5)),
                      ),
                      if (_editableSkills.isNotEmpty) ...[
                        const SizedBox(width: 6),
                        ElevatedButton.icon(
                          onPressed: _isAnalyzing
                              ? null
                              : () => _runSkillsAnalysis(jumpToResults: true),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: TalentaTheme.roseGap,
                            foregroundColor: Colors.white,
                            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                          ),
                          icon: const Icon(Icons.refresh_rounded, size: 15),
                          label: const Text('Coba Lagi', style: TextStyle(fontSize: 11.5)),
                        ),
                      ],
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 14),
          ],

          if (_noticeMessage != null) ...[
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
              decoration: BoxDecoration(
                color: isScannedWarn ? TalentaTheme.amberBg : TalentaTheme.skyLight,
                borderRadius: BorderRadius.circular(10),
                border: Border.all(
                  color: isScannedWarn ? TalentaTheme.amberBorder : TalentaTheme.skyPrimary.withAlpha(60),
                ),
              ),
              child: Row(
                children: [
                  Icon(
                    isScannedWarn ? Icons.warning_amber_rounded : Icons.info_outline,
                    size: 17,
                    color: isScannedWarn ? TalentaTheme.amberWarn : TalentaTheme.skyPrimary,
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      _noticeMessage!,
                      style: const TextStyle(
                        fontSize: 11.5,
                        fontWeight: FontWeight.w600,
                        color: TalentaTheme.slateNavy,
                      ),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 14),
          ],

          // Card 1: 1-Click Sample Profiles
          TalentaTheme.buildCard(
            padding: const EdgeInsets.all(15),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Row(
                  children: [
                    Icon(Icons.bolt_rounded, color: TalentaTheme.amberWarn, size: 18),
                    SizedBox(width: 6),
                    Expanded(
                      child: Text(
                        'Coba Cepat Tanpa Upload File (1-Klik Sampel Profil)',
                        style: TextStyle(
                          fontWeight: FontWeight.w700,
                          fontSize: 13,
                          color: TalentaTheme.slateNavy,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 4),
                const Text(
                  'Pilih salah satu sampel profil di bawah untuk langsung melihat simulasi:',
                  style: TextStyle(fontSize: 11, color: TalentaTheme.slate500),
                ),
                const SizedBox(height: 10),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: _demoPresets.map((preset) {
                    final isSelected = _candidateName == preset['name'];
                    return ChoiceChip(
                      label: Text(
                        preset['label'] as String,
                        style: TextStyle(
                          fontSize: 11.5,
                          fontWeight: FontWeight.w700,
                          color: isSelected ? Colors.white : TalentaTheme.slate700,
                        ),
                      ),
                      selected: isSelected,
                      selectedColor: TalentaTheme.skyPrimary,
                      backgroundColor: TalentaTheme.slate100,
                      onSelected: (_) {
                        setState(() {
                          _candidateName = preset['name'] as String;
                          _editableSkills = List<String>.from(preset['skills'] as List);
                          _selectedFileName = null;
                        });
                        _runSkillsAnalysis(jumpToResults: true);
                      },
                    );
                  }).toList(),
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),

          // Card 2: Upload CV PDF Dropzone
          TalentaTheme.buildCard(
            borderColor: TalentaTheme.skyPrimary,
            borderWidth: 1.2,
            child: Column(
              children: [
                Container(
                  width: 44,
                  height: 44,
                  decoration: BoxDecoration(
                    color: TalentaTheme.skyLight,
                    borderRadius: BorderRadius.circular(22),
                  ),
                  child: const Icon(
                    Icons.picture_as_pdf_rounded,
                    color: TalentaTheme.skyPrimary,
                    size: 24,
                  ),
                ),
                const SizedBox(height: 10),
                Text(
                  _selectedFileName ?? 'Unggah Berkas CV PDF Anda',
                  textAlign: TextAlign.center,
                  style: const TextStyle(
                    fontWeight: FontWeight.w700,
                    fontSize: 13.5,
                    color: TalentaTheme.slateNavy,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  _selectedFileSizeKb != null
                      ? '$_selectedFileSizeKb KB • Berkas siap dianalisis'
                      : 'Sistem membaca daftar skill dari CV PDF Anda secara otomatis',
                  textAlign: TextAlign.center,
                  style: const TextStyle(fontSize: 11, color: TalentaTheme.slate500),
                ),
                const SizedBox(height: 10),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                  decoration: BoxDecoration(
                    color: TalentaTheme.emeraldBg,
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: TalentaTheme.emeraldBorder),
                  ),
                  child: const Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(Icons.shield_outlined, size: 14, color: TalentaTheme.emeraldMatch),
                      SizedBox(width: 6),
                      Flexible(
                        child: Text(
                          'Privasi Aman: Email, No. HP & NIK Disensor Otomatis',
                          style: TextStyle(
                            fontSize: 10.5,
                            fontWeight: FontWeight.w700,
                            color: TalentaTheme.emeraldMatch,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 12),
                OutlinedButton.icon(
                  onPressed: _isAnalyzing ? null : _pickAndUploadPdf,
                  icon: const Icon(Icons.folder_open_rounded, size: 16),
                  label: Text(
                    _selectedFileName != null ? 'Ganti File CV PDF' : 'Pilih File CV PDF dari HP',
                    style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),

          // Card 3: Interactive Skill Chips Editor
          TalentaTheme.buildCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Expanded(
                      child: Text(
                        'Keahlian Anda Saat Ini (Bisa Diedit)',
                        style: TextStyle(
                          fontWeight: FontWeight.w700,
                          fontSize: 13.5,
                          color: TalentaTheme.slateNavy,
                        ),
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(
                        color: TalentaTheme.skyLight,
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text(
                        '${_editableSkills.length} Skill Aktif',
                        style: const TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w700,
                          color: TalentaTheme.skyPrimary,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 4),
                const Text(
                  'Keahlian di bawah digunakan untuk mencari karier yang cocok. Tambah atau hapus sesuai kemampuan Anda:',
                  style: TextStyle(fontSize: 11, color: TalentaTheme.slate500),
                ),
                const SizedBox(height: 12),
                if (_editableSkills.isEmpty)
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: TalentaTheme.canvasBg,
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: TalentaTheme.borderLight),
                    ),
                    child: const Text(
                      'Belum ada keahlian dipilih. Unggah berkas CV PDF di atas, tambahkan keahlian manual di bawah, atau coba Sampel Profil 1-Klik.',
                      style: TextStyle(
                        fontSize: 11.5,
                        color: TalentaTheme.textMuted,
                        height: 1.4,
                      ),
                    ),
                  )
                else
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: _editableSkills.map((skill) {
                      return InputChip(
                        label: Text(
                          skill,
                          style: const TextStyle(
                            fontSize: 11.5,
                            fontWeight: FontWeight.w600,
                            color: TalentaTheme.slateNavy,
                          ),
                        ),
                        backgroundColor: TalentaTheme.skyLight,
                        deleteIconColor: TalentaTheme.roseGap,
                        onDeleted: () {
                          setState(() => _editableSkills.remove(skill));
                        },
                      );
                    }).toList(),
                  ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _newSkillCtrl,
                        style: const TextStyle(fontSize: 12.5),
                        onSubmitted: (_) => _addManualSkill(),
                        decoration: const InputDecoration(
                          hintText: '+ Ketik skill baru (misal: Redis, Flutter)...',
                        ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    ElevatedButton(
                      onPressed: _addManualSkill,
                      child: const Text('Tambah'),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),

          // Card 4: Career Matching Style
          TalentaTheme.buildCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Gaya Pencocokan Karier',
                  style: TextStyle(
                    fontWeight: FontWeight.w700,
                    fontSize: 13.5,
                    color: TalentaTheme.slateNavy,
                  ),
                ),
                const SizedBox(height: 4),
                const Text(
                  'Pilih bagaimana sistem menilai kecocokan profil Anda dengan lowongan jabatan:',
                  style: TextStyle(fontSize: 11, color: TalentaTheme.slate500),
                ),
                const SizedBox(height: 10),
                _matchingModeTile(
                  title: 'Fokus Pengalaman Relevan (Fleksibel)',
                  subtitle: 'Menilai kemiripan bidang pengalaman meski nama skill belum lengkap',
                  value: 0.35,
                  isSelected: _alphaWeight <= 0.45,
                ),
                const SizedBox(height: 8),
                _matchingModeTile(
                  title: 'Seimbang (Disarankan)',
                  subtitle: 'Kombinasi ideal antara daftar skill wajib (60%) & pengalaman (40%)',
                  value: 0.60,
                  isSelected: _alphaWeight > 0.45 && _alphaWeight < 0.75,
                ),
                const SizedBox(height: 8),
                _matchingModeTile(
                  title: 'Syarat Teknis Ketat',
                  subtitle: 'Mengutamakan kelengkapan seluruh skill teknis wajib di atas kertas',
                  value: 0.85,
                  isSelected: _alphaWeight >= 0.75,
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),

          SizedBox(
            height: 48,
            child: ElevatedButton.icon(
              onPressed: _isAnalyzing ? null : () => _runSkillsAnalysis(jumpToResults: true),
              icon: _isAnalyzing
                  ? const SizedBox(
                      width: 16,
                      height: 16,
                      child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                    )
                  : const Icon(Icons.auto_awesome_rounded, size: 18),
              label: const Text(
                'Lihat Rekomendasi Karier Saya →',
                style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w800),
              ),
            ),
          ),
          const SizedBox(height: 20),
        ],
      ),
    );
  }

  Widget _matchingModeTile({
    required String title,
    required String subtitle,
    required double value,
    required bool isSelected,
  }) {
    return InkWell(
      onTap: () => setState(() => _alphaWeight = value),
      borderRadius: BorderRadius.circular(10),
      child: Container(
        padding: const EdgeInsets.all(11),
        decoration: BoxDecoration(
          color: isSelected ? TalentaTheme.skyLight : TalentaTheme.alabasterBg,
          borderRadius: BorderRadius.circular(10),
          border: Border.all(
            color: isSelected ? TalentaTheme.skyPrimary : TalentaTheme.slate200,
            width: isSelected ? 1.5 : 1,
          ),
        ),
        child: Row(
          children: [
            Icon(
              isSelected ? Icons.radio_button_checked : Icons.radio_button_off,
              color: isSelected ? TalentaTheme.skyPrimary : TalentaTheme.slate400,
              size: 18,
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: TextStyle(
                      fontWeight: FontWeight.w700,
                      fontSize: 12,
                      color: isSelected ? TalentaTheme.skyPrimary : TalentaTheme.slateNavy,
                    ),
                  ),
                  Text(
                    subtitle,
                    style: const TextStyle(fontSize: 10.5, color: TalentaTheme.slate500),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ===========================================================================
  // TAB 2: HASIL TOP-3 KARIER, RADAR, PII BADGE & IDP
  // ===========================================================================
  Widget _buildStep3ResultsTab() {
    final result = _analysisResult;
    if (result == null) {
      return SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            _build3StepTracker(activeStep: 1),
            const SizedBox(height: 16),
            TalentaTheme.buildCard(
              radius: 24,
              padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 32),
              child: Column(
                children: [
                  Container(
                    width: 64,
                    height: 64,
                    decoration: BoxDecoration(
                      color: TalentaTheme.forestDark,
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: const Icon(
                      Icons.workspace_premium_outlined,
                      color: TalentaTheme.limeAccent,
                      size: 32,
                    ),
                  ),
                  const SizedBox(height: 16),
                  const Text(
                    'Belum Ada Hasil Analisis Karier',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w800,
                      color: TalentaTheme.textMain,
                    ),
                  ),
                  const SizedBox(height: 8),
                  const Text(
                    'Anda belum mengunggah CV PDF atau menjalankan analisis keahlian. '
                    'Mulai dari tab Beranda & CV untuk melihat Top-3 karier paling cocok, '
                    'radar kompetensi, dan rencana pelatihan gratis (IDP).',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: 12.5,
                      color: TalentaTheme.textMuted,
                      height: 1.45,
                    ),
                  ),
                  const SizedBox(height: 20),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton.icon(
                      onPressed: () => setState(() => _selectedIndex = 0),
                      icon: const Icon(
                        Icons.upload_file_rounded,
                        size: 18,
                        color: TalentaTheme.limeAccent,
                      ),
                      label: const Text('Mulai Unggah CV / Pilih Skill'),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      );
    }

    final topRole = result.topRecommendations.isNotEmpty
        ? result.topRecommendations.first
        : null;
    final pii = result.piiRedactedStats;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          _build3StepTracker(activeStep: 3),
          const SizedBox(height: 14),

          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      '3 Posisi Karier Paling Cocok',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w800,
                        color: TalentaTheme.slateNavy,
                      ),
                    ),
                    Text(
                      '${result.candidateName} • ${result.extractedSkills.length} Skill • ${result.inferenceTimeSeconds}s',
                      style: const TextStyle(fontSize: 11.5, color: TalentaTheme.slate500),
                    ),
                  ],
                ),
              ),
              if (topRole != null)
                ElevatedButton.icon(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: TalentaTheme.emeraldMatch,
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                  ),
                  onPressed: () => _showIdpPlanSheet(result, topRole),
                  icon: const Icon(Icons.assignment_outlined, size: 15),
                  label: const Text('Rencana IDP', style: TextStyle(fontSize: 11.5)),
                ),
            ],
          ),

          if (pii != null && pii.totalRedacted > 0) ...[
            const SizedBox(height: 10),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              decoration: BoxDecoration(
                color: TalentaTheme.emeraldBg,
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: TalentaTheme.emeraldBorder),
              ),
              child: Row(
                children: [
                  const Icon(Icons.verified_user_rounded,
                      size: 16, color: TalentaTheme.emeraldMatch),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      'Privasi CV Terlindungi: ${pii.emailsRedacted} Email, ${pii.phonesRedacted} No. HP, dan ${pii.nikRedacted} NIK disensor otomatis.',
                      style: const TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w600,
                        color: TalentaTheme.emeraldMatch,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
          const SizedBox(height: 12),

          // Top-3 Career Recommendation Cards
          ...result.topRecommendations.asMap().entries.map((entry) {
            final idx = entry.key;
            final rec = entry.value;
            final isTop = idx == 0;

            return Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: TalentaTheme.buildCard(
                borderColor: isTop ? TalentaTheme.skyPrimary : TalentaTheme.slate200,
                borderWidth: isTop ? 1.5 : 1.0,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                          decoration: BoxDecoration(
                            color: isTop ? TalentaTheme.emeraldMatch : TalentaTheme.slateNavy,
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Text(
                            '#${idx + 1} ${isTop ? "Paling Cocok" : "Alternatif"}',
                            style: const TextStyle(
                              color: Colors.white,
                              fontSize: 10.5,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                          decoration: BoxDecoration(
                            color: TalentaTheme.emeraldBg,
                            borderRadius: BorderRadius.circular(10),
                            border: Border.all(color: TalentaTheme.emeraldBorder),
                          ),
                          child: Text(
                            '${rec.overallMatchPercentage}% Cocok',
                            style: const TextStyle(
                              color: TalentaTheme.emeraldMatch,
                              fontWeight: FontWeight.w800,
                              fontSize: 13.5,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    Text(
                      rec.roleTitle,
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w800,
                        color: TalentaTheme.slateNavy,
                      ),
                    ),
                    Text(
                      '${rec.careerLevel} • ${rec.division}',
                      style: const TextStyle(fontSize: 11.5, color: TalentaTheme.slate500),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      rec.description,
                      style: const TextStyle(
                        fontSize: 11.5,
                        color: TalentaTheme.slate600,
                        height: 1.4,
                      ),
                    ),
                    const SizedBox(height: 12),
                    _scoreProgressBar(
                      label: 'Kecocokan Keahlian Wajib',
                      pct: rec.lexicalMatchPercentage,
                      color: TalentaTheme.emeraldMatch,
                    ),
                    const SizedBox(height: 6),
                    _scoreProgressBar(
                      label: 'Kecocokan Konteks Pengalaman',
                      pct: rec.semanticMatchPercentage,
                      color: TalentaTheme.skyPrimary,
                    ),
                    const Divider(height: 22),

                    Text(
                      '✅ Keahlian yang Sudah Anda Miliki (${rec.matchedSkills.length}):',
                      style: const TextStyle(
                        fontSize: 11.5,
                        fontWeight: FontWeight.w700,
                        color: TalentaTheme.emeraldMatch,
                      ),
                    ),
                    const SizedBox(height: 6),
                    Wrap(
                      spacing: 6,
                      runSpacing: 6,
                      children: rec.matchedSkills
                          .map(
                            (s) => Container(
                              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                              decoration: BoxDecoration(
                                color: TalentaTheme.emeraldBg,
                                borderRadius: BorderRadius.circular(6),
                                border: Border.all(color: TalentaTheme.emeraldBorder),
                              ),
                              child: Text(
                                '✓ $s',
                                style: const TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w600,
                                  color: TalentaTheme.emeraldMatch,
                                ),
                              ),
                            ),
                          )
                          .toList(),
                    ),
                    const SizedBox(height: 12),

                    Text(
                      '🎯 Keahlian yang Perlu Dipelajari (${rec.missingSkills.length}):',
                      style: const TextStyle(
                        fontSize: 11.5,
                        fontWeight: FontWeight.w700,
                        color: TalentaTheme.roseGap,
                      ),
                    ),
                    const SizedBox(height: 6),
                    rec.missingSkills.isEmpty
                        ? const Text(
                            'Semua keahlian wajib sudah Anda kuasai!',
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w600,
                              color: TalentaTheme.emeraldMatch,
                            ),
                          )
                        : Wrap(
                            spacing: 6,
                            runSpacing: 6,
                            children: rec.missingSkills
                                .map(
                                  (s) => InkWell(
                                    onTap: () {
                                      _catalogSearchCtrl.text = s;
                                      setState(() {
                                        _exploreSubTab = 0;
                                        _selectedIndex = 2;
                                      });
                                    },
                                    child: Container(
                                      padding: const EdgeInsets.symmetric(
                                        horizontal: 8,
                                        vertical: 4,
                                      ),
                                      decoration: BoxDecoration(
                                        color: TalentaTheme.roseBg,
                                        borderRadius: BorderRadius.circular(6),
                                        border: Border.all(color: TalentaTheme.roseBorder),
                                      ),
                                      child: Text(
                                        '+ Pelajari $s →',
                                        style: const TextStyle(
                                          fontSize: 11,
                                          fontWeight: FontWeight.w700,
                                          color: TalentaTheme.roseGap,
                                        ),
                                      ),
                                    ),
                                  ),
                                )
                                .toList(),
                          ),

                    if (isTop) ...[
                      const SizedBox(height: 10),
                      InkWell(
                        onTap: () => setState(() => _showAiFormula = !_showAiFormula),
                        child: Row(
                          children: [
                            const Icon(
                              Icons.calculate_outlined,
                              size: 15,
                              color: TalentaTheme.skyPrimary,
                            ),
                            const SizedBox(width: 6),
                            const Expanded(
                              child: Text(
                                'Lihat Cara AI Menghitung Skor Ini',
                                style: TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w700,
                                  color: TalentaTheme.skyPrimary,
                                ),
                              ),
                            ),
                            Icon(
                              _showAiFormula ? Icons.expand_less : Icons.expand_more,
                              size: 18,
                              color: TalentaTheme.skyPrimary,
                            ),
                          ],
                        ),
                      ),
                      if (_showAiFormula)
                        Container(
                          margin: const EdgeInsets.only(top: 8),
                          padding: const EdgeInsets.all(10),
                          decoration: BoxDecoration(
                            color: TalentaTheme.slateNavy,
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: Text(
                            'Rumus Hybrid AI:\n'
                            'Skor = (${_alphaWeight.toStringAsFixed(2)} × ${rec.lexicalMatchPercentage}% Skill Wajib) + '
                            '(${(1 - _alphaWeight).toStringAsFixed(2)} × ${rec.semanticMatchPercentage}% Pengalaman) = '
                            '${rec.overallMatchPercentage}%',
                            style: const TextStyle(
                              color: TalentaTheme.skyAccent,
                              fontSize: 11,
                              fontFamily: 'monospace',
                            ),
                          ),
                        ),
                    ],
                  ],
                ),
              ),
            );
          }),

          if (topRole != null) ...[
            CompetencyRadarWidget(
              userSkills: result.extractedSkills,
              targetRoleSkills: [...topRole.matchedSkills, ...topRole.missingSkills],
              targetRoleTitle: topRole.roleTitle,
            ),
            const SizedBox(height: 12),
          ],

          TalentaTheme.buildCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Rekomendasi Kursus Penutup Kekurangan Skill',
                  style: TextStyle(
                    fontWeight: FontWeight.w800,
                    fontSize: 14,
                    color: TalentaTheme.slateNavy,
                  ),
                ),
                const SizedBox(height: 4),
                const Text(
                  'Klik pada kursus di bawah untuk mulai belajar gratis:',
                  style: TextStyle(fontSize: 11, color: TalentaTheme.slate500),
                ),
                const SizedBox(height: 12),
                ...result.recommendedCourses.map((crs) => _courseTile(crs)),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _scoreProgressBar({
    required String label,
    required double pct,
    required Color color,
  }) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(label, style: const TextStyle(fontSize: 11, color: TalentaTheme.slate600)),
            Text(
              '$pct%',
              style: TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: color),
            ),
          ],
        ),
        const SizedBox(height: 4),
        ClipRRect(
          borderRadius: BorderRadius.circular(6),
          child: LinearProgressIndicator(
            value: (pct / 100).clamp(0.0, 1.0),
            minHeight: 6,
            backgroundColor: TalentaTheme.slate100,
            valueColor: AlwaysStoppedAnimation<Color>(color),
          ),
        ),
      ],
    );
  }

  Widget _courseTile(CourseModel crs) {
    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: TalentaTheme.alabasterBg,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: TalentaTheme.slate200),
      ),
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
                  'Fokus: ${crs.targetSkill}',
                  style: const TextStyle(
                    fontSize: 10,
                    fontWeight: FontWeight.w700,
                    color: TalentaTheme.skyPrimary,
                  ),
                ),
              ),
              Text(
                '${crs.platform} • ${crs.durationHours} Jam',
                style: const TextStyle(fontSize: 10.5, color: TalentaTheme.slate500),
              ),
            ],
          ),
          const SizedBox(height: 6),
          Text(
            crs.title,
            style: const TextStyle(
              fontWeight: FontWeight.w700,
              fontSize: 12.5,
              color: TalentaTheme.slateNavy,
            ),
          ),
          const SizedBox(height: 8),
          Align(
            alignment: Alignment.centerRight,
            child: InkWell(
              onTap: () async {
                final uri = Uri.tryParse(crs.courseUrl);
                if (uri != null) {
                  await launchUrl(uri, mode: LaunchMode.externalApplication);
                }
              },
              child: const Text(
                'Mulai Belajar Gratis ↗',
                style: TextStyle(
                  fontSize: 11.5,
                  fontWeight: FontWeight.w700,
                  color: TalentaTheme.skyPrimary,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  // ===========================================================================
  // TAB 3: EKSPLORASI KATALOG KURSUS & 16 JALUR KARIER (SEGMENTED TOGGLE)
  // ===========================================================================
  Widget _buildCatalogTab() {
    final q = _catalogSearchCtrl.text.trim().toLowerCase();
    final filteredCourses = _courses.where((c) {
      if (q.isEmpty) return true;
      return c.title.toLowerCase().contains(q) ||
          c.targetSkill.toLowerCase().contains(q) ||
          c.platform.toLowerCase().contains(q);
    }).toList();

    final filteredRoles = _roles.where((r) {
      if (q.isEmpty) return true;
      return r.title.toLowerCase().contains(q) ||
          r.division.toLowerCase().contains(q) ||
          r.requiredSkills.any((s) => s.toLowerCase().contains(q));
    }).toList();

    return RefreshIndicator(
      onRefresh: _loadInitialData,
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const Text(
              'Eksplorasi Kursus & Jalur Karier',
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w800,
                color: TalentaTheme.slateNavy,
              ),
            ),
            const SizedBox(height: 10),

            // Segmented Toggle: Kursus vs Jalur Karier
            Container(
              padding: const EdgeInsets.all(4),
              decoration: BoxDecoration(
                color: TalentaTheme.slate100,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: TalentaTheme.slate200),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: GestureDetector(
                      onTap: () => setState(() => _exploreSubTab = 0),
                      child: Container(
                        padding: const EdgeInsets.symmetric(vertical: 9),
                        decoration: BoxDecoration(
                          color: _exploreSubTab == 0
                              ? TalentaTheme.skyPrimary
                              : Colors.transparent,
                          borderRadius: BorderRadius.circular(9),
                        ),
                        alignment: Alignment.center,
                        child: Text(
                          'Katalog Kursus (${_courses.length})',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                            color: _exploreSubTab == 0
                                ? Colors.white
                                : TalentaTheme.slate600,
                          ),
                        ),
                      ),
                    ),
                  ),
                  Expanded(
                    child: GestureDetector(
                      onTap: () => setState(() => _exploreSubTab = 1),
                      child: Container(
                        padding: const EdgeInsets.symmetric(vertical: 9),
                        decoration: BoxDecoration(
                          color: _exploreSubTab == 1
                              ? TalentaTheme.skyPrimary
                              : Colors.transparent,
                          borderRadius: BorderRadius.circular(9),
                        ),
                        alignment: Alignment.center,
                        child: Text(
                          'Jalur Karier (${_roles.length})',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                            color: _exploreSubTab == 1
                                ? Colors.white
                                : TalentaTheme.slate600,
                          ),
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 12),

            TextField(
              controller: _catalogSearchCtrl,
              onChanged: (_) => setState(() {}),
              style: const TextStyle(fontSize: 12.5),
              decoration: InputDecoration(
                hintText: _exploreSubTab == 0
                    ? 'Cari nama kursus atau skill (misal: Python, Docker)...'
                    : 'Cari nama karier, divisi, atau syarat skill...',
                prefixIcon: const Icon(Icons.search, size: 18),
                suffixIcon: _catalogSearchCtrl.text.isNotEmpty
                    ? IconButton(
                        icon: const Icon(Icons.clear, size: 16),
                        onPressed: () {
                          _catalogSearchCtrl.clear();
                          setState(() {});
                        },
                      )
                    : null,
              ),
            ),
            const SizedBox(height: 12),

            if (_exploreSubTab == 0)
              ...filteredCourses.map((c) => _courseTile(c))
            else
              ...filteredRoles.map(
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
                                role.division,
                                style: const TextStyle(
                                  fontSize: 10,
                                  fontWeight: FontWeight.w700,
                                  color: TalentaTheme.skyPrimary,
                                ),
                              ),
                            ),
                            Text(
                              role.careerLevel,
                              style: const TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w600,
                                color: TalentaTheme.slate500,
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 6),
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
                        Text(
                          'Keahlian Wajib (${role.requiredSkills.length} Skill):',
                          style: const TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w700,
                            color: TalentaTheme.slate700,
                          ),
                        ),
                        const SizedBox(height: 6),
                        Wrap(
                          spacing: 6,
                          runSpacing: 6,
                          children: role.requiredSkills
                              .map(
                                (s) => Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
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
  // TAB 4: RIWAYAT ANALISIS SAYA (PULL-TO-REFRESH & DELETE)
  // ===========================================================================
  Widget _buildHistoryTab() {
    return RefreshIndicator(
      onRefresh: _loadInitialData,
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Riwayat Analisis Karier Saya',
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w800,
                    color: TalentaTheme.slateNavy,
                  ),
                ),
                IconButton(
                  onPressed: _loadInitialData,
                  icon: const Icon(Icons.refresh_rounded, size: 20),
                ),
              ],
            ),
            const SizedBox(height: 8),
            if (_history.isEmpty)
              TalentaTheme.buildCard(
                padding: const EdgeInsets.all(24),
                child: const Text(
                  'Belum ada riwayat analisis yang tersimpan. Silakan jalankan analisis CV pada tab Beranda.',
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: 12, color: TalentaTheme.slate500),
                ),
              )
            else
              ..._history.map(
                (item) => Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: TalentaTheme.buildCard(
                    padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 4),
                    child: ListTile(
                      title: Text(
                        '${item.candidateName} → ${item.topRoleTitle}',
                        style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13),
                      ),
                      subtitle: Text(
                        'Skill: ${item.extractedSkills.join(", ")}\nKurang: ${item.missingSkills.isEmpty ? "Zero Gap" : item.missingSkills.join(", ")}',
                        style: const TextStyle(fontSize: 11, color: TalentaTheme.slate500),
                      ),
                      trailing: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                            decoration: BoxDecoration(
                              color: TalentaTheme.emeraldBg,
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Text(
                              '${item.overallMatchScore}%',
                              style: const TextStyle(
                                fontWeight: FontWeight.w800,
                                fontSize: 12,
                                color: TalentaTheme.emeraldMatch,
                              ),
                            ),
                          ),
                          IconButton(
                            onPressed: () => _confirmDeleteHistory(item),
                            icon: const Icon(
                              Icons.delete_outline,
                              size: 18,
                              color: TalentaTheme.roseGap,
                            ),
                          ),
                        ],
                      ),
                      onTap: () {
                        setState(() {
                          _candidateName = item.candidateName;
                          _editableSkills = List.from(item.extractedSkills);
                        });
                        _runSkillsAnalysis(jumpToResults: true);
                      },
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _build3StepTracker({required int activeStep}) {
    Widget stepPill(int num, String label) {
      final isDoneOrActive = num <= activeStep;
      return Expanded(
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 6),
          decoration: BoxDecoration(
            color: isDoneOrActive ? TalentaTheme.skyLight : Colors.white,
            borderRadius: BorderRadius.circular(10),
            border: Border.all(
              color: isDoneOrActive ? TalentaTheme.skyPrimary : TalentaTheme.slate200,
            ),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              CircleAvatar(
                radius: 9,
                backgroundColor:
                    isDoneOrActive ? TalentaTheme.skyPrimary : TalentaTheme.slate400,
                child: Text(
                  '$num',
                  style: const TextStyle(
                    fontSize: 10,
                    fontWeight: FontWeight.bold,
                    color: Colors.white,
                  ),
                ),
              ),
              const SizedBox(width: 5),
              Flexible(
                child: Text(
                  label,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 10.5,
                    fontWeight: FontWeight.w700,
                    color: isDoneOrActive ? TalentaTheme.slateNavy : TalentaTheme.slate500,
                  ),
                ),
              ),
            ],
          ),
        ),
      );
    }

    return Row(
      children: [
        stepPill(1, 'Pilih CV'),
        const SizedBox(width: 6),
        stepPill(2, 'Cek Skill'),
        const SizedBox(width: 6),
        stepPill(3, 'Hasil Karier'),
      ],
    );
  }
}
