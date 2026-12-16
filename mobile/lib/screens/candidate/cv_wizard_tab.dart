import 'package:flutter/material.dart';
import '../../core/theme.dart';
import 'candidate_shared_widgets.dart';
import 'cv_wizard_cards.dart';

class CvWizardTab extends StatelessWidget {
  final String candidateName;
  final String? selectedFileName;
  final int? selectedFileSizeKb;
  final List<String> editableSkills;
  final double alphaWeight;
  final bool isAnalyzing;
  final bool isScannedWarn;
  final String? noticeMessage;
  final String? errorMessage;
  final TextEditingController newSkillCtrl;
  final List<Map<String, dynamic>> demoPresets;
  final VoidCallback onDismissError;
  final VoidCallback onRetryAnalyze;
  final void Function(Map<String, dynamic> preset) onSelectPreset;
  final VoidCallback onPickPdf;
  final void Function(String skill) onRemoveSkill;
  final VoidCallback onAddManualSkill;
  final void Function(double value) onAlphaChanged;
  final VoidCallback onRunAnalysis;

  const CvWizardTab({
    super.key,
    required this.candidateName,
    required this.selectedFileName,
    required this.selectedFileSizeKb,
    required this.editableSkills,
    required this.alphaWeight,
    required this.isAnalyzing,
    required this.isScannedWarn,
    required this.noticeMessage,
    required this.errorMessage,
    required this.newSkillCtrl,
    required this.demoPresets,
    required this.onDismissError,
    required this.onRetryAnalyze,
    required this.onSelectPreset,
    required this.onPickPdf,
    required this.onRemoveSkill,
    required this.onAddManualSkill,
    required this.onAlphaChanged,
    required this.onRunAnalysis,
  });

  @override
  Widget build(BuildContext context) {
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
          const StepTrackerBanner(activeStep: 2),
          const SizedBox(height: 14),

          if (errorMessage != null) ...[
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
                          errorMessage!,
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
                        onPressed: onDismissError,
                        child: const Text('Tutup', style: TextStyle(fontSize: 11.5)),
                      ),
                      if (editableSkills.isNotEmpty) ...[
                        const SizedBox(width: 6),
                        ElevatedButton.icon(
                          onPressed: isAnalyzing ? null : onRetryAnalyze,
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

          if (noticeMessage != null) ...[
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
              decoration: BoxDecoration(
                color: isScannedWarn ? TalentaTheme.amberBg : TalentaTheme.skyLight,
                borderRadius: BorderRadius.circular(10),
                border: Border.all(
                  color: isScannedWarn
                      ? TalentaTheme.amberBorder
                      : TalentaTheme.skyPrimary.withAlpha(60),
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
                      noticeMessage!,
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
                  children: demoPresets.map((preset) {
                    final isSelected = candidateName == preset['name'];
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
                      onSelected: (_) => onSelectPreset(preset),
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
                  selectedFileName ?? 'Unggah Berkas CV PDF Anda',
                  textAlign: TextAlign.center,
                  style: const TextStyle(
                    fontWeight: FontWeight.w700,
                    fontSize: 13.5,
                    color: TalentaTheme.slateNavy,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  selectedFileSizeKb != null
                      ? '$selectedFileSizeKb KB • Berkas siap dianalisis'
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
                  onPressed: isAnalyzing ? null : onPickPdf,
                  icon: const Icon(Icons.folder_open_rounded, size: 16),
                  label: Text(
                    selectedFileName != null ? 'Ganti File CV PDF' : 'Pilih File CV PDF dari HP',
                    style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),

          // Card 3: Interactive Skill Chips Editor
          CvSkillEditorCard(
            editableSkills: editableSkills,
            newSkillCtrl: newSkillCtrl,
            onRemoveSkill: onRemoveSkill,
            onAddManualSkill: onAddManualSkill,
          ),
          const SizedBox(height: 12),

          // Card 4: Career Matching Style
          CvMatchingStyleCard(
            alphaWeight: alphaWeight,
            onAlphaChanged: onAlphaChanged,
          ),
          const SizedBox(height: 16),

          SizedBox(
            height: 48,
            child: ElevatedButton.icon(
              onPressed: isAnalyzing ? null : onRunAnalysis,
              icon: isAnalyzing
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
}
