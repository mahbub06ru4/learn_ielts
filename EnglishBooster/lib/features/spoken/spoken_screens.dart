import 'dart:math';

import 'package:flutter/material.dart';

import '../../content/models.dart';
import '../../content/parsers.dart';
import '../../core/record_panel.dart';
import '../../core/services.dart';
import '../../core/theme.dart';
import '../../core/widgets.dart';
import '../quiz/quiz_screen.dart';

// ====================================================================
// Phrase Lab
// ====================================================================

class PhraseHome extends StatelessWidget {
  const PhraseHome({super.key});

  @override
  Widget build(BuildContext context) {
    final list = content.situations;
    return Scaffold(
      appBar: AppBar(title: const Text('Phrase Lab')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          ModuleHeader(
            emoji: '💬',
            title: '${list.length} real-life situations',
            subtitle:
                'Listen, repeat and record yourself. Every phrase has a '
                'Bangla meaning and a speaking tip.',
            color: Skill.speaking.color,
          ),
          const SizedBox(height: 14),
          for (final s in list)
            MenuCard(
              emoji: s.icon,
              title: s.title,
              subtitle: '${s.phrases.length} phrases  -  ${s.level.code}',
              color: Skill.speaking.color,
              onTap: () => Navigator.of(context).push(
                MaterialPageRoute(builder: (_) => PhraseListScreen(situation: s)),
              ),
            ),
        ],
      ),
    );
  }
}

class PhraseListScreen extends StatefulWidget {
  const PhraseListScreen({super.key, required this.situation});
  final Situation situation;

  @override
  State<PhraseListScreen> createState() => _PhraseListScreenState();
}

class _PhraseListScreenState extends State<PhraseListScreen> {
  int? _recordingFor;

  List<Question> _quiz() {
    final ph = widget.situation.phrases;
    final out = <Question>[];
    for (var i = 0; i < ph.length; i++) {
      final others = [
        for (var j = 0; j < ph.length; j++)
          if (j != i) ph[j].en,
      ];
      final rnd = Random(ph[i].en.hashCode)..nextInt(3);
      others.shuffle(rnd);
      final options = [ph[i].en, ...others.take(3)];
      if (i.isEven) {
        out.add(
          mcqQuestion(
            id: '${widget.situation.id}_m$i',
            skill: Skill.speaking,
            prompt: 'Which English phrase matches this meaning?',
            context: ph[i].bn,
            options: options,
            answer: 0,
            explanation: '${ph[i].en}\n${ph[i].tip}',
            line: 0,
          ),
        );
      } else {
        out.add(
          mcqQuestion(
            id: '${widget.situation.id}_l$i',
            skill: Skill.listening,
            prompt: 'Listen. Which phrase did you hear?',
            speak: ph[i].en,
            options: options,
            answer: 0,
            explanation: '${ph[i].en}  =  ${ph[i].bn}',
            line: 0,
          ),
        );
      }
    }
    return out;
  }

  @override
  Widget build(BuildContext context) {
    final s = widget.situation;
    final quizId = 'phrases:${s.id}';
    return Scaffold(
      appBar: AppBar(title: Text(s.title)),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          for (var i = 0; i < s.phrases.length; i++) _card(i, s.phrases[i]),
          const SizedBox(height: 8),
          FilledButton.icon(
            icon: const Icon(Icons.quiz_rounded),
            label: Text(
              progress.isDone(quizId)
                  ? 'Practise again (best ${progress.percentOf(quizId)}%)'
                  : 'Test yourself',
            ),
            onPressed: () async {
              await Navigator.of(context).push(
                MaterialPageRoute(
                  builder: (_) => QuizScreen(
                    title: s.title,
                    questions: _quiz(),
                    skill: Skill.speaking,
                    unitId: quizId,
                  ),
                ),
              );
              if (mounted) setState(() {});
            },
          ),
        ],
      ),
    );
  }

  Widget _card(int i, Phrase p) {
    final open = _recordingFor == i;
    return SoftCard(
      margin: const EdgeInsets.only(bottom: 10),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  p.en,
                  style: const TextStyle(
                    fontFamily: kDisplayFont,
                    fontWeight: FontWeight.w600,
                    fontSize: 18,
                    height: 1.3,
                  ),
                ),
              ),
              const SizedBox(width: 8),
              SpeakButton(p.en, size: 40),
              const SizedBox(width: 6),
              SpeakButton(p.en, slow: true, size: 40, color: AppColors.inkSoft),
            ],
          ),
          const SizedBox(height: 4),
          Bn(p.bn),
          if (p.tip.isNotEmpty) ...[
            const SizedBox(height: 6),
            Text(
              '💡 ${p.tip}',
              style: const TextStyle(color: AppColors.inkSoft, fontSize: 14),
            ),
          ],
          const SizedBox(height: 8),
          Align(
            alignment: Alignment.centerLeft,
            child: TextButton.icon(
              onPressed: () => setState(() => _recordingFor = open ? null : i),
              icon: Icon(open ? Icons.expand_less : Icons.mic_none_rounded),
              label: Text(open ? 'Hide recorder' : 'Say it and record'),
            ),
          ),
          if (open)
            RecordPanel(
              key: ValueKey('rec$i'),
              onTake: (_) {
                progress.bump('phrases_recorded');
                progress.addXp(2);
              },
            ),
        ],
      ),
    );
  }
}

