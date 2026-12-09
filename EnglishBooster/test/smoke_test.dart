import 'dart:io';

import 'package:english_booster/content/content.dart';
import 'package:english_booster/content/models.dart';
import 'package:english_booster/core/progress.dart';
import 'package:english_booster/core/services.dart';
import 'package:english_booster/core/theme.dart';
import 'package:english_booster/features/grammar/grammar_screens.dart';
import 'package:english_booster/features/home/app_shell.dart';
import 'package:english_booster/features/ielts/exam_widgets.dart';
import 'package:english_booster/features/ielts/ielts_info.dart';
import 'package:english_booster/features/ielts/listening_screens.dart';
import 'package:english_booster/features/ielts/reading_screens.dart';
import 'package:english_booster/features/ielts/speaking_screens.dart';
import 'package:english_booster/features/ielts/writing_screens.dart';
import 'package:english_booster/features/progress/progress_screen.dart';
import 'package:english_booster/features/progress/settings_screen.dart';
import 'package:english_booster/features/quiz/quiz_screen.dart';
import 'package:english_booster/features/spoken/spoken_screens.dart';
import 'package:english_booster/features/vocab/vocab_screens.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

late FakeSpeech fake;

Future<void> setup() async {
  SharedPreferences.setMockInitialValues({});
  fake = FakeSpeech();
  Services.instance = Services(
    content: Content.parse({
      for (final n in kContentFiles) n: File(contentPath(n)).readAsStringSync(),
    }),
    progress: Progress(await SharedPreferences.getInstance()),
    speech: fake,
    makeRecorder: FakeRecorder.new,
  );
}

Future<void> show(WidgetTester t, Widget w) async {
  t.view.physicalSize = const Size(412 * 2.625, 915 * 2.625);
  t.view.devicePixelRatio = 2.625;
  addTearDown(t.view.reset);
  await t.pumpWidget(MaterialApp(key: UniqueKey(), theme: buildTheme(), home: w));
  await t.pump(const Duration(milliseconds: 600));
}

