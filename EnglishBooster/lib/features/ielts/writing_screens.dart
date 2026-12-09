import 'dart:math';

import 'package:flutter/material.dart';

import '../../content/models.dart';
import '../../core/countdown.dart';
import '../../core/services.dart';
import '../../core/theme.dart';
import '../../core/widgets.dart';
import '../../core/writing_checker.dart';
import '../quiz/quiz_screen.dart';
import 'chart_view.dart';
import 'ielts_info.dart';

class WritingHome extends StatefulWidget {
  const WritingHome({super.key});

  @override
  State<WritingHome> createState() => _WritingHomeState();
}

class _WritingHomeState extends State<WritingHome> {
  Future<void> _open(Widget w) async {
    await Navigator.of(context).push(MaterialPageRoute(builder: (_) => w));
    if (mounted) setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    final w = content.writing;
    return Scaffold(
      appBar: AppBar(title: const Text('IELTS Writing')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          ModuleHeader(
            emoji: Skill.writing.emoji,
            title: 'Task 1 and Task 2',
            subtitle:
                'Describe charts, write essays against the clock, check '
                'structure and linking words, then compare with a model answer.',
            color: Skill.writing.color,
          ),
          const SizedBox(height: 14),
          MenuCard(
            emoji: '📊',
            title: 'Task 1: describe a chart',
            subtitle: '${w.task1.length} charts: bar, line, pie, table',
            color: Skill.writing.color,
            onTap: () => _open(const Task1List()),
          ),
          MenuCard(
            emoji: '📝',
            title: 'Task 2: essays',
            subtitle: '${w.task2.length} questions with outlines and models',
            color: Skill.writing.color,
            onTap: () => _open(const Task2List()),
          ),
          const SectionTitle('Build your skills'),
          MenuCard(
            emoji: '🔗',
            title: 'Linking words',
            subtitle:
                '${w.links.length} groups: adding, contrast, cause, trends...',
            color: AppColors.primary,
            onTap: () => _open(const LinkWordsScreen()),
          ),
          MenuCard(
            emoji: '⬆️',
            title: 'Sentence upgrade drill',
            subtitle: 'Pick the more formal, more precise sentence',
            color: AppColors.primary,
            onTap: () {
              final qs = [...w.upgrades]..shuffle(Random());
              _open(
                QuizScreen(
                  title: 'Sentence upgrades',
                  skill: Skill.writing,
                  questions: qs.take(10).toList(),
                ),
              );
            },
          ),
          MenuCard(
            emoji: '🧪',
            title: 'Free writing checker',
            subtitle: 'Paste or type any essay and get instant feedback',
            color: AppColors.inkSoft,
            onTap: () => _open(
              const WritingEditorScreen(
                title: 'Free checker',
                unitId: 'write:free',
                prompt: Text('Write or paste your own answer below.'),
                minWords: 250,
                minutes: 40,
                task1: false,
              ),
            ),
          ),
          MenuCard(
            emoji: '📏',
            title: 'Band descriptors',
            subtitle: 'What examiners look for',
            color: AppColors.inkSoft,
            onTap: () => _open(const BandDescriptorsScreen()),
          ),
        ],
      ),
    );
  }
}

class Task1List extends StatefulWidget {
  const Task1List({super.key});
  @override
  State<Task1List> createState() => _Task1ListState();
}

class _Task1ListState extends State<Task1List> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Task 1 charts')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          for (final t in content.writing.task1)
            MenuCard(
              emoji: switch (t.type) {
                ChartType.bar => '📊',
                ChartType.line => '📈',
                ChartType.pie => '🥧',
                ChartType.table => '🗒️',
              },
              title: t.title,
              subtitle:
                  '${t.type.name} chart'
                  '${progress.isDone('write:${t.id}') ? '  -  done' : ''}',
              color: Skill.writing.color,
              onTap: () async {
                await Navigator.of(
                  context,
                ).push(MaterialPageRoute(builder: (_) => Task1Screen(task: t)));
                if (mounted) setState(() {});
              },
            ),
        ],
      ),
    );
  }
}

class Task2List extends StatefulWidget {
  const Task2List({super.key});
  @override
  State<Task2List> createState() => _Task2ListState();
}

