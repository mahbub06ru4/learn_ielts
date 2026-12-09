import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'theme.dart';

/// Everything the learner has done, kept on the phone (SharedPreferences).
///
/// Pure Dart apart from the storage, so it is covered by unit tests.
class Progress extends ChangeNotifier {
  Progress(this._prefs, {DateTime Function()? clock})
    : _clock = clock ?? DateTime.now {
    _load();
  }

  static const _key = 'english_booster_progress_v1';
  static const recentLimit = 60;

  final SharedPreferences _prefs;
  final DateTime Function() _clock;

  int xp = 0;
  int streak = 0;
  int bestStreak = 0;
  int dailyGoal = 40;
  String lastDay = '';
  final Map<String, int> xpByDay = {};
  final Map<String, String> recent = {}; // skill key -> '1'/'0' history
  final Map<String, int> best = {}; // unit id -> best percent
  final Map<String, List<int>> srs = {}; // word id -> [box, dueDay]
  final Map<String, int> counters = {};
  final List<Map<String, dynamic>> selfRatings = [];
  final List<Map<String, dynamic>> writings = [];

  // Settings
  bool showBangla = true;
  double speechRate = 0.45;
  bool examStyleListening = false;
  int levelIndex = 1; // index into Level.values: the learner's current level

  static const boxIntervals = [0, 1, 2, 4, 8, 16, 32];

  // ---------------------------------------------------------------- time
  int get today => _dayNumber(_clock());
  String get todayKey => _dayKey(_clock());

  static int _dayNumber(DateTime d) =>
      DateTime.utc(d.year, d.month, d.day).millisecondsSinceEpoch ~/ 86400000;

  static String _dayKey(DateTime d) =>
      '${d.year}-${d.month.toString().padLeft(2, '0')}-'
      '${d.day.toString().padLeft(2, '0')}';

  // ------------------------------------------------------------- xp, streak
  int get todayXp => xpByDay[todayKey] ?? 0;
  bool get goalReached => todayXp >= dailyGoal;
  int get level => 1 + xp ~/ 200;
  int get xpIntoLevel => xp % 200;

  void _touchStreak() {
    final now = _clock();
    final key = _dayKey(now);
    if (lastDay == key) return;
    final yesterday = _dayKey(now.subtract(const Duration(days: 1)));
    streak = lastDay == yesterday ? streak + 1 : 1;
    if (streak > bestStreak) bestStreak = streak;
    lastDay = key;
  }

  void addXp(int amount) {
    if (amount <= 0) return;
    _touchStreak();
    xp += amount;
    xpByDay[todayKey] = todayXp + amount;
    _save();
  }

  /// Streak as shown on screen: it is already broken if the learner skipped
  /// yesterday and has not played yet today.
  int get liveStreak {
    if (lastDay.isEmpty) return 0;
    final now = _clock();
    if (lastDay == _dayKey(now)) return streak;
    final yesterday = _dayKey(now.subtract(const Duration(days: 1)));
    return lastDay == yesterday ? streak : 0;
  }

  // ----------------------------------------------------------------- skills
  /// Records the result of one answered question.
  void record(Skill skill, bool correct) {
    final h = (recent[skill.name] ?? '') + (correct ? '1' : '0');
    recent[skill.name] = h.length > recentLimit
        ? h.substring(h.length - recentLimit)
        : h;
    _save();
  }

  int answered(Skill s) => (recent[s.name] ?? '').length;

  /// 0..1 accuracy over the most recent answers, null before 10 answers.
  double? accuracy(Skill s) {
    final h = recent[s.name] ?? '';
    if (h.length < 10) return null;
    return '1'.allMatches(h).length / h.length;
  }

  /// A rough practice estimate on the IELTS scale (never an official band).
  double? bandEstimate(Skill s) {
    final a = accuracy(s);
    if (a == null) return null;
    return bandFromAccuracy(a);
  }

  static double bandFromAccuracy(double a) {
    final raw = 3.5 + 5.5 * a.clamp(0.0, 1.0);
    final clamped = raw.clamp(3.0, 9.0);
    return (clamped * 2).round() / 2;
  }

  double? get overallBand {
    final list = [
      for (final s in Skill.values)
        if (bandEstimate(s) != null) bandEstimate(s)!,
    ];
    if (list.length < 3) return null;
    final avg = list.reduce((a, b) => a + b) / list.length;
    return (avg * 2).round() / 2;
  }

  // ------------------------------------------------------------ units, best
  int percentOf(String id) => best[id] ?? -1;
  bool isDone(String id) => best.containsKey(id);

  void finishUnit(String id, int percent) {
    final old = best[id];
    if (old == null || percent > old) best[id] = percent;
    _save();
  }

  int count(String name) => counters[name] ?? 0;
  void bump(String name, [int by = 1]) {
    counters[name] = count(name) + by;
    _save();
  }

