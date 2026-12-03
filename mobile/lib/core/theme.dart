import 'dart:math' as math;
import 'package:flutter/material.dart';

/// Unified Spark Admin v1.0.0 Design System for TALENTA Mobile Flutter
/// 100% Synchronized with Web React (Forest Green #051C12, Forest Mid #072F1F,
/// Electric Lime #B4F105, Warm Sage Canvas #F4F6F5).
/// Compatible across Flutter 3.16 - 3.33+ (no CardTheme/CardThemeData mismatch, uses withAlpha).
class TalentaTheme {
  // === Spark Admin Core Palette ===
  static const Color forestDark = Color(0xFF051C12);
  static const Color forestMedium = Color(0xFF072F1F);
  static const Color forestLight = Color(0xFF1A3E30);
  static const Color limeAccent = Color(0xFFB4F105);
  static const Color limeHover = Color(0xFFC1F824);
  static const Color sagePromo = Color(0xFFE2E8DF);
  static const Color canvasBg = Color(0xFFF4F6F5);

  static const Color textMain = Color(0xFF0B130F);
  static const Color textMuted = Color(0xFF6C7E75);
  static const Color sidebarMuted = Color(0xFF879A91);
  static const Color borderLight = Color(0xFFE9EFEF);

  static const Color sysGreen = Color(0xFF22C55E);
  static const Color sysGreenDark = Color(0xFF15803D);
  static const Color sysGreenBg = Color(0xFFDCFCE7);
  static const Color sysGreenBorder = Color(0xFFBBF7D0);

  static const Color sysRed = Color(0xFFEF4444);
  static const Color sysRedDark = Color(0xFFDC2626);
  static const Color sysRedBg = Color(0xFFFEE2E2);
  static const Color sysRedBorder = Color(0xFFFECACA);

  static const Color sysOrange = Color(0xFFF97316);
  static const Color sysOrangeDark = Color(0xFFC2410C);
  static const Color sysOrangeBg = Color(0xFFFFEDD5);
  static const Color sysOrangeBorder = Color(0xFFFED7AA);

  // === Semantic Token Aliases (Keep all existing screens unified on Spark Admin) ===
  static const Color slateNavy = forestDark;
  static const Color slate800 = forestLight;
  static const Color slate700 = textMain;
  static const Color slate600 = textMuted;
  static const Color slate500 = textMuted;
  static const Color slate400 = sidebarMuted;
  static const Color slate200 = borderLight;
  static const Color slate100 = canvasBg;
  static const Color alabasterBg = canvasBg;

  static const Color skyPrimary = forestMedium;
  static const Color skyLight = sagePromo;
  static const Color skyAccent = limeAccent;

  static const Color emeraldMatch = sysGreenDark;
  static const Color emeraldBg = sysGreenBg;
  static const Color emeraldBorder = sysGreenBorder;

  static const Color roseGap = sysRedDark;
  static const Color roseBg = sysRedBg;
  static const Color roseBorder = sysRedBorder;

  static const Color amberWarn = sysOrangeDark;
  static const Color amberBg = sysOrangeBg;
  static const Color amberBorder = sysOrangeBorder;

  static const Color purpleAdmin = forestMedium;
  static const Color purpleBg = sagePromo;

