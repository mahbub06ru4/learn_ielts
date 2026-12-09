import 'package:flutter/services.dart' show rootBundle;

import '../core/theme.dart';
import 'models.dart';
import 'parsers.dart';

const kContentFiles = [
  'vocab',
  'grammar',
  'phrases',
  'dialogues',
  'pronunciation',
  'ielts_speaking',
  'reading',
  'listening',
  'writing',
];

String contentPath(String name) => 'assets/content/$name.txt';

/// All learning content, parsed once at start-up.
class Content {
  Content({
    required this.words,
    required this.grammar,
    required this.situations,
    required this.dialogues,
    required this.pronunciation,
    required this.speaking,
    required this.passages,
    required this.listening,
    required this.writing,
  });

  factory Content.parse(Map<String, String> raw) => Content(
    words: parseVocab(raw['vocab']!),
    grammar: parseGrammar(raw['grammar']!),
    situations: parsePhrases(raw['phrases']!),
    dialogues: parseDialogues(raw['dialogues']!),
    pronunciation: parsePronunciation(raw['pronunciation']!),
    speaking: parseSpeaking(raw['ielts_speaking']!),
    passages: parseReading(raw['reading']!),
    listening: parseListening(raw['listening']!),
    writing: parseWriting(raw['writing']!),
  );

  static Future<Content> load() async {
    final raw = <String, String>{};
    for (final n in kContentFiles) {
      raw[n] = await rootBundle.loadString(contentPath(n));
    }
    return Content.parse(raw);
  }

  final List<Word> words;
  final List<GrammarUnit> grammar;
  final List<Situation> situations;
  final List<Dialogue> dialogues;
  final PronunciationContent pronunciation;
  final SpeakingContent speaking;
  final List<Passage> passages;
  final List<ListeningUnit> listening;
  final WritingContent writing;

  late final Map<String, Word> wordById = {for (final w in words) w.id: w};

  List<Word> wordsOf(Level l) => [
    for (final w in words)
      if (w.level == l) w,
  ];

  List<String> get topics =>
      (words.map((w) => w.topic).toSet().toList()..sort());

  /// Quiz questions made from word data: meaning, gap-fill, definition and
  /// Bangla. Always the same for the same word (seeded) and the wrong options
  /// come from words of the same part of speech.
  List<Question> vocabQuestions(List<Word> source, {int max = 10, int seed = 0}) {
    final out = <Question>[];
    for (var i = 0; i < source.length && out.length < max; i++) {
      out.add(vocabQuestionFor(source[i], i + seed));
    }
    return out;
  }

  Question vocabQuestionFor(Word w, int variant) {
    final same = [
      for (final x in words)
        if (x.id != w.id && x.pos == w.pos) x,
    ];
    final others = [
      for (final x in words)
        if (x.id != w.id && x.pos != w.pos) x,
    ];
    final src = same.length >= 6 ? same : [...same, ...others];
    List<Word> pick() {
      final start = (w.id.hashCode.abs() + variant * 7) % src.length;
      final res = <Word>[];
      for (var k = 0; res.length < 3 && k < src.length; k++) {
        final c = src[(start + k * 5) % src.length];
        if (c.word != w.word &&
            c.meaning != w.meaning &&
            c.bangla != w.bangla &&
            !res.contains(c)) {
          res.add(c);
        }
      }
      return res;
    }

    final d = pick();
    final type = variant % 4;
    final id = '${w.id}#$type';
    switch (type) {
      case 0:
        return mcqQuestion(
          id: id,
          skill: Skill.vocabulary,
          prompt: 'What does "${w.word}" mean?',
          context: w.example,
          options: [w.meaning, for (final x in d) x.meaning],
          answer: 0,
          explanation: '${w.word} (${w.pos}): ${w.meaning}.  ${w.bangla}',
          tag: w.id,
          line: 0,
        );
      case 1:
        final blank = w.example.replaceAll(
          RegExp(RegExp.escape(w.word), caseSensitive: false),
          '_____',
        );
        if (blank == w.example) return vocabQuestionFor(w, variant + 1);
        return mcqQuestion(
          id: id,
          skill: Skill.vocabulary,
          prompt: 'Choose the word that fits the gap.',
          context: blank,
          options: [w.word, for (final x in d) x.word],
          answer: 0,
          explanation: '${w.example}  (${w.word} = ${w.meaning})',
          tag: w.id,
          line: 0,
        );
      case 2:
        return mcqQuestion(
          id: id,
          skill: Skill.vocabulary,
          prompt: 'Which word means "${w.meaning}"?',
          options: [w.word, for (final x in d) x.word],
          answer: 0,
          explanation: '${w.word}: ${w.bangla}.  ${w.example}',
          tag: w.id,
          line: 0,
        );
      default:
        return mcqQuestion(
          id: id,
          skill: Skill.vocabulary,
          prompt: 'What is the Bangla meaning of "${w.word}"?',
          context: w.example,
          options: [w.bangla, for (final x in d) x.bangla],
          answer: 0,
          explanation: '${w.word} = ${w.bangla}  (${w.meaning})',
          tag: w.id,
          line: 0,
        );
    }
  }
}
