import 'dart:math';

import 'package:flutter/material.dart';

import '../../content/models.dart';
import '../../core/countdown.dart';
import '../../core/record_panel.dart';
import '../../core/services.dart';
import '../../core/theme.dart';
import '../../core/widgets.dart';
import 'ielts_info.dart';

/// One thing the examiner asks.
class SpeakStep {
  const SpeakStep({
    required this.part,
    required this.text,
    this.points = const [],
    this.hint = '',
    this.sample = const [],
    this.followUp = '',
    this.seconds = 30,
    this.prep = 0,
  });

  final int part;
  final String text;
  final List<String> points;
  final String hint;
  final List<String> sample;
  final String followUp;
  final int seconds; // suggested answer length
  final int prep; // preparation time (Part 2)
}

List<SpeakStep> part1Steps(Part1Topic t) => [
  for (final q in t.questions)
    SpeakStep(part: 1, text: q.text, sample: q.sample.isEmpty ? [] : [q.sample], seconds: 25),
];

List<SpeakStep> part3Steps(Part3Set s) => [
  for (final q in s.questions)
    SpeakStep(part: 3, text: q.text, hint: q.sample, seconds: 45),
];

SpeakStep cueStep(CueCard c) => SpeakStep(
  part: 2,
  text: c.prompt,
  points: c.points,
  sample: c.sample,
  followUp: c.followUp,
  seconds: 120,
  prep: 60,
);

class SpeakingHome extends StatefulWidget {
  const SpeakingHome({super.key});

  @override
  State<SpeakingHome> createState() => _SpeakingHomeState();
}

class _SpeakingHomeState extends State<SpeakingHome> {
  Future<void> _open(Widget w) async {
    await Navigator.of(context).push(MaterialPageRoute(builder: (_) => w));
    if (mounted) setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    final s = content.speaking;
    return Scaffold(
      appBar: AppBar(title: const Text('IELTS Speaking')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          ModuleHeader(
            emoji: Skill.speaking.emoji,
            title: 'Parts 1, 2 and 3',
            subtitle:
                'The phone is your examiner. Record your answers, compare '
                'with model answers and rate yourself on the four criteria.',
            color: Skill.speaking.color,
          ),
          const SizedBox(height: 14),
          MenuCard(
            emoji: '🎓',
            title: 'Mock interview (about 10 minutes)',
            subtitle: 'Part 1, a cue card and Part 3 in one go',
            color: AppColors.primary,
            onTap: () => _open(const MockInterviewLauncher()),
          ),
          const SectionTitle('Practise by part'),
          MenuCard(
            emoji: '1️⃣',
            title: 'Part 1: familiar topics',
            subtitle: '${s.part1.length} topics with sample answers',
            color: Skill.speaking.color,
            onTap: () => _open(Part1List(topics: s.part1)),
          ),
          MenuCard(
            emoji: '2️⃣',
            title: 'Part 2: cue cards',
            subtitle: '${s.cards.length} cards, 1 min prep + 2 min talk',
            color: Skill.speaking.color,
            onTap: () => _open(CueCardList(cards: s.cards)),
          ),
          MenuCard(
            emoji: '3️⃣',
            title: 'Part 3: discussion',
            subtitle: '${s.part3.length} sets with idea hints',
            color: Skill.speaking.color,
            onTap: () => _open(Part3List(sets: s.part3)),
          ),
          const SectionTitle('Tools'),
          MenuCard(
            emoji: '🧰',
            title: 'Useful phrase bank',
            subtitle: '${s.banks.length} categories: opinions, hesitating, comparing...',
            color: AppColors.inkSoft,
            onTap: () => _open(PhraseBankScreen(banks: s.banks)),
          ),
          MenuCard(
            emoji: '📏',
            title: 'Band descriptors',
            subtitle: 'What examiners look for at each band',
            color: AppColors.inkSoft,
            onTap: () => _open(const BandDescriptorsScreen()),
          ),
        ],
      ),
    );
  }
}

class Part1List extends StatefulWidget {
  const Part1List({super.key, required this.topics});
  final List<Part1Topic> topics;

  @override
  State<Part1List> createState() => _Part1ListState();
}

class _Part1ListState extends State<Part1List> {
  List<Part1Topic> get topics => widget.topics;
  void onBack() {
    if (mounted) setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Part 1 topics')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          for (final t in topics)
            MenuCard(
              emoji: progress.isDone('sp1:${t.name}') ? '✅' : '🎤',
              title: t.name,
              subtitle: '${t.questions.length} questions',
              color: Skill.speaking.color,
              onTap: () async {
                await Navigator.of(context).push(
                  MaterialPageRoute(
                    builder: (_) => SpeakPracticeScreen(
                      title: t.name,
                      unitId: 'sp1:${t.name}',
                      steps: part1Steps(t),
                    ),
                  ),
                );
                onBack();
              },
            ),
        ],
      ),
    );
  }
}