class _Task2ListState extends State<Task2List> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Task 2 essays')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          for (final t in content.writing.task2)
            MenuCard(
              emoji: progress.isDone('write:${t.id}') ? '✅' : '📝',
              title: t.title,
              subtitle: t.type,
              color: Skill.writing.color,
              onTap: () async {
                await Navigator.of(
                  context,
                ).push(MaterialPageRoute(builder: (_) => Task2Screen(task: t)));
                if (mounted) setState(() {});
              },
            ),
        ],
      ),
    );
  }
}

class Task1Screen extends StatelessWidget {
  const Task1Screen({super.key, required this.task});
  final Task1 task;

  @override
  Widget build(BuildContext context) {
    return WritingEditorScreen(
      title: task.title,
      unitId: 'write:${task.id}',
      prompt: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(task.prompt, style: const TextStyle(height: 1.4)),
          const SizedBox(height: 12),
          ChartView(task: task),
        ],
      ),
      minWords: 150,
      minutes: 20,
      task1: true,
      hints: task.keyFeatures,
      hintTitle: 'Key features to mention',
      model: task.model,
    );
  }
}

class Task2Screen extends StatelessWidget {
  const Task2Screen({super.key, required this.task});
  final Task2 task;

  @override
  Widget build(BuildContext context) {
    return WritingEditorScreen(
      title: task.title,
      unitId: 'write:${task.id}',
      prompt: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Pill(task.type, color: Skill.writing.color),
          const SizedBox(height: 8),
          Text(
            task.question,
            style: const TextStyle(fontSize: 16, height: 1.4),
          ),
        ],
      ),
      minWords: 250,
      minutes: 40,
      task1: false,
      hints: task.outline,
      hintTitle: 'Plan (outline)',
      model: task.model,
    );
  }
}

class WritingEditorScreen extends StatefulWidget {
  const WritingEditorScreen({
    super.key,
    required this.title,
    required this.unitId,
    required this.prompt,
    required this.minWords,
    required this.minutes,
    required this.task1,
    this.hints = const [],
    this.hintTitle = 'Hints',
    this.model = const [],
  });

  final String title;
  final String unitId;
  final Widget prompt;
  final int minWords;
  final int minutes;
  final bool task1;
  final List<String> hints;
  final String hintTitle;
  final List<String> model;

  @override
  State<WritingEditorScreen> createState() => _WritingEditorScreenState();
}

class _WritingEditorScreenState extends State<WritingEditorScreen> {
  final _text = TextEditingController();
  final _timer = GlobalKey<CountdownState>();
  WritingReport? _report;
  bool _showHints = false;
  bool _showModel = false;
  bool _rated = false;

  @override
  void dispose() {
    _text.dispose();
    super.dispose();
  }

  void _check() {
    FocusScope.of(context).unfocus();
    _timer.currentState?.stop();
    final links = [for (final g in content.writing.links) ...g.words];
    final r = analyseWriting(
      _text.text,
      minWords: widget.minWords,
      linkWords: links,
      task1: widget.task1,
    );
    setState(() => _report = r);
    if (r.words >= 30) {
      progress.addWriting({
        'id': widget.unitId,
        'words': r.words,
        'good': r.goodCount,
        'total': r.findings.length,
      });
      progress.bump('writing_checked');
      progress.record(Skill.writing, r.goodCount * 2 >= r.findings.length);
      progress.finishUnit(
        widget.unitId,
        (r.goodCount * 100 / max(1, r.findings.length)).round(),
      );
      progress.addXp(10 + (r.words >= widget.minWords ? 10 : 0));
    }
  }

