import 'dart:math';

import '../core/theme.dart';
import 'models.dart';

/// The content lives in plain text files (assets/content/*.txt). One line is
/// one fact; `#` starts a comment; `@name args` opens a record and the lines
/// after it belong to that record. Parsers throw [FormatException] with the
/// line number so the content tests point straight at the mistake.

class _Line {
  _Line(this.no, this.text);
  final int no;
  final String text;
}

List<_Line> _lines(String raw) {
  final out = <_Line>[];
  final all = raw.split('\n');
  for (var i = 0; i < all.length; i++) {
    final t = all[i].trim();
    if (t.isEmpty || t.startsWith('#')) continue;
    out.add(_Line(i + 1, t));
  }
  return out;
}

List<String> _fields(String s, {int? min, int? max, required int line}) {
  final f = s.split('|').map((e) => e.trim()).toList();
  if (min != null && f.length < min) {
    throw FormatException('line $line: expected at least $min fields', s);
  }
  if (max != null && f.length > max) {
    throw FormatException('line $line: expected at most $max fields', s);
  }
  return f;
}

List<String> _list(String s) =>
    s.split(';').map((e) => e.trim()).where((e) => e.isNotEmpty).toList();

/// A `key: value` line, or null.
({String key, String value})? _kv(String line) {
  final i = line.indexOf(':');
  if (i <= 0 || i > 12) return null;
  final k = line.substring(0, i);
  if (k.contains(' ')) return null;
  return (key: k, value: line.substring(i + 1).trim());
}

/// Deterministic shuffle so a question always shows the same order.
({List<String> options, int answer}) shuffleOptions(
  List<String> options,
  int answer,
  String seed,
) {
  final rnd = Random(seed.hashCode);
  final idx = List.generate(options.length, (i) => i)..shuffle(rnd);
  return (
    options: [for (final i in idx) options[i]],
    answer: idx.indexOf(answer),
  );
}

// ---------------------------------------------------------------- questions

/// `mcq | prompt | a;b;c;d | answerIndex | explanation`
Question mcqQuestion({
  required String id,
  required Skill skill,
  required String prompt,
  required List<String> options,
  required int answer,
  required String explanation,
  String? context,
  String? speak,
  String tag = '',
  bool shuffle = true,
  required int line,
}) {
  if (options.length < 2) {
    throw FormatException('line $line: a question needs 2+ options', prompt);
  }
  if (answer < 0 || answer >= options.length) {
    throw FormatException('line $line: answer index out of range', prompt);
  }
  if (options.toSet().length != options.length) {
    throw FormatException('line $line: duplicate options', prompt);
  }
  final s = shuffle
      ? shuffleOptions(options, answer, id)
      : (options: options, answer: answer);
  return Question(
    id: id,
    skill: skill,
    kind: QKind.mcq,
    prompt: prompt,
    options: s.options,
    answer: s.answer,
    explanation: explanation,
    context: context,
    speak: speak,
    tag: tag,
  );
}

const tfngOptions = ['True', 'False', 'Not Given'];
const ynngOptions = ['Yes', 'No', 'Not Given'];

