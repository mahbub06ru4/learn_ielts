import '../core/theme.dart';

/// CEFR levels used by the curriculum (Cambridge English Scale / CEFR).
enum Level {
  a1('A1', 'Beginner'),
  a2('A2', 'Elementary'),
  b1('B1', 'Intermediate'),
  b2('B2', 'Upper-intermediate'),
  c1('C1', 'Advanced');

  const Level(this.code, this.title);
  final String code;
  final String title;

  static Level parse(String s) {
    final t = s.trim().toUpperCase();
    for (final l in values) {
      if (l.code == t) return l;
    }
    throw FormatException('Unknown level "$s"');
  }

  /// Rough IELTS band that belongs to the level (for the study plan only).
  String get ieltsHint => switch (this) {
    Level.a1 => 'below band 3',
    Level.a2 => 'band 3 - 4',
    Level.b1 => 'band 4.5 - 5.5',
    Level.b2 => 'band 6 - 7',
    Level.c1 => 'band 7.5 +',
  };
}

enum QKind { mcq, tfng, ynng, order, type }

/// One question of any kind. [options] are already in display order and
/// [answer] indexes into them (for `type` and `order` questions [accepted]
/// holds the right texts instead).
class Question {
  const Question({
    required this.id,
    required this.skill,
    required this.kind,
    required this.prompt,
    this.options = const [],
    this.answer = 0,
    this.accepted = const [],
    this.explanation = '',
    this.speak,
    this.context,
    this.tag = '',
  });

  final String id;
  final Skill skill;
  final QKind kind;
  final String prompt;
  final List<String> options;
  final int answer;
  final List<String> accepted;
  final String explanation;

  /// Text read aloud by the phone (listening-style questions), if any.
  final String? speak;

  /// Small text shown above the prompt (a sentence, a word, a title).
  final String? context;
  final String tag;

  String get correctText => switch (kind) {
    QKind.mcq || QKind.tfng || QKind.ynng => options[answer],
    _ => accepted.first,
  };

  bool isCorrect(Object? given) {
    switch (kind) {
      case QKind.mcq:
      case QKind.tfng:
      case QKind.ynng:
        return given == answer;
      case QKind.order:
      case QKind.type:
        final g = normalise(given as String? ?? '');
        return accepted.any((a) => normalise(a) == g);
    }
  }

  static String normalise(String s) => s
      .toLowerCase()
      .replaceAll(RegExp(r"[^a-z0-9\s']"), ' ')
      .replaceAll(RegExp(r'\s+'), ' ')
      .trim();
}

class Word {
  const Word({
    required this.id,
    required this.word,
    required this.pos,
    required this.level,
    required this.topic,
    required this.meaning,
    required this.bangla,
    required this.example,
    this.synonyms = const [],
  });

  final String id;
  final String word;
  final String pos;
  final Level level;
  final String topic;
  final String meaning;
  final String bangla;
  final String example;
  final List<String> synonyms;
}

class GrammarRule {
  const GrammarRule(this.text, this.example);
  final String text;
  final String example;
}

class GrammarUnit {
  const GrammarUnit({
    required this.id,
    required this.title,
    required this.level,
    required this.intro,
    required this.rules,
    required this.questions,
  });

  final String id;
  final String title;
  final Level level;
  final List<String> intro;
  final List<GrammarRule> rules;
  final List<Question> questions;
}

class Phrase {
  const Phrase(this.en, this.bn, this.tip);
  final String en;
  final String bn;
  final String tip;
}

class Situation {
  const Situation(this.id, this.title, this.icon, this.level, this.phrases);
  final String id;
  final String title;
  final String icon;
  final Level level;
  final List<Phrase> phrases;
}

class DialogueLine {
  const DialogueLine({
    required this.speaker,
    required this.text,
    this.learner = false,
    this.wrongs = const [],
  });

  final String speaker;
  final String text;
  final bool learner;
  final List<String> wrongs;
}

class Dialogue {
  const Dialogue(this.id, this.title, this.topic, this.level, this.lines);
  final String id;
  final String title;
  final String topic;
  final Level level;
  final List<DialogueLine> lines;

  int get turns => lines.where((l) => l.learner).length;
}

class MinimalPair {
  const MinimalPair(this.a, this.b, this.note);
  final String a;
  final String b;
  final String note;
}

class StressWord {
  const StressWord(this.word, this.syllables, this.stressed, this.note);
  final String word;
  final List<String> syllables;
  final int stressed;
  final String note;
}

class SoundTip {
  const SoundTip(this.title, this.body, this.words);
  final String title;
  final String body;
  final List<String> words;
}

class SpeakingQuestion {
  const SpeakingQuestion(this.text, this.sample);
  final String text;
  final String sample;
}

class Part1Topic {
  const Part1Topic(this.name, this.questions);
  final String name;
  final List<SpeakingQuestion> questions;
}

class CueCard {
  const CueCard({
    required this.id,
    required this.category,
    required this.title,
    required this.prompt,
    required this.points,
    required this.sample,
    required this.followUp,
  });

  final String id;
  final String category;
  final String title;
  final String prompt;
  final List<String> points;
  final List<String> sample;
  final String followUp;
}

class Part3Set {
  const Part3Set(this.topic, this.questions);
  final String topic;
  final List<SpeakingQuestion> questions; // sample = hint
}

class PhraseBank {
  const PhraseBank(this.category, this.phrases);
  final String category;
  final List<String> phrases;
}

class Passage {
  const Passage({
    required this.id,
    required this.title,
    required this.level,
    required this.minutes,
    required this.topic,
    required this.paragraphs,
    required this.questions,
  });

  final String id;
  final String title;
  final Level level;
  final int minutes;
  final String topic;
  final List<String> paragraphs;
  final List<Question> questions;
}

class ListeningUnit {
  const ListeningUnit({
    required this.id,
    required this.title,
    required this.level,
    required this.part,
    required this.scene,
    required this.lines,
    required this.questions,
  });

  final String id;
  final String title;
  final Level level;
  final int part;
  final String scene;
  final List<({String speaker, String text})> lines;
  final List<Question> questions;

  String get transcript => lines.map((l) => '${l.speaker}: ${l.text}').join('\n');
}

enum ChartType { bar, line, pie, table }

class Series {
  const Series(this.name, this.values);
  final String name;
  final List<double> values;
}

class Task1 {
  const Task1({
    required this.id,
    required this.type,
    required this.title,
    required this.prompt,
    required this.unit,
    required this.categories,
    required this.series,
    required this.keyFeatures,
    required this.model,
  });

  final String id;
  final ChartType type;
  final String title;
  final String prompt;
  final String unit;
  final List<String> categories;
  final List<Series> series;
  final List<String> keyFeatures;
  final List<String> model;
}

class Task2 {
  const Task2({
    required this.id,
    required this.type,
    required this.title,
    required this.question,
    required this.outline,
    required this.model,
  });

  final String id;
  final String type;
  final String title;
  final String question;
  final List<String> outline;
  final List<String> model;
}

class LinkGroup {
  const LinkGroup(this.category, this.words);
  final String category;
  final List<String> words;
}
