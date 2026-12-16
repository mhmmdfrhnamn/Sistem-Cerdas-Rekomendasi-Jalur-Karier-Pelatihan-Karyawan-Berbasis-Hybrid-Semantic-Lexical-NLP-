import 'package:flutter/material.dart';
import '../../core/theme.dart';

/// Kartu editor skill interaktif (chip + input tambah manual).
class CvSkillEditorCard extends StatelessWidget {
  final List<String> editableSkills;
  final TextEditingController newSkillCtrl;
  final void Function(String skill) onRemoveSkill;
  final VoidCallback onAddManualSkill;

  const CvSkillEditorCard({
    super.key,
    required this.editableSkills,
    required this.newSkillCtrl,
    required this.onRemoveSkill,
    required this.onAddManualSkill,
  });

  @override
  Widget build(BuildContext context) {
    return TalentaTheme.buildCard(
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
                  '${editableSkills.length} Skill Aktif',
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
          if (editableSkills.isEmpty)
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
              children: editableSkills.map((skill) {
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
                  onDeleted: () => onRemoveSkill(skill),
                );
              }).toList(),
            ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: TextField(
                  controller: newSkillCtrl,
                  style: const TextStyle(fontSize: 12.5),
                  onSubmitted: (_) => onAddManualSkill(),
                  decoration: const InputDecoration(
                    hintText: '+ Ketik skill baru (misal: Redis, Flutter)...',
                  ),
                ),
              ),
              const SizedBox(width: 8),
              ElevatedButton(
                onPressed: onAddManualSkill,
                child: const Text('Tambah'),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

/// Kartu pemilih gaya pencocokan karier (bobot alpha lexical vs semantic).
class CvMatchingStyleCard extends StatelessWidget {
  final double alphaWeight;
  final void Function(double value) onAlphaChanged;

  const CvMatchingStyleCard({
    super.key,
    required this.alphaWeight,
    required this.onAlphaChanged,
  });

  Widget _matchingModeTile({
    required String title,
    required String subtitle,
    required double value,
    required bool isSelected,
  }) {
    return InkWell(
      onTap: () => onAlphaChanged(value),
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

  @override
  Widget build(BuildContext context) {
    return TalentaTheme.buildCard(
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
            isSelected: alphaWeight <= 0.45,
          ),
          const SizedBox(height: 8),
          _matchingModeTile(
            title: 'Seimbang (Disarankan)',
            subtitle: 'Kombinasi ideal antara daftar skill wajib (60%) & pengalaman (40%)',
            value: 0.60,
            isSelected: alphaWeight > 0.45 && alphaWeight < 0.75,
          ),
          const SizedBox(height: 8),
          _matchingModeTile(
            title: 'Syarat Teknis Ketat',
            subtitle: 'Mengutamakan kelengkapan seluruh skill teknis wajib di atas kertas',
            value: 0.85,
            isSelected: alphaWeight >= 0.75,
          ),
        ],
      ),
    );
  }
}