/// Reads one `q:` line used by passages and listening units:
/// `tfng | statement | T/F/NG | explanation`
/// `ynng | statement | Y/N/NG | explanation`
/// `mcq | question | a;b;c;d | idx | explanation`
/// `fill | sentence with ___ | answer;alt | explanation`
/// `head | question | h1;h2;h3;h4 | idx | explanation`
Question parseQ(String body, String id, Skill skill, int line) {
  final f = _fields(body, min: 4, line: line);
  switch (f[0]) {
    case 'tfng':
    case 'ynng':
      final isT = f[0] == 'tfng';
      final code = f[2].toUpperCase();
      final idx = isT
          ? const {'T': 0, 'F': 1, 'NG': 2}[code]
          : const {'Y': 0, 'N': 1, 'NG': 2}[code];
      if (idx == null) {
        throw FormatException('line $line: bad answer "$code"', body);
      }
      return Question(
        id: id,
        skill: skill,
        kind: isT ? QKind.tfng : QKind.ynng,
        prompt: f[1],
        options: isT ? tfngOptions : ynngOptions,
        answer: idx,
        explanation: f[3],
        tag: f[0],
      );
    case 'mcq':
    case 'head':
      if (f.length < 5) {
        throw FormatException('line $line: mcq needs 5 fields', body);
      }
      return mcqQuestion(
        id: id,
        skill: skill,
        prompt: f[1],
        options: _list(f[2]),
        answer: int.tryParse(f[3]) ?? -1,
        explanation: f[4],
        tag: f[0],
        shuffle: f[0] == 'mcq',
        line: line,
      );
    case 'fill':
      final ans = _list(f[2]);
      if (ans.isEmpty || !f[1].contains('___')) {
        throw FormatException('line $line: fill needs ___ and answers', body);
      }
      return Question(
        id: id,
        skill: skill,
        kind: QKind.type,
        prompt: f[1],
        accepted: ans,
        explanation: f[3],
        tag: 'fill',
      );
  }
  throw FormatException('line $line: unknown question type "${f[0]}"', body);
}

// -------------------------------------------------------------------- vocab

/// `word|pos|level|topic|meaning|bangla|example|syn;syn`
List<Word> parseVocab(String raw) {
  final out = <Word>[];
  final seen = <String>{};
  for (final l in _lines(raw)) {
    final f = _fields(l.text, min: 7, line: l.no);
    final id = 'v_${f[0].toLowerCase().replaceAll(RegExp(r'[^a-z0-9]+'), '_')}'
        '_${f[1].toLowerCase()}';
    if (!seen.add(id)) {
      throw FormatException('line ${l.no}: duplicate word "${f[0]}"', l.text);
    }
    out.add(
      Word(
        id: id,
        word: f[0],
        pos: f[1],
        level: Level.parse(f[2]),
        topic: f[3],
        meaning: f[4],
        bangla: f[5],
        example: f[6],
        synonyms: f.length > 7 ? _list(f[7]) : const [],
      ),
    );
  }
  return out;
}

// ------------------------------------------------------------------ grammar

/// ```
/// @unit id | Title | A1
/// t: paragraph
/// r: rule || example
/// x: prompt | a;b;c;d | idx | explanation
/// f: wrong sentence | right sentence | explanation
/// o: Words in the right order.
/// ```
List<GrammarUnit> parseGrammar(String raw) {
  final units = <GrammarUnit>[];
  String? id, title;
  Level? level;
  var intro = <String>[];
  var rules = <GrammarRule>[];
  var qs = <Question>[];

  void close() {
    if (id == null) return;
    if (qs.length < 6) {
      throw FormatException('unit $id has only ${qs.length} questions');
    }
    units.add(
      GrammarUnit(
        id: id,
        title: title!,
        level: level!,
        intro: intro,
        rules: rules,
        questions: qs,
      ),
    );
    intro = [];
    rules = [];
    qs = [];
  }

  for (final l in _lines(raw)) {
    if (l.text.startsWith('@unit')) {
      close();
      final f = _fields(l.text.substring(5), min: 3, line: l.no);
      id = f[0];
      title = f[1];
      level = Level.parse(f[2]);
      continue;
    }
    if (id == null) {
      throw FormatException('line ${l.no}: text before the first @unit');
    }
    final kv = _kv(l.text);
    if (kv == null) {
      throw FormatException('line ${l.no}: expected "key: value"', l.text);
    }
    final qid = '${id}_${qs.length + 1}';
    switch (kv.key) {
      case 't':
        intro.add(kv.value);
      case 'r':
        final p = kv.value.split('||');
        rules.add(GrammarRule(p[0].trim(), p.length > 1 ? p[1].trim() : ''));
      case 'x':
        final f = _fields(kv.value, min: 4, line: l.no);
        qs.add(
          mcqQuestion(
            id: qid,
            skill: Skill.grammar,
            prompt: f[0],
            options: _list(f[1]),
            answer: int.tryParse(f[2]) ?? -1,
            explanation: f[3],
            tag: id,
            line: l.no,
          ),
        );
      case 'f':
        final f = _fields(kv.value, min: 3, line: l.no);
        qs.add(
          mcqQuestion(
            id: qid,
            skill: Skill.grammar,
            prompt: 'Which sentence is correct?',
            options: [f[1], f[0]],
            answer: 0,
            explanation: f[2],
            tag: id,
            line: l.no,
          ),
        );
      case 'o':
        final words = kv.value.split(RegExp(r'\s+'));
        if (words.length < 4) {
          throw FormatException('line ${l.no}: sentence too short', l.text);
        }
        qs.add(
          Question(
            id: qid,
            skill: Skill.grammar,
            kind: QKind.order,
            prompt: 'Put the words in the right order.',
            options: words,
            accepted: [kv.value],
            explanation: kv.value,
            tag: id,
          ),
        );
      default:
        throw FormatException('line ${l.no}: unknown key "${kv.key}"', l.text);
    }
  }
  close();
  return units;
}

