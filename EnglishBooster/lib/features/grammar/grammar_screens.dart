import 'package:flutter/material.dart';

import '../../content/models.dart';
import '../../core/services.dart';
import '../../core/theme.dart';
import '../../core/widgets.dart';
import '../quiz/quiz_screen.dart';

String grammarUnitId(GrammarUnit u) => 'grammar:${u.id}';

/// Grammar units grouped by CEFR level.
class GrammarHome extends StatefulWidget {
  const GrammarHome({super.key});

  @override
  State<GrammarHome> createState() => _GrammarHomeState();
}

class _GrammarHomeState extends State<GrammarHome> {
  Future<void> _open(Widget w) async {
    await Navigator.of(context).push(MaterialPageRoute(builder: (_) => w));
    if (mounted) setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    final units = content.grammar;
    final done = units.where((u) => progress.isDone(grammarUnitId(u))).length;
    return Scaffold(
      appBar: AppBar(title: const Text('Grammar')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          ModuleHeader(
            emoji: Skill.grammar.emoji,
            title: '${units.length} units',
            subtitle:
                'Short lessons and practice, ordered by CEFR level. '
                '$done of ${units.length} units completed.',
            color: Skill.grammar.color,
          ),
          for (final l in Level.values) ...[
            if (units.any((u) => u.level == l)) ...[
              SectionTitle(
                '${l.code} - ${l.title}',
                trailing: Pill('IELTS ${l.ieltsHint}', color: AppColors.inkSoft),
              ),
              for (final u in units.where((u) => u.level == l)) _tile(u),
            ],
          ],
        ],
      ),
    );
  }

  Widget _tile(GrammarUnit u) {
    final pct = progress.percentOf(grammarUnitId(u));
    return MenuCard(
      emoji: pct >= 90
          ? '🌟'
          : pct >= 0
          ? '✅'
          : '🧩',
      title: u.title,
      subtitle: pct >= 0
          ? 'Best score $pct%  -  ${u.questions.length} questions'
          : '${u.rules.length} rules  -  ${u.questions.length} questions',
      color: Skill.grammar.color,
      onTap: () => _open(GrammarLessonScreen(unit: u)),
    );
  }
}

class GrammarLessonScreen extends StatelessWidget {
  const GrammarLessonScreen({super.key, required this.unit});
  final GrammarUnit unit;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(unit.title)),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          Row(
            children: [
              Pill(unit.level.code, color: Skill.grammar.color),
              const SizedBox(width: 8),
              Pill('${unit.questions.length} questions', color: AppColors.inkSoft),
            ],
          ),
          const SizedBox(height: 12),
          if (unit.intro.isNotEmpty)
            SoftCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  for (final t in unit.intro)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 4),
                      child: Text(t, style: const TextStyle(fontSize: 16)),
                    ),
                ],
              ),
            ),
          const SectionTitle('Rules'),
          for (var i = 0; i < unit.rules.length; i++)
            SoftCard(
              margin: const EdgeInsets.only(bottom: 10),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  CircleAvatar(
                    radius: 13,
                    backgroundColor: Skill.grammar.color.withValues(alpha: 0.15),
                    child: Text(
                      '${i + 1}',
                      style: TextStyle(
                        color: Skill.grammar.color,
                        fontWeight: FontWeight.w800,
                        fontSize: 13,
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          unit.rules[i].text,
                          style: const TextStyle(
                            fontWeight: FontWeight.w700,
                            fontSize: 16,
                          ),
                        ),
                        if (unit.rules[i].example.isNotEmpty) ...[
                          const SizedBox(height: 6),
                          Text(
                            unit.rules[i].example,
                            style: const TextStyle(
                              fontStyle: FontStyle.italic,
                              color: AppColors.inkSoft,
                              fontSize: 15.5,
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                  if (unit.rules[i].example.isNotEmpty)
                    SpeakButton(unit.rules[i].example, size: 38),
                ],
              ),
            ),
          const SizedBox(height: 12),
          FilledButton.icon(
            icon: const Icon(Icons.play_arrow_rounded),
            label: const Text('Practise now'),
            onPressed: () => Navigator.of(context).push(
              MaterialPageRoute(
                builder: (_) => QuizScreen(
                  title: unit.title,
                  questions: unit.questions,
                  skill: Skill.grammar,
                  unitId: grammarUnitId(unit),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