  // -------------------------------------------------------------- flashcards
  bool isLearning(String wordId) => srs.containsKey(wordId);
  int boxOf(String wordId) => srs[wordId]?[0] ?? 0;

  bool isDue(String wordId) {
    final s = srs[wordId];
    return s != null && s[1] <= today;
  }

  int get dueCount => srs.values.where((s) => s[1] <= today).length;
  int get learningCount => srs.length;
  int get masteredCount => srs.values.where((s) => s[0] >= 5).length;

  /// Leitner boxes: right moves up one box, wrong goes back to box 1.
  void reviewWord(String wordId, {required bool knew}) {
    final old = srs[wordId]?[0] ?? 0;
    final box = knew ? (old + 1).clamp(1, boxIntervals.length - 1) : 1;
    srs[wordId] = [box, today + boxIntervals[box]];
    _save();
  }

  // ---------------------------------------------------------- self ratings
  void addSelfRating(Map<String, dynamic> r) {
    selfRatings.add({...r, 'day': todayKey});
    if (selfRatings.length > 100) selfRatings.removeAt(0);
    _save();
  }

  void addWriting(Map<String, dynamic> w) {
    writings.add({...w, 'day': todayKey});
    if (writings.length > 60) writings.removeAt(0);
    _save();
  }

  // ---------------------------------------------------------------- settings
  void setShowBangla(bool v) {
    showBangla = v;
    _save();
  }

  void setSpeechRate(double v) {
    speechRate = v;
    _save();
  }

  void setLevelIndex(int v) {
    levelIndex = v;
    _save();
  }

  void setExamStyle(bool v) {
    examStyleListening = v;
    _save();
  }

  void setDailyGoal(int v) {
    dailyGoal = v;
    _save();
  }

  void resetAll() {
    xp = 0;
    streak = 0;
    bestStreak = 0;
    lastDay = '';
    xpByDay.clear();
    recent.clear();
    best.clear();
    srs.clear();
    counters.clear();
    selfRatings.clear();
    writings.clear();
    _save();
  }

  // ----------------------------------------------------------- persistence
  void _load() {
    final raw = _prefs.getString(_key);
    if (raw == null) return;
    try {
      final m = jsonDecode(raw) as Map<String, dynamic>;
      xp = (m['xp'] as num?)?.toInt() ?? 0;
      streak = (m['streak'] as num?)?.toInt() ?? 0;
      bestStreak = (m['bestStreak'] as num?)?.toInt() ?? 0;
      dailyGoal = (m['dailyGoal'] as num?)?.toInt() ?? 40;
      lastDay = m['lastDay'] as String? ?? '';
      xpByDay.addAll(
        (m['xpByDay'] as Map? ?? {}).map(
          (k, v) => MapEntry(k as String, (v as num).toInt()),
        ),
      );
      recent.addAll(
        (m['recent'] as Map? ?? {}).map(
          (k, v) => MapEntry(k as String, v as String),
        ),
      );
      best.addAll(
        (m['best'] as Map? ?? {}).map(
          (k, v) => MapEntry(k as String, (v as num).toInt()),
        ),
      );
      srs.addAll(
        (m['srs'] as Map? ?? {}).map(
          (k, v) => MapEntry(k as String, [
            for (final n in v as List) (n as num).toInt(),
          ]),
        ),
      );
      counters.addAll(
        (m['counters'] as Map? ?? {}).map(
          (k, v) => MapEntry(k as String, (v as num).toInt()),
        ),
      );
      for (final r in m['selfRatings'] as List? ?? []) {
        selfRatings.add(Map<String, dynamic>.from(r as Map));
      }
      for (final r in m['writings'] as List? ?? []) {
        writings.add(Map<String, dynamic>.from(r as Map));
      }
      showBangla = m['showBangla'] as bool? ?? true;
      speechRate = (m['speechRate'] as num?)?.toDouble() ?? 0.45;
      examStyleListening = m['examStyleListening'] as bool? ?? false;
      levelIndex = (m['levelIndex'] as num?)?.toInt() ?? 1;
    } catch (_) {
      // A damaged file must never stop the app: start fresh.
    }
  }

  void _save() {
    _prefs.setString(
      _key,
      jsonEncode({
        'xp': xp,
        'streak': streak,
        'bestStreak': bestStreak,
        'dailyGoal': dailyGoal,
        'lastDay': lastDay,
        'xpByDay': xpByDay,
        'recent': recent,
        'best': best,
        'srs': srs,
        'counters': counters,
        'selfRatings': selfRatings,
        'writings': writings,
        'showBangla': showBangla,
        'speechRate': speechRate,
        'examStyleListening': examStyleListening,
        'levelIndex': levelIndex,
      }),
    );
    notifyListeners();
  }
}