// ------------------------------------------------------------------ phrases

/// `@sit id | Title | icon | A1` then `p: English | Bangla | tip`
List<Situation> parsePhrases(String raw) {
  final out = <Situation>[];
  String? id, title, icon;
  Level? level;
  var phrases = <Phrase>[];
  void close() {
    if (id == null) return;
    if (phrases.length < 5) {
      throw FormatException('situation $id has fewer than 5 phrases');
    }
    out.add(Situation(id, title!, icon!, level!, phrases));
    phrases = [];
  }

  for (final l in _lines(raw)) {
    if (l.text.startsWith('@sit')) {
      close();
      final f = _fields(l.text.substring(4), min: 4, line: l.no);
      id = f[0];
      title = f[1];
      icon = f[2];
      level = Level.parse(f[3]);
      continue;
    }
    final kv = _kv(l.text);
    if (kv == null || kv.key != 'p' || id == null) {
      throw FormatException('line ${l.no}: expected "p: ..."', l.text);
    }
    final f = _fields(kv.value, min: 2, line: l.no);
    phrases.add(Phrase(f[0], f[1], f.length > 2 ? f[2] : ''));
  }
  close();
  return out;
}

// ---------------------------------------------------------------- dialogues

/// `@dlg id | Title | Topic | A2`, then `A: text` (partner, read aloud by the
/// phone) and `Y?: right reply | wrong; wrong` (the learner's turn).
List<Dialogue> parseDialogues(String raw) {
  final out = <Dialogue>[];
  String? id, title, topic;
  Level? level;
  var lines = <DialogueLine>[];
  void close() {
    if (id == null) return;
    final d = Dialogue(id, title!, topic!, level!, lines);
    if (d.turns < 2 || lines.length < 4) {
      throw FormatException('dialogue $id is too short');
    }
    out.add(d);
    lines = [];
  }

  for (final l in _lines(raw)) {
    if (l.text.startsWith('@dlg')) {
      close();
      final f = _fields(l.text.substring(4), min: 4, line: l.no);
      id = f[0];
      title = f[1];
      topic = f[2];
      level = Level.parse(f[3]);
      continue;
    }
    final m = RegExp(r'^([A-Za-z]+)(\?)?:\s*(.*)$').firstMatch(l.text);
    if (m == null || id == null) {
      throw FormatException('line ${l.no}: bad dialogue line', l.text);
    }
    if (m.group(2) == '?') {
      final f = _fields(m.group(3)!, min: 2, line: l.no);
      final wrongs = _list(f[1]);
      if (wrongs.isEmpty) {
        throw FormatException('line ${l.no}: needs wrong replies', l.text);
      }
      lines.add(
        DialogueLine(
          speaker: m.group(1)!,
          text: f[0],
          learner: true,
          wrongs: wrongs,
        ),
      );
    } else {
      lines.add(DialogueLine(speaker: m.group(1)!, text: m.group(3)!));
    }
  }
  close();
  return out;
}

// ------------------------------------------------------------ pronunciation

