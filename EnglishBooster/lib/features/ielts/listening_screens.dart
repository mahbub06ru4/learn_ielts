import 'package:flutter/material.dart';

import '../../content/models.dart';
import '../../core/services.dart';
import '../../core/theme.dart';
import '../../core/widgets.dart';
import 'exam_widgets.dart';
import 'ielts_info.dart';

String listeningUnitId(ListeningUnit u) => 'listen:${u.id}';

class ListeningHome extends StatefulWidget {
  const ListeningHome({super.key});

  @override
  State<ListeningHome> createState() => _ListeningHomeState();
}

class _ListeningHomeState extends State<ListeningHome> {
  @override
  Widget build(BuildContext context) {
    final list = content.listening;
    return Scaffold(
      appBar: AppBar(title: const Text('IELTS Listening')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          ModuleHeader(
            emoji: Skill.listening.emoji,
            title: '${list.length} recordings',
            subtitle:
                'Voices are made by your phone, offline. Turn on exam style in '
                'Settings to hear each recording only once.',
            color: Skill.listening.color,
          ),
          const SizedBox(height: 8),
          for (var part = 1; part <= 4; part++)
            if (list.any((u) => u.part == part)) ...[
              SectionTitle(_partTitle(part)),
              for (final u in list.where((u) => u.part == part))
                MenuCard(
                  emoji: progress.isDone(listeningUnitId(u)) ? '✅' : '🎧',
                  title: u.title,
                  subtitle:
                      '${u.level.code}  -  ${u.questions.length} questions'
                      '${progress.isDone(listeningUnitId(u)) ? '  -  best ${progress.percentOf(listeningUnitId(u))}%' : ''}',
                  color: Skill.listening.color,
                  onTap: () async {
                    await Navigator.of(context).push(
                      MaterialPageRoute(builder: (_) => ListeningScreen(unit: u)),
                    );
                    if (mounted) setState(() {});
                  },
                ),
            ],
        ],
      ),
    );
  }

  static String _partTitle(int p) => switch (p) {
    1 => 'Part 1 - everyday conversation',
    2 => 'Part 2 - everyday talk',
    3 => 'Part 3 - academic discussion',
    _ => 'Part 4 - academic lecture',
  };
}

class ListeningScreen extends StatefulWidget {
  const ListeningScreen({super.key, required this.unit});
  final ListeningUnit unit;

  @override
  State<ListeningScreen> createState() => _ListeningScreenState();
}

class _ListeningScreenState extends State<ListeningScreen> {
  int _token = 0;
  bool _playing = false;
  int _plays = 0;
  int? _correct;

  ListeningUnit get u => widget.unit;
  bool get _examStyle => progress.examStyleListening;
  bool get _canPlay => _correct != null || !_examStyle || _plays == 0;

  /// Different pitch for each speaker so the voices can be told apart.
  double _pitch(String speaker) => switch (speaker) {
    'A' => 1.15,
    'B' => 0.8,
    'C' => 1.0,
    _ => 1.0,
  };

  Future<void> _play() async {
    if (_playing) {
      _token++;
      await speech.stop();
      setState(() => _playing = false);
      return;
    }
    final mine = ++_token;
    setState(() {
      _playing = true;
      _plays++;
    });
    for (var i = 0; i < u.lines.length; i++) {
      if (mine != _token || !mounted) return;
      final l = u.lines[i];
      await speech.speak(
        l.text,
        rate: progress.speechRate,
        pitch: _pitch(l.speaker),
      );
      await Future<void>.delayed(const Duration(milliseconds: 350));
    }
    if (mine == _token && mounted) {
      setState(() => _playing = false);
    }
  }

  @override
  void dispose() {
    _token++;
    speech.stop();
    super.dispose();
  }

  void _submit(List<bool> res) {
    _token++;
    speech.stop();
    final right = res.where((r) => r).length;
    for (final r in res) {
      progress.record(Skill.listening, r);
    }
    progress.finishUnit(listeningUnitId(u), (right * 100 / res.length).round());
    progress.bump('listening_done');
    progress.addXp(right * 4 + (right == res.length ? 10 : 0));
    setState(() {
      _playing = false;
      _correct = right;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(u.title)),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 4, 20, 0),
            child: SoftCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Pill('Part ${u.part}', color: Skill.listening.color),
                      const SizedBox(width: 8),
                      Pill(u.level.code, color: AppColors.inkSoft),
                      if (_examStyle) ...[
                        const SizedBox(width: 8),
                        const Pill('Exam style: once', color: AppColors.retry),
                      ],
                    ],
                  ),
                  const SizedBox(height: 8),
                  Text(
                    u.scene,
                    style: const TextStyle(color: AppColors.inkSoft),
                  ),
                  const SizedBox(height: 10),
                  FilledButton.icon(
                    style: FilledButton.styleFrom(
                      backgroundColor: Skill.listening.color,
                    ),
                    onPressed: (_canPlay || _playing) ? _play : null,
                    icon: Icon(
                      _playing ? Icons.stop_rounded : Icons.play_arrow_rounded,
                    ),
                    label: Text(
                      _playing
                          ? 'Stop'
                          : _plays == 0
                          ? 'Play recording'
                          : 'Play again',
                    ),
                  ),
                ],
              ),
            ),
          ),
          Expanded(
            child: ExamQuestions(
              questions: u.questions,
              skill: Skill.listening,
              onSubmit: _submit,
              footer: _correct == null ? null : _summary(),
            ),
          ),
        ],
      ),
    );
  }

  Widget _summary() {
    final n = u.questions.length;
    final band = bandFromRaw(_correct!, n, listeningBands);
    return Column(
      children: [
        SoftCard(
          child: Column(
            children: [
              Text(
                '$_correct / $n correct',
                style: Theme.of(context).textTheme.titleLarge,
              ),
              Text(
                'Scaled practice band ${band.toStringAsFixed(1)}',
                style: const TextStyle(color: AppColors.inkSoft),
              ),
            ],
          ),
        ),
        const SectionTitle('Transcript'),
        for (final l in u.lines)
          SoftCard(
            margin: const EdgeInsets.only(bottom: 8),
            padding: const EdgeInsets.fromLTRB(14, 10, 8, 10),
            child: Row(
              children: [
                Expanded(
                  child: Text(
                    u.lines.map((x) => x.speaker).toSet().length > 1
                        ? '${l.speaker}: ${l.text}'
                        : l.text,
                    style: const TextStyle(height: 1.4),
                  ),
                ),
                SpeakButton(l.text, size: 34, pitch: _pitch(l.speaker)),
              ],
            ),
          ),
        const SizedBox(height: 8),
        FilledButton(
          onPressed: () => Navigator.of(context).pop(),
          child: const Text('Done'),
        ),
      ],
    );
  }
}
