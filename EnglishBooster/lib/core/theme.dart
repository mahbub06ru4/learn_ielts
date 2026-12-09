import 'package:flutter/material.dart';

/// The six skills the app trains. The key is stored in progress data, so never
/// rename a value.
enum Skill {
  vocabulary('Vocabulary', '📚', Color(0xFF6C4DF6)),
  grammar('Grammar', '🧩', Color(0xFF0E9F8E)),
  speaking('Speaking', '🎤', Color(0xFFEF5B5B)),
  listening('Listening', '🎧', Color(0xFF2F80ED)),
  reading('Reading', '📖', Color(0xFFF2994A)),
  writing('Writing', '✍️', Color(0xFF8E44AD));

  const Skill(this.label, this.emoji, this.color);
  final String label;
  final String emoji;
  final Color color;
}

class AppColors {
  static const ink = Color(0xFF1B2140);
  static const inkSoft = Color(0xFF5B6385);
  static const bg = Color(0xFFF5F6FF);
  static const card = Colors.white;
  static const primary = Color(0xFF4F46E5);
  static const success = Color(0xFF16A34A);
  static const successSoft = Color(0xFFE3F6EA);
  static const retry = Color(0xFFE5484D);
  static const retrySoft = Color(0xFFFDEBEC);
  static const gold = Color(0xFFF5A524);
}

const kDisplayFont = 'Fredoka';
const kBodyFont = 'Nunito';
const kBanglaFont = 'HindSiliguri';

ThemeData buildTheme() {
  final scheme = ColorScheme.fromSeed(
    seedColor: AppColors.primary,
    surface: AppColors.bg,
  );
  return ThemeData(
    useMaterial3: true,
    colorScheme: scheme,
    scaffoldBackgroundColor: AppColors.bg,
    fontFamily: kBodyFont,
    fontFamilyFallback: const [kBanglaFont],
    textTheme: const TextTheme(
      headlineSmall: TextStyle(
        fontFamily: kDisplayFont,
        fontWeight: FontWeight.w700,
        color: AppColors.ink,
      ),
      titleLarge: TextStyle(
        fontFamily: kDisplayFont,
        fontWeight: FontWeight.w700,
        color: AppColors.ink,
      ),
      titleMedium: TextStyle(
        fontFamily: kDisplayFont,
        fontWeight: FontWeight.w600,
        color: AppColors.ink,
      ),
      bodyLarge: TextStyle(color: AppColors.ink, height: 1.4),
      bodyMedium: TextStyle(color: AppColors.ink, height: 1.4),
    ),
    appBarTheme: const AppBarTheme(
      backgroundColor: Colors.transparent,
      elevation: 0,
      scrolledUnderElevation: 0,
      centerTitle: true,
      foregroundColor: AppColors.ink,
      titleTextStyle: TextStyle(
        fontFamily: kDisplayFont,
        fontWeight: FontWeight.w700,
        fontSize: 20,
        color: AppColors.ink,
      ),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        minimumSize: const Size.fromHeight(54),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        textStyle: const TextStyle(
          fontFamily: kDisplayFont,
          fontWeight: FontWeight.w600,
          fontSize: 17,
        ),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        minimumSize: const Size.fromHeight(50),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        textStyle: const TextStyle(
          fontFamily: kDisplayFont,
          fontWeight: FontWeight.w600,
          fontSize: 16,
        ),
      ),
    ),
  );
}