class PronunciationContent {
  const PronunciationContent(this.pairs, this.stress, this.tips);
  final List<MinimalPair> pairs;
  final List<StressWord> stress;
  final List<SoundTip> tips;
}

PronunciationContent parsePronunciation(String raw) {
  final pairs = <MinimalPair>[];
  final stress = <StressWord>[];
  final tips = <SoundTip>[];
  var mode = '';
  for (final l in _lines(raw)) {
    if (l.text.startsWith('@')) {
      mode = l.text.substring(1).trim();
      if (!const ['pairs', 'stress', 'tips'].contains(mode)) {
        throw FormatException('line ${l.no}: unknown section "$mode"');
      }
      continue;
    }
    final f = _fields(l.text, min: 2, line: l.no);
    switch (mode) {
      case 'pairs':
        pairs.add(MinimalPair(f[0], f[1], f.length > 2 ? f[2] : ''));
      case 'stress':
        final syl = f[1].split('-');
        final at = int.tryParse(f[2]) ?? -1;
        if (at < 0 || at >= syl.length) {
          throw FormatException('line ${l.no}: stress index', l.text);
        }
        stress.add(StressWord(f[0], syl, at, f.length > 3 ? f[3] : ''));
      case 'tips':
        if (f.length < 3) {
          throw FormatException('line ${l.no}: tip needs 3 fields', l.text);
        }
        tips.add(SoundTip(f[0], f[1], _list(f[2])));
      default:
        throw FormatException('line ${l.no}: line before a section', l.text);
    }
  }
  return PronunciationContent(pairs, stress, tips);
}

// ---------------------------------------------------------- ielts speaking

class SpeakingContent {
  const SpeakingContent(this.part1, this.cards, this.part3, this.banks);
  final List<Part1Topic> part1;
  final List<CueCard> cards;
  final List<Part3Set> part3;
  final List<PhraseBank> banks;
}

SpeakingContent parseSpeaking(String raw) {
  final part1 = <Part1Topic>[];
  final cards = <CueCard>[];
  final part3 = <Part3Set>[];
  final banks = <PhraseBank>[];

  String mode = '';
  String name = '';
  var qs = <SpeakingQuestion>[];
  // cue card state
  String cid = '', ccat = '', ctitle = '', cprompt = '', cfollow = '';
  var cpoints = <String>[];
  var csample = <String>[];

  void closeBlock() {
    switch (mode) {
      case 'p1':
        if (qs.length < 3) throw FormatException('p1 "$name": < 3 questions');
        part1.add(Part1Topic(name, qs));
      case 'p3':
        if (qs.length < 3) throw FormatException('p3 "$name": < 3 questions');
        part3.add(Part3Set(name, qs));
      case 'p2':
        if (cpoints.length < 3 || cprompt.isEmpty || csample.isEmpty) {
          throw FormatException('cue card $cid is incomplete');
        }
        cards.add(
          CueCard(
            id: cid,
            category: ccat,
            title: ctitle,
            prompt: cprompt,
            points: cpoints,
            sample: csample,
            followUp: cfollow,
          ),
        );
    }
    qs = [];
    cpoints = [];
    csample = [];
    cprompt = '';
    cfollow = '';
    mode = '';
  }

  for (final l in _lines(raw)) {
    if (l.text.startsWith('@')) {
      closeBlock();
      final sp = l.text.indexOf(' ');
      final kind = sp < 0 ? l.text.substring(1) : l.text.substring(1, sp);
      final rest = sp < 0 ? '' : l.text.substring(sp + 1).trim();
      mode = kind;
      switch (kind) {
        case 'p1' || 'p3':
          name = rest;
        case 'p2':
          final f = _fields(rest, min: 3, line: l.no);
          cid = f[0];
          ccat = f[1];
          ctitle = f[2];
        case 'bank':
          break;
        default:
          throw FormatException('line ${l.no}: unknown block "$kind"', l.text);
      }
      continue;
    }
    if (mode == 'bank') {
      final f = _fields(l.text, min: 2, line: l.no);
      banks.add(PhraseBank(f[0], _list(f[1])));
      continue;
    }
    final kv = _kv(l.text);
    if (kv == null) {
      throw FormatException('line ${l.no}: expected "key: value"', l.text);
    }
    switch (mode) {
      case 'p1' || 'p3':
        if (kv.key != 'q') {
          throw FormatException('line ${l.no}: expected q:', l.text);
        }
        final f = _fields(kv.value, line: l.no);
        qs.add(SpeakingQuestion(f[0], f.length > 1 ? f[1] : ''));
      case 'p2':
        switch (kv.key) {
          case 'c':
            cprompt = kv.value;
          case 's':
            cpoints.add(kv.value);
          case 'a':
            csample.add(kv.value);
          case 'f':
            cfollow = kv.value;
          default:
            throw FormatException('line ${l.no}: unknown key', l.text);
        }
      default:
        throw FormatException('line ${l.no}: line outside a block', l.text);
    }
  }
  closeBlock();
  return SpeakingContent(part1, cards, part3, banks);
}