  static RoundedRectangleBorder cardShape({
    Color borderColor = borderLight,
    double borderWidth = 1.0,
    double radius = 20.0,
  }) {
    return RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(radius),
      side: BorderSide(color: borderColor, width: borderWidth),
    );
  }

  /// Spark Card Helper (20px-24px radius, crisp #E9EFEF hairline, subtle editorial depth)
  static Widget buildCard({
    required Widget child,
    EdgeInsetsGeometry padding = const EdgeInsets.all(16),
    EdgeInsetsGeometry? margin,
    Color borderColor = borderLight,
    double borderWidth = 1.0,
    double radius = 20.0,
    Color color = Colors.white,
  }) {
    return Container(
      margin: margin ?? EdgeInsets.zero,
      decoration: BoxDecoration(
        color: color,
        borderRadius: BorderRadius.circular(radius),
        border: Border.all(color: borderColor, width: borderWidth),
        boxShadow: const [
          BoxShadow(
            color: Color(0x0A0B130F),
            blurRadius: 24,
            offset: Offset(0, 8),
          ),
        ],
      ),
      child: Padding(
        padding: padding,
        child: child,
      ),
    );
  }

  /// Signature Spark Admin Dark Forest Hero Banner with oversized 6-pointed Lime Asterisk
  static Widget buildHeroBanner({
    required Widget child,
    EdgeInsetsGeometry padding = const EdgeInsets.all(18),
    double radius = 22.0,
  }) {
    return Container(
      decoration: BoxDecoration(
        color: forestMedium,
        borderRadius: BorderRadius.circular(radius),
        boxShadow: const [
          BoxShadow(
            color: Color(0x26051C12),
            blurRadius: 22,
            offset: Offset(0, 10),
          ),
        ],
      ),
      clipBehavior: Clip.antiAlias,
      child: Stack(
        children: [
          const Positioned(
            right: -24,
            bottom: -24,
            child: Opacity(
              opacity: 0.92,
              child: SparkAsteriskWidget(size: 112, color: limeAccent),
            ),
          ),
          Padding(
            padding: padding,
            child: child,
          ),
        ],
      ),
    );
  }

  static ThemeData get lightTheme {
    return ThemeData(
      useMaterial3: true,
      scaffoldBackgroundColor: canvasBg,
      colorScheme: ColorScheme.fromSeed(
        seedColor: forestMedium,
        primary: forestMedium,
        secondary: limeAccent,
        surface: Colors.white,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: forestDark,
        foregroundColor: Colors.white,
        elevation: 0,
        centerTitle: false,
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: forestDark,
        indicatorColor: limeAccent,
        surfaceTintColor: Colors.transparent,
        labelTextStyle: WidgetStateProperty.resolveWith((states) {
          if (states.contains(WidgetState.selected)) {
            return const TextStyle(
              color: limeAccent,
              fontSize: 11,
              fontWeight: FontWeight.w800,
            );
          }
          return const TextStyle(
            color: sidebarMuted,
            fontSize: 11,
            fontWeight: FontWeight.w600,
          );
        }),
        iconTheme: WidgetStateProperty.resolveWith((states) {
          if (states.contains(WidgetState.selected)) {
            return const IconThemeData(color: forestDark, size: 22);
          }
          return const IconThemeData(color: sidebarMuted, size: 22);
        }),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: forestMedium,
          foregroundColor: Colors.white,
          elevation: 0,
          padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
          ),
          textStyle: const TextStyle(
            fontWeight: FontWeight.w700,
            fontSize: 13.5,
          ),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: forestMedium,
          side: const BorderSide(color: forestMedium),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
          ),
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: canvasBg,
        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 13),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: borderLight),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: borderLight),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: forestMedium, width: 1.6),
        ),
      ),
    );
  }
}

/// Custom-painted 6-pointed rounded geometric asterisk matching Spark Admin v1.0.0 SVG
class SparkAsteriskWidget extends StatelessWidget {
  final double size;
  final Color color;

  const SparkAsteriskWidget({
    super.key,
    this.size = 24,
    this.color = TalentaTheme.limeAccent,
  });

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: size,
      height: size,
      child: CustomPaint(
        painter: _SparkAsteriskPainter(color: color),
      ),
    );
  }
}

class _SparkAsteriskPainter extends CustomPainter {
  final Color color;

  _SparkAsteriskPainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.fill;

    final cx = size.width / 2;
    final cy = size.height / 2;
    final barW = size.width * 0.14;
    final barH = size.height * 0.88;
    final rect = RRect.fromRectAndRadius(
      Rect.fromCenter(center: Offset.zero, width: barW, height: barH),
      Radius.circular(barW / 2),
    );

    canvas.save();
    canvas.translate(cx, cy);
    for (int i = 0; i < 3; i++) {
      canvas.save();
      canvas.rotate(i * math.pi / 3);
      canvas.drawRRect(rect, paint);
      canvas.restore();
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant _SparkAsteriskPainter oldDelegate) =>
      oldDelegate.color != color;
}
