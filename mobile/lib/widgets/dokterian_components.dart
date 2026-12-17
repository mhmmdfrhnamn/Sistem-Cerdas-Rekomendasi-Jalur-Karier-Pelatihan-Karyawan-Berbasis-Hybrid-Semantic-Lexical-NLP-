import 'package:flutter/material.dart';
import '../core/theme.dart';

/// Dokterian-style Greeting Header ("Halo," / "Hi <Name>" + circular avatar)
/// styled with TALENTA Forest Green & Lime palette.
class DokterianGreetingHeader extends StatelessWidget {
  final String greeting;
  final String displayName;
  final String? roleBadge;
  final VoidCallback onProfileTap;
  final VoidCallback onLogoutTap;
  final VoidCallback? onRefreshTap;

  const DokterianGreetingHeader({
    super.key,
    this.greeting = 'Halo,',
    required this.displayName,
    this.roleBadge,
    required this.onProfileTap,
    required this.onLogoutTap,
    this.onRefreshTap,
  });

  String _initials(String name) {
    final parts = name.trim().split(RegExp(r'\s+')).where((e) => e.isNotEmpty).toList();
    if (parts.isEmpty) return 'T';
    if (parts.length == 1) return parts.first.substring(0, 1).toUpperCase();
    return '${parts.first[0]}${parts[1][0]}'.toUpperCase();
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      color: Colors.white,
      padding: const EdgeInsets.fromLTRB(20, 14, 16, 10),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Row(
                  children: [
                    Text(
                      greeting,
                      style: const TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w500,
                        color: TalentaTheme.textMuted,
                      ),
                    ),
                    if (roleBadge != null) ...[
                      const SizedBox(width: 8),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(
                          color: TalentaTheme.softTint,
                          borderRadius: BorderRadius.circular(100),
                        ),
                        child: Text(
                          roleBadge!,
                          style: const TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.w800,
                            color: TalentaTheme.forestMedium,
                          ),
                        ),
                      ),
                    ],
                  ],
                ),
                const SizedBox(height: 3),
                Text(
                  'Hi $displayName',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.w800,
                    color: TalentaTheme.forestDark,
                    letterSpacing: -0.3,
                  ),
                ),
              ],
            ),
          ),
          if (onRefreshTap != null)
            IconButton(
              onPressed: onRefreshTap,
              tooltip: 'Muat Ulang Data',
              icon: const Icon(
                Icons.refresh_rounded,
                color: TalentaTheme.textMuted,
                size: 21,
              ),
            ),
          IconButton(
            onPressed: onLogoutTap,
            tooltip: 'Keluar / Ganti Akun',
            icon: const Icon(
              Icons.logout_rounded,
              color: TalentaTheme.textMuted,
              size: 20,
            ),
          ),
          const SizedBox(width: 4),
          InkWell(
            onTap: onProfileTap,
            borderRadius: BorderRadius.circular(100),
            child: Tooltip(
              message: 'Profil & Ganti Sandi',
              child: Container(
                width: 46,
                height: 46,
                decoration: BoxDecoration(
                  color: TalentaTheme.forestMedium,
                  shape: BoxShape.circle,
                  border: Border.all(
                    color: TalentaTheme.limeAccent,
                    width: 2,
                  ),
                ),
                alignment: Alignment.center,
                child: Text(
                  _initials(displayName),
                  style: const TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w800,
                    color: TalentaTheme.limeAccent,
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// Dokterian-style Solid Accent Featured Card (modeled after Figma node 1:297)
class DokterianFeaturedCard extends StatelessWidget {
  final IconData leadingIcon;
  final String title;
  final String subtitle;
  final IconData metaLeftIcon;
  final String metaLeftText;
  final IconData metaRightIcon;
  final String metaRightText;
  final VoidCallback? onTap;

  const DokterianFeaturedCard({
    super.key,
    required this.leadingIcon,
    required this.title,
    required this.subtitle,
    required this.metaLeftIcon,
    required this.metaLeftText,
    required this.metaRightIcon,
    required this.metaRightText,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(14),
      child: TalentaTheme.buildHeroBanner(
        padding: const EdgeInsets.all(20),
        radius: 14,
        child: Column(
          children: [
            Row(
              children: [
                Container(
                  width: 48,
                  height: 48,
                  decoration: BoxDecoration(
                    color: Colors.white.withAlpha(28),
                    shape: BoxShape.circle,
                  ),
                  child: Icon(
                    leadingIcon,
                    color: TalentaTheme.limeAccent,
                    size: 24,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        title,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w800,
                          color: Colors.white,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        subtitle,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontSize: 13,
                          color: Colors.white.withAlpha(200),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 8),
                Icon(
                  Icons.chevron_right_rounded,
                  color: Colors.white.withAlpha(220),
                  size: 24,
                ),
              ],
            ),
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 14),
              child: Divider(
                height: 1,
                color: Colors.white.withAlpha(38),
              ),
            ),
            Row(
              children: [
                Expanded(
                  child: Row(
                    children: [
                      Icon(metaLeftIcon, size: 15, color: TalentaTheme.limeAccent),
                      const SizedBox(width: 7),
                      Expanded(
                        child: Text(
                          metaLeftText,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w500,
                            color: Colors.white,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Row(
                    children: [
                      Icon(metaRightIcon, size: 15, color: TalentaTheme.limeAccent),
                      const SizedBox(width: 7),
                      Expanded(
                        child: Text(
                          metaRightText,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w500,
                            color: Colors.white,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class QuickActionItem {
  final IconData icon;
  final String label;
  final VoidCallback onTap;

  const QuickActionItem({
    required this.icon,
    required this.label,
    required this.onTap,
  });
}

/// Dokterian-style 4-Circle Quick Action Row (modeled after Figma node 1:586)
class DokterianQuickActionRow extends StatelessWidget {
  final List<QuickActionItem> items;

  const DokterianQuickActionRow({
    super.key,
    required this.items,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      crossAxisAlignment: CrossAxisAlignment.start,
      children: items.map((item) {
        return Expanded(
          child: InkWell(
            onTap: item.onTap,
            borderRadius: BorderRadius.circular(16),
            child: Padding(
              padding: const EdgeInsets.symmetric(vertical: 4),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Container(
                    width: 60,
                    height: 60,
                    decoration: const BoxDecoration(
                      color: TalentaTheme.softSurface,
                      shape: BoxShape.circle,
                    ),
                    child: Icon(
                      item.icon,
                      color: TalentaTheme.forestMedium,
                      size: 24,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    item.label,
                    textAlign: TextAlign.center,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w500,
                      color: TalentaTheme.textMuted,
                    ),
                  ),
                ],
              ),
            ),
          ),
        );
      }).toList(),
    );
  }
}

/// Dokterian-style Horizontal Pill Tab Switcher (modeled after Figma Schedule 3:339)
class DokterianPillTabs extends StatelessWidget {
  final List<String> labels;
  final int selectedIndex;
  final ValueChanged<int> onChanged;

  const DokterianPillTabs({
    super.key,
    required this.labels,
    required this.selectedIndex,
    required this.onChanged,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      children: List.generate(labels.length, (i) {
        final active = i == selectedIndex;
        return Expanded(
          child: Padding(
            padding: EdgeInsets.only(right: i < labels.length - 1 ? 10 : 0),
            child: InkWell(
              onTap: () => onChanged(i),
              borderRadius: BorderRadius.circular(100),
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 180),
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 13),
                decoration: BoxDecoration(
                  color: active ? TalentaTheme.softTint : TalentaTheme.softSurface,
                  borderRadius: BorderRadius.circular(100),
                ),
                alignment: Alignment.center,
                child: Text(
                  labels[i],
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: active ? 13 : 12,
                    fontWeight: active ? FontWeight.w700 : FontWeight.w500,
                    color: active ? TalentaTheme.forestMedium : TalentaTheme.textMuted,
                  ),
                ),
              ),
            ),
          ),
        );
      }),
    );
  }
}

/// Dokterian-style Soft Tinted Pill CTA Button (modeled after Figma "Detail" 3:221)
class DokterianSoftPillButton extends StatelessWidget {
  final String label;
  final VoidCallback? onPressed;
  final IconData? icon;
  final Color? backgroundColor;
  final Color? textColor;

  const DokterianSoftPillButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.icon,
    this.backgroundColor,
    this.textColor,
  });

  @override
  Widget build(BuildContext context) {
    final bg = backgroundColor ?? TalentaTheme.softTint;
    final fg = textColor ?? TalentaTheme.forestMedium;
    return Material(
      color: bg,
      borderRadius: BorderRadius.circular(100),
      child: InkWell(
        onTap: onPressed,
        borderRadius: BorderRadius.circular(100),
        child: Container(
          width: double.infinity,
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
          alignment: Alignment.center,
          child: Row(
            mainAxisSize: MainAxisSize.min,
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              if (icon != null) ...[
                Icon(icon, size: 16, color: fg),
                const SizedBox(width: 6),
              ],
              Text(
                label,
                style: TextStyle(
                  fontSize: 13.5,
                  fontWeight: FontWeight.w700,
                  color: fg,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class DokterianNavItem {
  final IconData icon;
  final IconData activeIcon;
  final String label;

  const DokterianNavItem({
    required this.icon,
    required this.activeIcon,
    required this.label,
  });
}

/// Dokterian-style Clean White Bottom Navigation Bar with Pill-Active Indicator
/// (modeled after Figma node 1:377)
class DokterianBottomNavBar extends StatelessWidget {
  final int selectedIndex;
  final List<DokterianNavItem> items;
  final ValueChanged<int> onDestinationSelected;

  const DokterianBottomNavBar({
    super.key,
    required this.selectedIndex,
    required this.items,
    required this.onDestinationSelected,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: const BoxDecoration(
        color: Colors.white,
        border: Border(
          top: BorderSide(color: TalentaTheme.dividerSoft, width: 1),
        ),
      ),
      child: SafeArea(
        top: false,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: List.generate(items.length, (i) {
              final item = items[i];
              final isSelected = i == selectedIndex;
              return Flexible(
                flex: isSelected ? 2 : 1,
                child: InkWell(
                  onTap: () => onDestinationSelected(i),
                  borderRadius: BorderRadius.circular(12),
                  child: AnimatedContainer(
                    duration: const Duration(milliseconds: 200),
                    curve: Curves.easeOutCubic,
                    padding: EdgeInsets.symmetric(
                      horizontal: isSelected ? 12 : 8,
                      vertical: 10,
                    ),
                    decoration: BoxDecoration(
                      color: isSelected ? TalentaTheme.softTint : Colors.transparent,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(
                          isSelected ? item.activeIcon : item.icon,
                          size: 22,
                          color: isSelected
                              ? TalentaTheme.forestMedium
                              : TalentaTheme.textMuted,
                        ),
                        if (isSelected) ...[
                          const SizedBox(width: 7),
                          Flexible(
                            child: Text(
                              item.label,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(
                                fontSize: 12.5,
                                fontWeight: FontWeight.w800,
                                color: TalentaTheme.forestMedium,
                              ),
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                ),
              );
            }),
          ),
        ),
      ),
    );
  }
}

/// Dokterian-style Section Header (Title + optional subtitle + optional trailing action/badge)
class DokterianSectionHeader extends StatelessWidget {
  final String title;
  final String? subtitle;
  final Widget? trailing;

  const DokterianSectionHeader({
    super.key,
    required this.title,
    this.subtitle,
    this.trailing,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      crossAxisAlignment: CrossAxisAlignment.center,
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                title,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(
                  fontSize: 15.5,
                  fontWeight: FontWeight.w800,
                  color: TalentaTheme.forestDark,
                ),
              ),
              if (subtitle != null) ...[
                const SizedBox(height: 2),
                Text(
                  subtitle!,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontSize: 11.5,
                    color: TalentaTheme.textMuted,
                  ),
                ),
              ],
            ],
          ),
        ),
        if (trailing != null) ...[
          const SizedBox(width: 10),
          trailing!,
        ],
      ],
    );
  }
}

/// Dokterian-style Skeleton Card Placeholder untuk loading state yang halus
class DokterianSkeletonCard extends StatelessWidget {
  final bool showButton;

  const DokterianSkeletonCard({super.key, this.showButton = true});

  Widget _bar({double? width, double height = 12, double radius = 8}) {
    return Container(
      width: width,
      height: height,
      decoration: BoxDecoration(
        color: TalentaTheme.softSurface,
        borderRadius: BorderRadius.circular(radius),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: TalentaTheme.buildCard(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 18),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  width: 46,
                  height: 46,
                  decoration: const BoxDecoration(
                    color: TalentaTheme.softSurface,
                    shape: BoxShape.circle,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      _bar(width: 160, height: 14),
                      const SizedBox(height: 8),
                      _bar(width: 110, height: 11),
                    ],
                  ),
                ),
              ],
            ),
            const Padding(
              padding: EdgeInsets.symmetric(vertical: 14),
              child: Divider(height: 1, color: TalentaTheme.dividerSoft),
            ),
            Row(
              children: [
                Expanded(child: _bar(height: 11)),
                const SizedBox(width: 16),
                Expanded(child: _bar(height: 11)),
              ],
            ),
            if (showButton) ...[
              const SizedBox(height: 14),
              _bar(width: double.infinity, height: 38, radius: 100),
            ],
          ],
        ),
      ),
    );
  }
}

/// Daftar Skeleton Placeholder (pengganti CircularProgressIndicator layar penuh)
class DokterianLoadingList extends StatelessWidget {
  final int itemCount;

  const DokterianLoadingList({super.key, this.itemCount = 3});

  @override
  Widget build(BuildContext context) {
    return ListView.builder(
      padding: const EdgeInsets.fromLTRB(20, 10, 20, 28),
      itemCount: itemCount,
      itemBuilder: (_, __) => const DokterianSkeletonCard(),
    );
  }
}