// ------------------------------------------------------------------ reading

/// `@passage id | Title | B1 | 12 | topic`, `p:` paragraphs and `q:` lines.
List<Passage> parseReading(String raw) {
  final out = <Passage>[];
  String? id, title, topic;
  Level? level;
  var minutes = 10;
  var paras = <String>[];
  var qs = <Question>[];
  void close() {
    if (id == null) return;
    if (paras.length < 3 || qs.length < 5) {
      throw FormatException('passage $id needs 3+ paragraphs, 5+ questions');
    }
    out.add(
      Passage(
        id: id,
        title: title!,
        level: level!,
        minutes: minutes,
        topic: topic!,
        paragraphs: paras,
        questions: qs,
      ),
    );
    paras = [];
    qs = [];
  }

  for (final l in _lines(raw)) {
    if (l.text.startsWith('@passage')) {
      close();
      final f = _fields(l.text.substring(8), min: 5, line: l.no);
      id = f[0];
      title = f[1];
      level = Level.parse(f[2]);
      minutes = int.parse(f[3]);
      topic = f[4];
      continue;
    }
    final kv = _kv(l.text);
    if (kv == null || id == null) {
      throw FormatException('line ${l.no}: expected p: or q:', l.text);
    }
    if (kv.key == 'p') {
      paras.add(kv.value);
    } else if (kv.key == 'q') {
      qs.add(parseQ(kv.value, '${id}_q${qs.length + 1}', Skill.reading, l.no));
    } else {
      throw FormatException('line ${l.no}: unknown key', l.text);
    }
  }
  close();
  return out;
}

// ---------------------------------------------------------------- listening

/// `@listen id | Title | B1 | 1 | scene`, `A: line` speakers, `q:` lines.
List<ListeningUnit> parseListening(String raw) {
  final out = <ListeningUnit>[];
  String? id, title, scene;
  Level? level;
  var part = 1;
  var lines = <({String speaker, String text})>[];
  var qs = <Question>[];
  void close() {
    if (id == null) return;
    if (lines.length < 4 || qs.length < 4) {
      throw FormatException('listening $id needs 4+ lines, 4+ questions');
    }
    out.add(
      ListeningUnit(
        id: id,
        title: title!,
        level: level!,
        part: part,
        scene: scene!,
        lines: lines,
        questions: qs,
      ),
    );
    lines = [];
    qs = [];
  }

  for (final l in _lines(raw)) {
    if (l.text.startsWith('@listen')) {
      close();
      final f = _fields(l.text.substring(7), min: 5, line: l.no);
      id = f[0];
      title = f[1];
      level = Level.parse(f[2]);
      part = int.parse(f[3]);
      scene = f[4];
      continue;
    }
    final kv = _kv(l.text);
    if (kv == null || id == null) {
      throw FormatException('line ${l.no}: bad line', l.text);
    }
    if (kv.key == 'q') {
      qs.add(
        parseQ(kv.value, '${id}_q${qs.length + 1}', Skill.listening, l.no),
      );
    } else {
      lines.add((speaker: kv.key, text: kv.value));
    }
  }
  close();
  return out;
}

// ------------------------------------------------------------------ writing