  @override
  Widget build(BuildContext context) {
    final words = countWords(_text.text);
    final enough = words >= widget.minWords;
    return Scaffold(
      appBar: AppBar(title: Text(widget.title)),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 32),
        children: [
          SoftCard(child: widget.prompt),
          const SizedBox(height: 12),
          Row(
            children: [
              Flexible(
                child: Countdown(
                  key: _timer,
                  seconds: widget.minutes * 60,
                  label: '${widget.minutes} minutes',
                  color: Skill.writing.color,
                ),
              ),
              const SizedBox(width: 8),
              Pill(
                '$words / ${widget.minWords} words',
                color: enough ? AppColors.success : AppColors.retry,
              ),
            ],
          ),
          if (widget.hints.isNotEmpty) ...[
            const SizedBox(height: 8),
            TextButton.icon(
              onPressed: () => setState(() => _showHints = !_showHints),
              icon: Icon(
                _showHints ? Icons.expand_less : Icons.lightbulb_outline,
              ),
              label: Text(
                _showHints ? 'Hide ${widget.hintTitle}' : widget.hintTitle,
              ),
            ),
            if (_showHints)
              SoftCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    for (final h in widget.hints)
                      Padding(
                        padding: const EdgeInsets.only(bottom: 4),
                        child: Text(
                          '•  $h',
                          style: const TextStyle(height: 1.35),
                        ),
                      ),
                  ],
                ),
              ),
          ],
          const SizedBox(height: 10),
          TextField(
            controller: _text,
            minLines: 12,
            maxLines: null,
            keyboardType: TextInputType.multiline,
            textCapitalization: TextCapitalization.sentences,
            onChanged: (_) => setState(() {}),
            decoration: InputDecoration(
              hintText: 'Write here. Leave a blank line between paragraphs.',
              filled: true,
              fillColor: Colors.white,
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(16),
              ),
            ),
          ),
          const SizedBox(height: 12),
          FilledButton.icon(
            icon: const Icon(Icons.fact_check_rounded),
            onPressed: words < 5 ? null : _check,
            label: const Text('Check my writing'),
          ),
          if (_report != null) _reportCard(_report!),
          if (widget.model.isNotEmpty) ...[
            const SizedBox(height: 12),
            OutlinedButton.icon(
              onPressed: () => setState(() => _showModel = !_showModel),
              icon: const Icon(Icons.menu_book_rounded),
              label: Text(
                _showModel ? 'Hide model answer' : 'Show model answer',
              ),
            ),
            if (_showModel)
              SoftCard(
                margin: const EdgeInsets.only(top: 10),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    for (final p in widget.model)
                      Padding(
                        padding: const EdgeInsets.only(bottom: 10),
                        child: Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Expanded(
                              child: Text(
                                p,
                                style: const TextStyle(
                                  fontSize: 15.5,
                                  height: 1.5,
                                ),
                              ),
                            ),
                            SpeakButton(p, size: 34),
                          ],
                        ),
                      ),
                    Text(
                      'Total: ${countWords(widget.model.join(' '))} words. Your own answer '
                      'should use similar structure, not the same sentences.',
                      style: const TextStyle(
                        color: AppColors.inkSoft,
                        fontSize: 13,
                      ),
                    ),
                  ],
                ),
              ),
          ],
          if (_report != null && !_rated) ...[
            const SizedBox(height: 12),
            OutlinedButton.icon(
              icon: const Icon(Icons.star_rate_rounded),
              label: const Text('Rate my writing against the descriptors'),
              onPressed: () async {
                final ok = await showSelfRating(
                  context,
                  kind: 'writing',
                  id: widget.unitId,
                  criteria: writingCriteria,
                );
                if (ok && mounted) setState(() => _rated = true);
              },
            ),
          ],
        ],
      ),
    );
  }

  Widget _reportCard(WritingReport r) {
    return SoftCard(
      margin: const EdgeInsets.only(top: 14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Feedback', style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: 4),
          Text(
            '${r.words} words  -  ${r.sentences} sentences  -  ${r.paragraphs} paragraphs',
            style: const TextStyle(color: AppColors.inkSoft, fontSize: 13),
          ),
          const SizedBox(height: 8),
          for (final f in r.findings)
            Padding(
              padding: const EdgeInsets.only(bottom: 6),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Icon(
                    f.good
                        ? Icons.check_circle_rounded
                        : Icons.error_outline_rounded,
                    size: 20,
                    color: f.good ? AppColors.success : AppColors.gold,
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(f.text, style: const TextStyle(height: 1.35)),
                  ),
                ],
              ),
            ),
          const SizedBox(height: 4),
          const Text(
            'This checker only measures structure, length and word use. It cannot '
            'judge ideas or grammar, so also compare with the model answer.',
            style: TextStyle(color: AppColors.inkSoft, fontSize: 12.5),
          ),
        ],
      ),
    );
  }
}

class LinkWordsScreen extends StatelessWidget {
  const LinkWordsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Linking words')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          for (final g in content.writing.links)
            SoftCard(
              margin: const EdgeInsets.only(bottom: 12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    g.category,
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      for (final w in g.words)
                        ActionChip(
                          label: Text(w),
                          onPressed: () =>
                              speech.speak(w, rate: progress.speechRate),
                        ),
                    ],
                  ),
                ],
              ),
            ),
        ],
      ),
    );
  }
}
