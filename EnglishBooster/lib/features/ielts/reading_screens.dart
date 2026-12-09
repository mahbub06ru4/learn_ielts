import 'package:flutter/material.dart';

import '../../content/models.dart';
import '../../core/countdown.dart';
import '../../core/services.dart';
import '../../core/theme.dart';
import '../../core/widgets.dart';
import 'exam_widgets.dart';
import 'ielts_info.dart';

String readingUnitId(Passage p) => 'read:${p.id}';

class ReadingHome extends StatefulWidget {
  const ReadingHome({super.key});

  @override
  State<ReadingHome> createState() => _ReadingHomeState();
}

class _ReadingHomeState extends State<ReadingHome> {
  @override
  Widget build(BuildContext context) {
    final list = content.passages;
    return Scaffold(
      appBar: AppBar(title: const Text('IELTS Reading')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          ModuleHeader(
            emoji: Skill.reading.emoji,
            title: '${list.length} passages',
            subtitle:
                'Timed passages with True / False / Not Given, Yes / No / Not Given, '
                'multiple choice, completion and headings questions.',
            color: Skill.reading.color,
          ),
          const SizedBox(height: 8),
          for (final l in Level.values)
            if (list.any((p) => p.level == l)) ...[
              SectionTitle('${l.code} - ${l.title}'),
              for (final p in list.where((p) => p.level == l))
                MenuCard(
                  emoji: progress.isDone(readingUnitId(p)) ? '✅' : '📖',
                  title: p.title,
                  subtitle:
                      '${p.minutes} min  -  ${p.questions.length} questions  -  ${p.topic}'
                      '${progress.isDone(readingUnitId(p)) ? '  -  best ${progress.percentOf(readingUnitId(p))}%' : ''}',
                  color: Skill.reading.color,
                  onTap: () async {
                    await Navigator.of(context).push(
                      MaterialPageRoute(builder: (_) => ReadingScreen(passage: p)),
                    );
                    if (mounted) setState(() {});
                  },
                ),
            ],
        ],
      ),
    );
  }
}

class ReadingScreen extends StatefulWidget {
  const ReadingScreen({super.key, required this.passage});
  final Passage passage;

  @override
  State<ReadingScreen> createState() => _ReadingScreenState();
}

class _ReadingScreenState extends State<ReadingScreen> {
  final _timer = GlobalKey<CountdownState>();
  int? _correct;
  int _spent = 0;

  Passage get p => widget.passage;

  void _submit(List<bool> res) {
    _spent = _timer.currentState?.elapsed ?? 0;
    _timer.currentState?.stop();
    final right = res.where((r) => r).length;
    for (final r in res) {
      progress.record(Skill.reading, r);
    }
    progress.finishUnit(readingUnitId(p), (right * 100 / res.length).round());
    progress.bump('reading_done');
    progress.addXp(right * 4 + (right == res.length ? 10 : 0));
    setState(() => _correct = right);
  }

  @override
  Widget build(BuildContext context) {
    return DefaultTabController(
      length: 2,
      child: Scaffold(
        appBar: AppBar(
          title: Text(p.title),
          bottom: const TabBar(
            tabs: [Tab(text: 'Passage'), Tab(text: 'Questions')],
          ),
        ),
        body: Column(
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 8, 20, 0),
              child: Row(
                children: [
                  Countdown(
                    key: _timer,
                    seconds: p.minutes * 60,
                    label: 'Time left',
                    color: Skill.reading.color,
                  ),
                  const Spacer(),
                  Pill(p.level.code, color: Skill.reading.color),
                ],
              ),
            ),
            Expanded(
              child: TabBarView(
                children: [
                  ListView(
                    padding: const EdgeInsets.fromLTRB(20, 12, 20, 32),
                    children: [
                      for (final para in p.paragraphs)
                        Padding(
                          padding: const EdgeInsets.only(bottom: 14),
                          child: Text(
                            para,
                            style: const TextStyle(fontSize: 16.5, height: 1.55),
                          ),
                        ),
                    ],
                  ),
                  ExamQuestions(
                    questions: p.questions,
                    skill: Skill.reading,
                    onSubmit: _submit,
                    footer: _correct == null ? null : _summary(),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _summary() {
    final n = p.questions.length;
    final band = bandFromRaw(_correct!, n, readingBands);
    return SoftCard(
      child: Column(
        children: [
          Text(
            '$_correct / $n correct',
            style: Theme.of(context).textTheme.titleLarge,
          ),
          const SizedBox(height: 4),
          Text(
            'Time used: ${CountdownState.format(_spent)}  -  scaled practice band ${band.toStringAsFixed(1)}',
            style: const TextStyle(color: AppColors.inkSoft),
          ),
          const SizedBox(height: 4),
          const Text(
            'Review each explanation above, then re-read the passage to find the evidence.',
            textAlign: TextAlign.center,
            style: TextStyle(color: AppColors.inkSoft, fontSize: 13),
          ),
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