class WritingContent {
  const WritingContent(this.task1, this.task2, this.links, this.upgrades);
  final List<Task1> task1;
  final List<Task2> task2;
  final List<LinkGroup> links;
  final List<Question> upgrades;
}

WritingContent parseWriting(String raw) {
  final t1 = <Task1>[];
  final t2 = <Task2>[];
  final links = <LinkGroup>[];
  final upgrades = <Question>[];

  var mode = '';
  String id = '', type = '', title = '';
  var prompt = '', unit = '', question = '';
  var cats = <String>[];
  var series = <Series>[];
  var key = <String>[];
  var model = <String>[];
  var outline = <String>[];

  void close() {
    if (mode == 'task1') {
      if (cats.isEmpty || series.isEmpty || key.length < 3 || model.isEmpty) {
        throw FormatException('task1 $id is incomplete');
      }
      for (final s in series) {
        if (s.values.length != cats.length) {
          throw FormatException('task1 $id: series "${s.name}" length');
        }
      }
      t1.add(
        Task1(
          id: id,
          type: ChartType.values.firstWhere((c) => c.name == type),
          title: title,
          prompt: prompt,
          unit: unit,
          categories: cats,
          series: series,
          keyFeatures: key,
          model: model,
        ),
      );
    } else if (mode == 'task2') {
      if (question.isEmpty || outline.length < 3 || model.length < 3) {
        throw FormatException('task2 $id is incomplete');
      }
      t2.add(
        Task2(
          id: id,
          type: type,
          title: title,
          question: question,
          outline: outline,
          model: model,
        ),
      );
    }
    cats = [];
    series = [];
    key = [];
    model = [];
    outline = [];
    prompt = '';
    unit = '';
    question = '';
    mode = '';
  }

  for (final l in _lines(raw)) {
    if (l.text.startsWith('@')) {
      close();
      final sp = l.text.indexOf(' ');
      final kind = sp < 0 ? l.text.substring(1) : l.text.substring(1, sp);
      final rest = sp < 0 ? '' : l.text.substring(sp + 1).trim();
      mode = kind;
      if (kind == 'task1' || kind == 'task2') {
        final f = _fields(rest, min: 3, line: l.no);
        id = f[0];
        type = f[1];
        title = f[2];
        if (kind == 'task1' &&
            !ChartType.values.any((c) => c.name == type)) {
          throw FormatException('line ${l.no}: unknown chart "$type"');
        }
      } else if (kind == 'links') {
        final f = _fields(rest, min: 2, line: l.no);
        links.add(LinkGroup(f[0], _list(f[1])));
      } else if (kind == 'upgrade') {
        // basic sentence | better sentence | why
        final f = _fields(rest, min: 3, line: l.no);
        upgrades.add(
          mcqQuestion(
            id: 'upg_${upgrades.length + 1}',
            skill: Skill.writing,
            prompt: 'Which sentence sounds better in an IELTS essay?',
            options: [f[1], f[0]],
            answer: 0,
            explanation: f[2],
            tag: 'upgrade',
            line: l.no,
          ),
        );
      } else {
        throw FormatException('line ${l.no}: unknown block "$kind"', l.text);
      }
      continue;
    }
    final kv = _kv(l.text);
    if (kv == null) {
      throw FormatException('line ${l.no}: expected "key: value"', l.text);
    }
    switch (kv.key) {
      case 'prompt':
        prompt = kv.value;
      case 'unit':
        unit = kv.value;
      case 'cats':
        cats = _list(kv.value);
      case 'series':
        final f = _fields(kv.value, min: 2, line: l.no);
        series.add(
          Series(f[0], [for (final v in _list(f[1])) double.parse(v)]),
        );
      case 'key':
        key.add(kv.value);
      case 'model' || 'm':
        model.add(kv.value);
      case 'q':
        question = kv.value;
      case 'o':
        outline.add(kv.value);
      default:
        throw FormatException('line ${l.no}: unknown key "${kv.key}"', l.text);
    }
  }
  close();
  return WritingContent(t1, t2, links, upgrades);
}
