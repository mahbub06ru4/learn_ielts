import 'package:flutter/material.dart';

import '../../content/models.dart';
import '../../core/theme.dart';
import '../../core/widgets.dart';
import 'quiz_screen.dart';

class ResultScreen extends StatelessWidget {
  const ResultScreen({
    super.key,
    required this.title,
    required this.skill,
    required this.correct,
    required this.total,
    required this.xp,
    required this.wrong,
  });

  final String title;
  final Skill skill;
  final int correct;
  final int total;
  final int xp;
  final List<Question> wrong;

  int get percent => (100 * correct / total).round();

  @override
  Widget build(BuildContext context) {
    final stars = percent >= 90 ? 3 : (percent >= 70 ? 2 : (percent >= 40 ? 1 : 0));
    final msg = percent >= 90
        ? 'Excellent work!'
        : percent >= 70
        ? 'Well done!'
        : percent >= 40
        ? 'Good effort - review the mistakes below.'
        : "Keep going. Every mistake teaches you something.";
    return Scaffold(
      appBar: AppBar(title: Text(title), automaticallyImplyLeading: false),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(20),
          children: [
            SoftCard(
              child: Column(
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      for (var i = 0; i < 3; i++)
                        Icon(
                          i < stars ? Icons.star_rounded : Icons.star_outline_rounded,
                          size: i == 1 ? 64 : 52,
                          color: AppColors.gold,
                        ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Text(
                    '$correct / $total correct',
                    style: Theme.of(context).textTheme.headlineSmall,
                  ),
                  const SizedBox(height: 4),
                  Text(msg, textAlign: TextAlign.center),
                  const SizedBox(height: 12),
                  Pill('+$xp XP', color: AppColors.gold, icon: '⚡'),
                ],
              ),
            ),
            if (wrong.isNotEmpty) ...[
              const SectionTitle('Review your mistakes'),
              for (final q in wrong)
                SoftCard(
                  margin: const EdgeInsets.only(bottom: 10),
                  borderColor: AppColors.retry.withValues(alpha: 0.4),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      if (q.context != null && q.context!.isNotEmpty)
                        Text(
                          q.context!,
                          style: const TextStyle(color: AppColors.inkSoft),
                        ),
                      Text(
                        q.prompt,
                        style: const TextStyle(fontWeight: FontWeight.w800),
                      ),
                      const SizedBox(height: 4),
                      Text('Answer: ${q.correctText}',
                          style: const TextStyle(
                            color: AppColors.success,
                            fontWeight: FontWeight.w800,
                          )),
                      if (q.explanation.isNotEmpty) ...[
                        const SizedBox(height: 4),
                        Text(q.explanation),
                      ],
                    ],
                  ),
                ),
            ],
            const SizedBox(height: 12),
            if (wrong.isNotEmpty)
              OutlinedButton.icon(
                icon: const Icon(Icons.replay_rounded),
                label: const Text('Practise the mistakes again'),
                onPressed: () => Navigator.of(context).pushReplacement(
                  MaterialPageRoute(
                    builder: (_) => QuizScreen(
                      title: 'Mistakes: $title',
                      questions: wrong,
                      skill: skill,
                    ),
                  ),
                ),
              ),
            const SizedBox(height: 10),
            FilledButton(
              style: FilledButton.styleFrom(backgroundColor: skill.color),
              onPressed: () => Navigator.of(context).pop(),
              child: const Text('Done'),
            ),
          ],
        ),
      ),
    );
  }
}
