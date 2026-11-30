import 'package:flutter/material.dart';

/// Unified Design System Colors & Theme (100% Synchronized with Web React & Google Stitch)
class TalentaTheme {
  // Primary Corporate Palette
  static const Color slateNavy = Color(0xFF0F172A);
  static const Color slate800 = Color(0xFF1E293B);
  static const Color slate700 = Color(0xFF334155);
  static const Color slate600 = Color(0xFF475569);
  static const Color slate500 = Color(0xFF64748B);
  static const Color slate400 = Color(0xFF94A3B8);
  static const Color slate200 = Color(0xFFE2E8F0);
  static const Color slate100 = Color(0xFFF1F5F9);
  static const Color alabasterBg = Color(0xFFF8FAFC);

  // Brand & Semantic Accents
  static const Color skyPrimary = Color(0xFF0284C7);
  static const Color skyLight = Color(0xFFE0F2FE);
  static const Color skyAccent = Color(0xFF38BDF8);

  static const Color emeraldMatch = Color(0xFF059669);
  static const Color emeraldBg = Color(0xFFECFDF5);
  static const Color emeraldBorder = Color(0xFFA7F3D0);

  static const Color roseGap = Color(0xFFE11D48);
  static const Color roseBg = Color(0xFFFFF1F2);
  static const Color roseBorder = Color(0xFFFECDD3);

  static const Color amberWarn = Color(0xFFD97706);
  static const Color amberBg = Color(0xFFFFFBEB);

  static const Color purpleAdmin = Color(0xFF7C3AED);
  static const Color purpleBg = Color(0xFFF5F3FF);

  static ThemeData get lightTheme {
    return ThemeData(
      useMaterial3: true,
      scaffoldBackgroundColor: alabasterBg,
      colorScheme: ColorScheme.fromSeed(
        seedColor: skyPrimary,
        primary: skyPrimary,
        secondary: slateNavy,
        surface: Colors.white,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: slateNavy,
        foregroundColor: Colors.white,
        elevation: 0,
        centerTitle: false,
      ),
      cardTheme: CardTheme(
        color: Colors.white,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(14),
          side: const BorderSide(color: slate200, width: 1),
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: skyPrimary,
          foregroundColor: Colors.white,
          elevation: 0,
          padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 13),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          textStyle: const TextStyle(
            fontWeight: FontWeight.w700,
            fontSize: 13,
          ),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: slate100,
        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: slate200),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: slate200),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: skyPrimary, width: 1.5),
        ),
      ),
    );
  }
}