// ====================================================================
// Dialogues
// ====================================================================

class DialogueHome extends StatelessWidget {
  const DialogueHome({super.key});

  @override
  Widget build(BuildContext context) {
    final list = content.dialogues;
    return Scaffold(
      appBar: AppBar(title: const Text('Dialogues')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          ModuleHeader(
            emoji: '🗣️',
            title: '${list.length} conversations',
            subtitle:
                'The phone speaks your partner. You choose the best reply '
                'each turn, then say it aloud.',
            color: Skill.speaking.color,
          ),
          const SizedBox(height: 14),
          for (final d in list)
            MenuCard(
              emoji: progress.isDone('dlg:${d.id}') ? '✅' : '💬',
              title: d.title,
              subtitle:
                  '${d.level.code}  -  ${d.topic}  -  ${d.turns} turns'
                  '${progress.isDone('dlg:${d.id}') ? '  -  best ${progress.percentOf('dlg:${d.id}')}%' : ''}',
              color: Skill.speaking.color,
              onTap: () => Navigator.of(context).push(
                MaterialPageRoute(builder: (_) => DialogueScreen(dialogue: d)),
              ),
            ),
        ],
      ),
    );
  }
}

class DialogueScreen extends StatefulWidget {
  const DialogueScreen({super.key, required this.dialogue});
  final Dialogue dialogue;

  @override
  State<DialogueScreen> createState() => _DialogueScreenState();
}

class _DialogueScreenState extends State<DialogueScreen> {
  final _scroll = ScrollController();
  final List<({DialogueLine line, bool mine})> _shown = [];
  int _next = 0;
  int _right = 0;
  int _tries = 0;
  bool _finished = false;
  bool _waiting = false; // waiting for the learner to pick
  List<String> _options = [];
  String? _wrongPicked;
  bool _alive = true;

  Dialogue get d => widget.dialogue;

  @override
  void initState() {
    super.initState();
    _advance();
  }

  @override
  void dispose() {
    _alive = false;
    speech.stop();
    _scroll.dispose();
    super.dispose();
  }