void main() {
  setUp(setup);

  testWidgets('app starts and every tab opens', (t) async {
    t.view.physicalSize = const Size(412 * 2.625, 915 * 2.625);
    t.view.devicePixelRatio = 2.625;
    addTearDown(t.view.reset);
    await t.pumpWidget(MaterialApp(theme: buildTheme(), home: const AppShell()));
    await t.pump();
    expect(find.text("Today's plan"), findsOneWidget);
    for (final tab in ['Learn', 'IELTS', 'Progress', 'Home']) {
      await t.tap(find.text(tab).last);
      await t.pump(const Duration(milliseconds: 300));
      expect(t.takeException(), isNull, reason: tab);
    }
  });

  testWidgets('hub screens build without layout errors', (t) async {
    final screens = <Widget>[
      const VocabHome(),
      const WordListScreen(),
      const GrammarHome(),
      const PhraseHome(),
      const DialogueHome(),
      const PronunciationHome(),
      const SoundTipsScreen(),
      const PairListScreen(),
      const SpeakingHome(),
      const ListeningHome(),
      const ReadingHome(),
      const WritingHome(),
      const Task1List(),
      const Task2List(),
      const LinkWordsScreen(),
      const IeltsInfoScreen(),
      const BandDescriptorsScreen(),
      const SettingsScreen(),
      Scaffold(body: const ProgressTab()),
      PhraseBankScreen(banks: content.speaking.banks),
      CueCardList(cards: content.speaking.cards),
      Part1List(topics: content.speaking.part1),
      Part3List(sets: content.speaking.part3),
    ];
    for (final s in screens) {
      await show(t, s);
      expect(t.takeException(), isNull, reason: s.runtimeType.toString());
    }
  });

  testWidgets('every grammar unit, phrase set and dialogue opens', (t) async {
    for (final u in content.grammar) {
      await show(t, GrammarLessonScreen(unit: u));
      expect(t.takeException(), isNull, reason: u.id);
    }
    for (final s in content.situations) {
      await show(t, PhraseListScreen(situation: s));
      expect(t.takeException(), isNull, reason: s.id);
    }
  });

  testWidgets('every reading, listening, writing item opens', (t) async {
    for (final p in content.passages) {
      await show(t, ReadingScreen(passage: p));
      expect(t.takeException(), isNull, reason: p.id);
    }
    for (final u in content.listening) {
      await show(t, ListeningScreen(unit: u));
      expect(t.takeException(), isNull, reason: u.id);
    }
    for (final x in content.writing.task1) {
      await show(t, Task1Screen(task: x));
      expect(t.takeException(), isNull, reason: x.id);
    }
    for (final x in content.writing.task2) {
      await show(t, Task2Screen(task: x));
      expect(t.takeException(), isNull, reason: x.id);
    }
  });

  testWidgets('every speaking item opens', (t) async {
    final s = content.speaking;
    for (final x in s.part1) {
      await show(t, SpeakPracticeScreen(title: x.name, unitId: 'a', steps: part1Steps(x)));
      expect(t.takeException(), isNull, reason: x.name);
    }
    for (final x in s.part3) {
      await show(t, SpeakPracticeScreen(title: x.topic, unitId: 'b', steps: part3Steps(x)));
      expect(t.takeException(), isNull, reason: x.topic);
    }
    for (final x in s.cards) {
      await show(t, SpeakPracticeScreen(title: x.title, unitId: 'c', steps: [cueStep(x)]));
      expect(t.takeException(), isNull, reason: x.id);
    }
    await show(t, const MockInterviewLauncher());
    expect(t.takeException(), isNull);
  });

  testWidgets('reading: answer and check shows a score', (t) async {
    final p = content.passages.first;
    await show(t, ReadingScreen(passage: p));
    await t.tap(find.text('Questions'));
    await t.pumpAndSettle();
    await t.scrollUntilVisible(find.textContaining('Check my answers'), 400, scrollable: find.descendant(of: find.byType(ExamQuestions), matching: find.byType(Scrollable)).first);
    await t.tap(find.textContaining('Check my answers'));
    await t.pumpAndSettle();
    await t.scrollUntilVisible(find.textContaining('scaled practice band'), 400, scrollable: find.descendant(of: find.byType(ExamQuestions), matching: find.byType(Scrollable)).first);
    expect(find.textContaining('correct'), findsWidgets);
    expect(progress.isDone('read:${p.id}'), isTrue);
    expect(progress.count('reading_done'), 1);
  });

  testWidgets('listening: play speaks lines, check gives transcript', (t) async {
    final u = content.listening.first;
    await show(t, ListeningScreen(unit: u));
    await t.tap(find.text('Play recording'));
    await t.pump(const Duration(seconds: 10));
    expect(fake.spoken.length, greaterThan(2));
    await t.scrollUntilVisible(find.textContaining('Check my answers'), 400, scrollable: find.descendant(of: find.byType(ExamQuestions), matching: find.byType(Scrollable)).first);
    await t.tap(find.textContaining('Check my answers'));
    await t.pumpAndSettle();
    await t.scrollUntilVisible(find.text('Transcript'), 400, scrollable: find.descendant(of: find.byType(ExamQuestions), matching: find.byType(Scrollable)).first);
    expect(find.text('Transcript'), findsOneWidget);
  });

  testWidgets('writing: check gives feedback', (t) async {
    final x = content.writing.task2.first;
    await show(t, Task2Screen(task: x));
    await t.enterText(
      find.byType(TextField),
      'In my opinion, computers are useful for children because they teach digital skills and make lessons more enjoyable.\n\nHowever, they have risks. For example, long hours on screens harm eyesight and reduce exercise for many young learners.\n\nIn conclusion, balance matters, and parents should set clear limits on daily use.',
    );
    await t.pump();
    await t.scrollUntilVisible(find.text('Check my writing'), 300, scrollable: find.byType(Scrollable).first);
    await t.tap(find.text('Check my writing'));
    await t.pumpAndSettle();
    expect(find.text('Feedback'), findsOneWidget);
    expect(progress.count('writing_checked'), 1);
  });

  testWidgets('quiz: right answers earn XP and finish', (t) async {
    final unit = content.grammar.first;
    await show(t, QuizScreen(title: 't', questions: unit.questions.take(3).toList(), skill: Skill.grammar));
    for (var i = 0; i < 3; i++) {
      final q = unit.questions[i];
      if (q.kind == QKind.mcq) {
        await t.tap(find.text(q.options[q.answer]).first);
      } else if (q.kind == QKind.type) {
        await t.enterText(find.byType(TextField), q.accepted.first);
      } else {
        break;
      }
      await t.pumpAndSettle();
      final next = find.byType(FilledButton);
      if (next.evaluate().isNotEmpty) await t.tap(next.first);
      await t.pumpAndSettle();
    }
    expect(t.takeException(), isNull);
    expect(progress.xp, greaterThan(0));
  });

  testWidgets('dialogue plays through with right replies', (t) async {
    final d = content.dialogues.first;
    await show(t, DialogueScreen(dialogue: d));
    await t.pumpAndSettle();
    for (final line in d.lines.where((l) => l.learner)) {
      await t.tap(find.text(line.text).first);
      await t.pumpAndSettle();
    }
    expect(find.textContaining('Score'), findsOneWidget);
    expect(progress.isDone('dlg:${d.id}'), isTrue);
  });

  testWidgets('flashcards: knowing a word moves its box', (t) async {
    final words = content.wordsOf(Level.a1).take(2).toList();
    await show(t, FlashcardScreen(title: 'x', words: words));
    await t.tap(find.byType(GestureDetector).first, warnIfMissed: false);
    await t.pumpAndSettle();
    await t.tap(find.text('I know it'));
    await t.pumpAndSettle();
    expect(t.takeException(), isNull);
    expect(progress.boxOf(words.first.id), 1);
  });
}
