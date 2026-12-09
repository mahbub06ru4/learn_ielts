import 'package:english_booster/core/progress.dart';
import 'package:english_booster/core/theme.dart';
import 'package:english_booster/core/writing_checker.dart';
import 'package:english_booster/features/ielts/ielts_info.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

Future<Progress> make(DateTime Function() clock) async {
  SharedPreferences.setMockInitialValues({});
  return Progress(await SharedPreferences.getInstance(), clock: clock);
}

void main() {
  group('Progress', () {
    test('xp, level and streak across days', () async {
      var now = DateTime(2026, 11, 1, 10);
      final p = await make(() => now);
      p.addXp(50);
      expect(p.xp, 50);
      expect(p.liveStreak, 1);
      now = DateTime(2026, 11, 2, 9);
      p.addXp(10);
      expect(p.liveStreak, 2);
      now = DateTime(2026, 11, 5, 9);
      expect(p.liveStreak, 0, reason: 'skipped days break the streak');
      p.addXp(5);
      expect(p.streak, 1);
      expect(p.bestStreak, 2);
      p.addXp(200);
      expect(p.level, 2);
    });

    test('band estimate needs 10 answers and is capped', () async {
      final p = await make(DateTime.now);
      for (var i = 0; i < 9; i++) {
        p.record(Skill.reading, true);
      }
      expect(p.bandEstimate(Skill.reading), isNull);
      p.record(Skill.reading, true);
      expect(p.bandEstimate(Skill.reading), 9.0);
      for (var i = 0; i < 10; i++) {
        p.record(Skill.grammar, false);
      }
      expect(p.bandEstimate(Skill.grammar), 3.5);
      expect(p.overallBand, isNull, reason: 'needs 3 skills');
    });

    test('flashcard boxes: right moves up, wrong goes to box 1', () async {
      final p = await make(DateTime.now);
      p.reviewWord('w', knew: true);
      expect(p.boxOf('w'), 1);
      p.reviewWord('w', knew: true);
      p.reviewWord('w', knew: true);
      expect(p.boxOf('w'), 3);
      p.reviewWord('w', knew: false);
      expect(p.boxOf('w'), 1);
      expect(p.isLearning('w'), isTrue);
    });

    test('data survives a restart', () async {
      SharedPreferences.setMockInitialValues({});
      final prefs = await SharedPreferences.getInstance();
      final a = Progress(prefs);
      a.addXp(30);
      a.finishUnit('u', 80);
      a.setShowBangla(false);
      final b = Progress(prefs);
      expect(b.xp, 30);
      expect(b.percentOf('u'), 80);
      expect(b.showBangla, isFalse);
      b.resetAll();
      expect(Progress(prefs).xp, 0);
    });
  });

  group('writing checker', () {
    const links = ['However', 'In conclusion', 'Moreover', 'For example', 'Therefore'];

    test('counts words', () {
      expect(countWords("It's a well-known fact, isn't it?"), 6);
      expect(countWords(''), 0);
    });

    test('flags a short one-paragraph answer', () {
      final r = analyseWriting(
        'I think cars are very bad. They pollute a lot.',
        minWords: 250,
        linkWords: links,
        task1: false,
      );
      expect(r.words, lessThan(20));
      expect(r.findings.where((f) => !f.good).length, greaterThan(3));
    });

    test('rewards structure, linkers and a conclusion', () {
      final body = List.filled(40, 'Public transport reduces congestion in large cities').join('. ');
      final essay = 'In my opinion, public transport is better.\n\n'
          'First, $body. However, it costs money.\n\n'
          'Moreover, it is safe. For example, trains are rarely late. Therefore, cities should invest.\n\n'
          'In conclusion, I believe public transport is the best option.';
      final r = analyseWriting(essay, minWords: 250, linkWords: links, task1: false);
      expect(r.paragraphs, 4);
      expect(r.linkersUsed, containsAll(['However', 'Moreover', 'In conclusion']));
      expect(r.findings.first.good, isTrue);
    });

    test('task 1 needs an overview', () {
      final r = analyseWriting(
        'The chart shows figures.\n\nCars fell from 55% to 40%.\n\nTrains rose from 10% to 22%.',
        minWords: 150,
        linkWords: links,
        task1: true,
      );
      expect(r.findings.any((f) => f.text.contains('overview') && !f.good), isTrue);
    });
  });

  group('IELTS tables', () {
    test('raw score converts to band', () {
      expect(bandFromRaw(40, 40, listeningBands), 9.0);
      expect(bandFromRaw(30, 40, listeningBands), 7.0);
      expect(bandFromRaw(9, 9, readingBands), 9.0);
      expect(bandFromRaw(0, 10, readingBands), 3.5);
    });
  });
}