  void _toEnd() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scroll.hasClients) {
        _scroll.animateTo(
          _scroll.position.maxScrollExtent + 200,
          duration: const Duration(milliseconds: 250),
          curve: Curves.easeOut,
        );
      }
    });
  }

  Future<void> _advance() async {
    while (_alive && _next < d.lines.length) {
      final line = d.lines[_next];
      if (line.learner) {
        final opts = [line.text, ...line.wrongs]
          ..shuffle(Random(line.text.hashCode));
        setState(() {
          _options = opts;
          _waiting = true;
          _wrongPicked = null;
        });
        _toEnd();
        return;
      }
      setState(() => _shown.add((line: line, mine: false)));
      _toEnd();
      _next++;
      await speech.speak(line.text, rate: progress.speechRate);
    }
    if (_alive && _next >= d.lines.length) _finish();
  }

  void _pick(String text) {
    final line = d.lines[_next];
    _tries++;
    if (text == line.text) {
      _right++;
      progress.record(Skill.speaking, true);
      setState(() {
        _shown.add((line: line, mine: true));
        _waiting = false;
        _next++;
      });
      _toEnd();
      speech.speak(line.text, rate: progress.speechRate, pitch: 0.9).then((_) {
        if (_alive) _advance();
      });
    } else {
      progress.record(Skill.speaking, false);
      setState(() => _wrongPicked = text);
    }
  }

  void _finish() {
    final pct = d.turns == 0 ? 100 : (_right * 100 / max(_tries, d.turns)).round();
    progress.finishUnit('dlg:${d.id}', pct);
    progress.addXp(_right * 5 + (pct == 100 ? 10 : 0));
    progress.bump('dialogues_done');
    setState(() => _finished = true);
    _toEnd();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(d.title)),
      body: Column(
        children: [
          Expanded(
            child: ListView(
              controller: _scroll,
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
              children: [
                for (final s in _shown) _bubble(s.line, s.mine),
                if (_waiting) _chooser(),
                if (_finished) _done(),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _bubble(DialogueLine l, bool mine) {
    return Align(
      alignment: mine ? Alignment.centerRight : Alignment.centerLeft,
      child: Container(
        margin: const EdgeInsets.symmetric(vertical: 5),
        padding: const EdgeInsets.fromLTRB(14, 10, 8, 10),
        constraints: BoxConstraints(
          maxWidth: MediaQuery.of(context).size.width * 0.82,
        ),
        decoration: BoxDecoration(
          color: mine ? AppColors.primary : Colors.white,
          borderRadius: BorderRadius.circular(18),
          border: mine ? null : Border.all(color: const Color(0xFFE3E6F8)),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Flexible(
              child: Text(
                l.text,
                style: TextStyle(
                  color: mine ? Colors.white : AppColors.ink,
                  fontSize: 16.5,
                  height: 1.35,
                ),
              ),
            ),
            const SizedBox(width: 6),
            SpeakButton(
              l.text,
              size: 34,
              color: mine ? Colors.white : AppColors.primary,
            ),
          ],
        ),
      ),
    );
  }

  Widget _chooser() {
    return Padding(
      padding: const EdgeInsets.only(top: 10),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const Text(
            'Your turn: choose the best reply',
            style: TextStyle(fontWeight: FontWeight.w800, color: AppColors.inkSoft),
          ),
          const SizedBox(height: 8),
          for (final o in _options)
            SoftCard(
              margin: const EdgeInsets.only(bottom: 8),
              color: o == _wrongPicked ? AppColors.retrySoft : null,
              borderColor: o == _wrongPicked ? AppColors.retry : null,
              onTap: () => _pick(o),
              child: Text(o, style: const TextStyle(fontSize: 16)),
            ),
          if (_wrongPicked != null)
            const Text(
              'Not quite. That sentence has a grammar or politeness problem. Try another.',
              style: TextStyle(color: AppColors.retry),
            ),
        ],
      ),
    );
  }

  Widget _done() {
    final pct = d.turns == 0 ? 100 : (_right * 100 / max(_tries, d.turns)).round();
    return SoftCard(
      margin: const EdgeInsets.only(top: 14),
      child: Column(
        children: [
          Text(
            pct == 100 ? '🌟 Perfect conversation!' : '👏 Conversation finished',
            style: Theme.of(context).textTheme.titleLarge,
          ),
          const SizedBox(height: 6),
          Text('Score: $pct%  -  $_right of ${d.turns} replies right first time or after retry'),
          const SizedBox(height: 14),
          const Text(
            'Now say the whole dialogue aloud, playing your own part:',
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 8),
          const RecordPanel(),
          const SizedBox(height: 12),
          FilledButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('Done'),
          ),
        ],
      ),
    );
  }
}

// ====================================================================
// Pronunciation
// ====================================================================

class PronunciationHome extends StatelessWidget {
  const PronunciationHome({super.key});

