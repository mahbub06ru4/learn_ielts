import 'dart:io';

import 'package:english_booster/content/content.dart';
import 'package:english_booster/content/models.dart';
import 'package:flutter_test/flutter_test.dart';

Content loadFromDisk() => Content.parse({
  for (final n in kContentFiles) n: File(contentPath(n)).readAsStringSync(),
});

void main() {
  late Content c;
  setUpAll(() => c = loadFromDisk());

  test('all content files parse', () {
    expect(c.words.length, greaterThan(250));
    expect(c.grammar.length, greaterThanOrEqualTo(35));
    expect(c.situations.length, greaterThanOrEqualTo(15));
    expect(c.dialogues.length, greaterThanOrEqualTo(10));
    expect(c.passages.length, greaterThanOrEqualTo(6));
    expect(c.listening.length, greaterThanOrEqualTo(6));
    expect(c.writing.task1.length, greaterThanOrEqualTo(6));
    expect(c.writing.task2.length, greaterThanOrEqualTo(12));
    expect(c.speaking.cards.length, greaterThanOrEqualTo(15));
  });

  test('every level has vocabulary and grammar', () {
    for (final l in Level.values) {
      expect(c.wordsOf(l), isNotEmpty, reason: l.code);
      expect(c.grammar.where((u) => u.level == l), isNotEmpty, reason: l.code);
    }
  });

  test('vocab examples use the word and have Bangla', () {
    for (final w in c.words) {
      expect(w.bangla.trim(), isNotEmpty, reason: w.word);
      expect(w.example.trim(), isNotEmpty, reason: w.word);
    }
  });

  test('vocab quizzes build for every word', () {
    for (final w in c.words) {
      for (var v = 0; v < 4; v++) {
        final q = c.vocabQuestionFor(w, v);
        expect(q.options.length, greaterThanOrEqualTo(2), reason: w.word);
        expect(q.isCorrect(q.answer), isTrue, reason: w.word);
      }
    }
  });

  test('all questions are well formed and ids unique', () {
    final qs = <Question>[
      for (final u in c.grammar) ...u.questions,
      for (final p in c.passages) ...p.questions,
      for (final u in c.listening) ...u.questions,
      ...c.writing.upgrades,
    ];
    final ids = <String>{};
    for (final q in qs) {
      expect(ids.add(q.id), isTrue, reason: 'duplicate id ${q.id}');
      expect(q.prompt.trim(), isNotEmpty, reason: q.id);
      if (q.kind == QKind.mcq || q.kind == QKind.tfng || q.kind == QKind.ynng) {
        expect(q.options.length, greaterThanOrEqualTo(2), reason: q.id);
        expect(q.answer, inInclusiveRange(0, q.options.length - 1), reason: q.id);
      }
    }
  });

  test('task 1 charts and task 2 models are complete', () {
    for (final t in c.writing.task1) {
      expect(t.model.length, greaterThanOrEqualTo(3), reason: t.id);
    }
    for (final t in c.writing.task2) {
      expect(t.model.length, greaterThanOrEqualTo(3), reason: t.id);
    }
    expect(c.writing.links.length, greaterThanOrEqualTo(8));
    expect(c.writing.upgrades.length, greaterThanOrEqualTo(15));
  });
}