class Part3List extends StatelessWidget {
  const Part3List({super.key, required this.sets});
  final List<Part3Set> sets;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Part 3 sets')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          for (final s in sets)
            MenuCard(
              emoji: progress.isDone('sp3:${s.topic}') ? '✅' : '💭',
              title: s.topic,
              subtitle: '${s.questions.length} discussion questions',
              color: Skill.speaking.color,
              onTap: () => Navigator.of(context).push(
                MaterialPageRoute(
                  builder: (_) => SpeakPracticeScreen(
                    title: s.topic,
                    unitId: 'sp3:${s.topic}',
                    steps: part3Steps(s),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

class CueCardList extends StatelessWidget {
  const CueCardList({super.key, required this.cards});
  final List<CueCard> cards;

  @override
  Widget build(BuildContext context) {
    final cats = <String>[];
    for (final c in cards) {
      if (!cats.contains(c.category)) cats.add(c.category);
    }
    return Scaffold(
      appBar: AppBar(title: const Text('Part 2 cue cards')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          for (final cat in cats) ...[
            SectionTitle(cat),
            for (final c in cards.where((c) => c.category == cat))
              MenuCard(
                emoji: progress.isDone('sp2:${c.id}') ? '✅' : '🗂️',
                title: c.title,
                subtitle: c.prompt,
                color: Skill.speaking.color,
                onTap: () => Navigator.of(context).push(
                  MaterialPageRoute(
                    builder: (_) => SpeakPracticeScreen(
                      title: c.title,
                      unitId: 'sp2:${c.id}',
                      steps: [cueStep(c)],
                    ),
                  ),
                ),
              ),
          ],
        ],
      ),
    );
  }
}

/// Picks random content and starts a full mock interview.
class MockInterviewLauncher extends StatelessWidget {
  const MockInterviewLauncher({super.key});

  @override
  Widget build(BuildContext context) {
    final rnd = Random();
    final s = content.speaking;
    final p1 = s.part1[rnd.nextInt(s.part1.length)];
    final card = s.cards[rnd.nextInt(s.cards.length)];
    final p3 = s.part3[rnd.nextInt(s.part3.length)];
    final steps = [
      ...part1Steps(p1).take(4),
      cueStep(card),
      ...part3Steps(p3).take(3),
    ];
    return SpeakPracticeScreen(
      title: 'Mock interview',
      unitId: 'sp_mock',
      steps: steps,
      mock: true,
    );
  }
}

class SpeakPracticeScreen extends StatefulWidget {
  const SpeakPracticeScreen({
    super.key,
    required this.title,
    required this.unitId,
    required this.steps,
    this.mock = false,
  });

  final String title;
  final String unitId;
  final List<SpeakStep> steps;
  final bool mock;

  @override
  State<SpeakPracticeScreen> createState() => _SpeakPracticeScreenState();
}

class _SpeakPracticeScreenState extends State<SpeakPracticeScreen> {
  int _i = 0;
  int _takes = 0;
  bool _showSample = false;
  bool _prepDone = false;
  Key _stepKey = UniqueKey();

  SpeakStep get step => widget.steps[_i];

  @override
  void initState() {
    super.initState();
    _autoAsk();
  }

  @override
  void dispose() {
    speech.stop();
    super.dispose();
  }

  void _autoAsk() {
    if (step.part != 2) {
      Future.delayed(const Duration(milliseconds: 400), () {
        if (mounted) speech.speak(step.text, rate: progress.speechRate);
      });
    }
  }

  Future<void> _next() async {
    await speech.stop();
    if (_i + 1 < widget.steps.length) {
      setState(() {
        _i++;
        _showSample = false;
        _prepDone = false;
        _stepKey = UniqueKey();
      });
      _autoAsk();
      return;
    }
    await _finish();
  }

  Future<void> _finish() async {
    progress.finishUnit(widget.unitId, 100);
    progress.bump('speaking_sessions');
    progress.record(Skill.speaking, _takes > 0);
    progress.addXp(5 + _takes * 3);
    if (!mounted) return;
    await showSelfRating(
      context,
      kind: 'speaking',
      id: widget.unitId,
      criteria: speakingCriteria,
    );
    if (mounted) Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    final s = step;
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.title),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 16),
            child: Center(
              child: Pill('${_i + 1}/${widget.steps.length}'),
            ),
          ),
        ],
      ),
      body: ListView(
        key: _stepKey,
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          ThickBar(
            value: (_i + 1) / widget.steps.length,
            color: Skill.speaking.color,
          ),
          const SizedBox(height: 14),
          SoftCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Pill('Part ${s.part}', color: Skill.speaking.color),
                    const Spacer(),
                    SpeakButton(s.text, size: 40),
                  ],
                ),
                const SizedBox(height: 10),
                Text(
                  s.text,
                  style: const TextStyle(
                    fontFamily: kDisplayFont,
                    fontWeight: FontWeight.w600,
                    fontSize: 19,
                    height: 1.35,
                  ),
                ),
                if (s.points.isNotEmpty) ...[
                  const SizedBox(height: 10),
                  const Text(
                    'You should say:',
                    style: TextStyle(fontWeight: FontWeight.w800),
                  ),
                  for (final p in s.points)
                    Padding(
                      padding: const EdgeInsets.only(top: 4),
                      child: Text('•  $p', style: const TextStyle(fontSize: 15.5)),
                    ),
                ],
                if (s.hint.isNotEmpty) ...[
                  const SizedBox(height: 10),
                  Text(
                    '💡 Ideas: ${s.hint}',
                    style: const TextStyle(color: AppColors.inkSoft),
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(height: 14),
          if (s.prep > 0 && !_prepDone)
            SoftCard(
              child: Column(
                children: [
                  Countdown(
                    seconds: s.prep,
                    label: 'Preparation time',
                    color: AppColors.gold,
                    onDone: () => setState(() => _prepDone = true),
                  ),
                  const SizedBox(height: 6),
                  const Text(
                    'Make quick notes: one key word for each bullet point.',
                    style: TextStyle(color: AppColors.inkSoft, fontSize: 13.5),
                  ),
                  TextButton(
                    onPressed: () => setState(() => _prepDone = true),
                    child: const Text('Skip preparation'),
                  ),
                ],
              ),
            )
          else
            SoftCard(
              child: Column(
                children: [
                  Countdown(
                    seconds: s.seconds,
                    label: s.part == 2 ? 'Talk for up to 2 minutes' : 'Aim for ~${s.seconds}s',
                    color: Skill.speaking.color,
                  ),
                  const SizedBox(height: 12),
                  RecordPanel(onTake: (_) => setState(() => _takes++)),
                ],
              ),
            ),
          const SizedBox(height: 12),
          if (s.sample.isNotEmpty)
            OutlinedButton.icon(
              onPressed: () => setState(() => _showSample = !_showSample),
              icon: Icon(_showSample ? Icons.visibility_off : Icons.visibility),
              label: Text(_showSample ? 'Hide model answer' : 'Show model answer'),
            ),
          if (_showSample)
            SoftCard(
              margin: const EdgeInsets.only(top: 10),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  for (final p in s.sample)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 8),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Expanded(
                            child: Text(p, style: const TextStyle(fontSize: 15.5, height: 1.45)),
                          ),
                          SpeakButton(p, size: 36),
                        ],
                      ),
                    ),
                  if (s.followUp.isNotEmpty)
                    Text(
                      'Examiner follow-up: ${s.followUp}',
                      style: const TextStyle(
                        fontStyle: FontStyle.italic,
                        color: AppColors.inkSoft,
                      ),
                    ),
                ],
              ),
            ),
          const SizedBox(height: 16),
          FilledButton(
            onPressed: _next,
            child: Text(_i + 1 < widget.steps.length ? 'Next question' : 'Finish and rate myself'),
          ),
        ],
      ),
    );
  }
}

class PhraseBankScreen extends StatelessWidget {
  const PhraseBankScreen({super.key, required this.banks});
  final List<PhraseBank> banks;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Phrase bank')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          for (final b in banks)
            SoftCard(
              margin: const EdgeInsets.only(bottom: 12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(b.category, style: Theme.of(context).textTheme.titleMedium),
                  const SizedBox(height: 8),
                  for (final p in b.phrases)
                    InkWell(
                      onTap: () => speech.speak(p, rate: progress.speechRate),
                      child: Padding(
                        padding: const EdgeInsets.symmetric(vertical: 6),
                        child: Row(
                          children: [
                            const Icon(
                              Icons.volume_up_rounded,
                              size: 18,
                              color: AppColors.primary,
                            ),
                            const SizedBox(width: 8),
                            Expanded(child: Text(p, style: const TextStyle(fontSize: 15.5))),
                          ],
                        ),
                      ),
                    ),
                ],
              ),
            ),
        ],
      ),
    );
  }
}