  @override
  Widget build(BuildContext context) {
    final p = content.pronunciation;
    return Scaffold(
      appBar: AppBar(title: const Text('Pronunciation')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          ModuleHeader(
            emoji: '👂',
            title: 'Sounds, stress and rhythm',
            subtitle:
                'Minimal pairs, word stress and tips for Bengali speakers '
                'of English.',
            color: Skill.speaking.color,
          ),
          const SizedBox(height: 14),
          MenuCard(
            emoji: '🔤',
            title: 'Sound tips for Bengali speakers',
            subtitle: '${p.tips.length} tips: th, v/w, vowels, clusters...',
            color: Skill.speaking.color,
            onTap: () => _push(context, const SoundTipsScreen()),
          ),
          MenuCard(
            emoji: '🎧',
            title: 'Minimal pairs: listen and choose',
            subtitle: '${p.pairs.length} pairs such as ship / sheep',
            color: Skill.listening.color,
            onTap: () => _push(
              context,
              QuizScreen(
                title: 'Minimal pairs',
                skill: Skill.listening,
                questions: _pairQuestions(p.pairs),
                unitId: 'pron:pairs',
              ),
            ),
          ),
          MenuCard(
            emoji: '📣',
            title: 'Word stress practice',
            subtitle: '${p.stress.length} words: which syllable is strong?',
            color: Skill.speaking.color,
            onTap: () => _push(
              context,
              QuizScreen(
                title: 'Word stress',
                skill: Skill.speaking,
                questions: _stressQuestions(p.stress),
                unitId: 'pron:stress',
              ),
            ),
          ),
          MenuCard(
            emoji: '📃',
            title: 'Pairs list',
            subtitle: 'Hear every pair and its note',
            color: AppColors.inkSoft,
            onTap: () => _push(context, const PairListScreen()),
          ),
        ],
      ),
    );
  }

  static void _push(BuildContext c, Widget w) =>
      Navigator.of(c).push(MaterialPageRoute(builder: (_) => w));

  static List<Question> _pairQuestions(List<MinimalPair> pairs) {
    final list = [...pairs]..shuffle(Random(DateTime.now().day));
    final out = <Question>[];
    for (final p in list.take(12)) {
      final pickA = (p.a.hashCode + out.length).isEven;
      final heard = pickA ? p.a : p.b;
      out.add(
        mcqQuestion(
          id: 'pair_${p.a}_${p.b}_${out.length}',
          skill: Skill.listening,
          prompt: 'Listen. Which word did you hear?',
          speak: heard,
          options: [heard, pickA ? p.b : p.a],
          answer: 0,
          explanation: '${p.a} / ${p.b}: ${p.note}',
          line: 0,
        ),
      );
    }
    return out;
  }

  static List<Question> _stressQuestions(List<StressWord> words) {
    final list = [...words]..shuffle(Random(DateTime.now().day + 7));
    final out = <Question>[];
    for (final w in list.where((w) => w.syllables.length >= 2).take(12)) {
      final shown = [for (final s in w.syllables) s.toUpperCase() == s ? s : s];
      out.add(
        mcqQuestion(
          id: 'stress_${w.word}',
          skill: Skill.speaking,
          prompt: 'Which syllable is stressed in "${w.word}"?',
          context: shown.join(' - '),
          speak: w.word,
          options: List.of(w.syllables),
          answer: w.stressed,
          explanation:
              '${[for (var i = 0; i < w.syllables.length; i++) i == w.stressed ? w.syllables[i].toUpperCase() : w.syllables[i]].join('-')}. ${w.note}',
          shuffle: false,
          line: 0,
        ),
      );
    }
    return out;
  }
}

class SoundTipsScreen extends StatelessWidget {
  const SoundTipsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final tips = content.pronunciation.tips;
    return Scaffold(
      appBar: AppBar(title: const Text('Sound tips')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          for (final t in tips)
            SoftCard(
              margin: const EdgeInsets.only(bottom: 12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(t.title, style: Theme.of(context).textTheme.titleMedium),
                  const SizedBox(height: 6),
                  Text(t.body, style: const TextStyle(fontSize: 15.5)),
                  if (t.words.isNotEmpty) ...[
                    const SizedBox(height: 10),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: [for (final w in t.words) _WordChip(w)],
                    ),
                  ],
                ],
              ),
            ),
        ],
      ),
    );
  }
}

class _WordChip extends StatelessWidget {
  const _WordChip(this.word);
  final String word;

  @override
  Widget build(BuildContext context) {
    return ActionChip(
      avatar: const Icon(Icons.volume_up_rounded, size: 18),
      label: Text(word),
      onPressed: () => speech.speak(word, rate: progress.speechRate),
    );
  }
}

class PairListScreen extends StatelessWidget {
  const PairListScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final pairs = content.pronunciation.pairs;
    return Scaffold(
      appBar: AppBar(title: const Text('Minimal pairs')),
      body: ListView.builder(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        itemCount: pairs.length,
        itemBuilder: (_, i) {
          final p = pairs[i];
          return SoftCard(
            margin: const EdgeInsets.only(bottom: 10),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '${p.a}  /  ${p.b}',
                        style: Theme.of(context).textTheme.titleMedium,
                      ),
                      if (p.note.isNotEmpty)
                        Text(
                          p.note,
                          style: const TextStyle(
                            color: AppColors.inkSoft,
                            fontSize: 13.5,
                          ),
                        ),
                    ],
                  ),
                ),
                SpeakButton(p.a, size: 38),
                const SizedBox(width: 6),
                SpeakButton(p.b, size: 38, color: Skill.speaking.color),
              ],
            ),
          );
        },
      ),
    );
  }
}
