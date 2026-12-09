import 'package:flutter/material.dart';

import '../../core/services.dart';
import '../../core/theme.dart';
import '../../core/widgets.dart';

class ProgressTab extends StatelessWidget {
  const ProgressTab({super.key});

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: progress,
      builder: (context, _) {
        final p = progress;
        final overall = p.overallBand;
        return ListView(
          padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
          children: [
            SoftCard(
              child: Row(
                children: [
                  Container(
                    width: 84,
                    height: 84,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: AppColors.primary.withValues(alpha: 0.1),
                      shape: BoxShape.circle,
                    ),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          overall?.toStringAsFixed(1) ?? '-',
                          style: const TextStyle(
                            fontFamily: kDisplayFont,
                            fontSize: 30,
                            fontWeight: FontWeight.w700,
                            color: AppColors.primary,
                          ),
                        ),
                        const Text('band', style: TextStyle(fontSize: 11)),
                      ],
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          overall == null
                              ? 'Practice band estimate'
                              : 'Practice estimate: band ${overall.toStringAsFixed(1)}',
                          style: Theme.of(context).textTheme.titleMedium,
                        ),
                        const SizedBox(height: 4),
                        Text(
                          overall == null
                              ? 'Answer at least 10 questions in 3 skills to see an estimate.'
                              : 'Based on your recent answers. It is a guide for your '
                                    'practice only, not an official IELTS score.',
                          style: const TextStyle(
                            color: AppColors.inkSoft,
                            fontSize: 13.5,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SectionTitle('Skills'),
            for (final s in Skill.values) _skillRow(s),
            const SectionTitle('Last 14 days (XP)'),
            SoftCard(child: _XpChart()),
            const SectionTitle('Numbers'),
            Wrap(
              spacing: 10,
              runSpacing: 10,
              children: [
                _stat('Level', '${p.level}', Icons.workspace_premium_rounded),
                _stat('Total XP', '${p.xp}', Icons.bolt_rounded),
                _stat('Streak', '${p.liveStreak} d', Icons.local_fire_department_rounded),
                _stat('Best streak', '${p.bestStreak} d', Icons.emoji_events_rounded),
                _stat('Words learning', '${p.learningCount}', Icons.style_rounded),
                _stat('Words mastered', '${p.masteredCount}', Icons.verified_rounded),
                _stat('Speaking sessions', '${p.count('speaking_sessions')}', Icons.mic_rounded),
                _stat('Recordings', '${p.count('phrases_recorded')}', Icons.graphic_eq_rounded),
                _stat('Readings', '${p.count('reading_done')}', Icons.menu_book_rounded),
                _stat('Listenings', '${p.count('listening_done')}', Icons.headphones_rounded),
                _stat('Writings', '${p.count('writing_checked')}', Icons.edit_note_rounded),
                _stat('Dialogues', '${p.count('dialogues_done')}', Icons.forum_rounded),
              ],
            ),
            const SectionTitle('Self-ratings (speaking and writing)'),
            _ratings(),
          ],
        );
      },
    );
  }

  Widget _stat(String label, String value, IconData icon) {
    return SizedBox(
      width: 160,
      child: SoftCard(
        padding: const EdgeInsets.all(12),
        child: Row(
          children: [
            Icon(icon, color: AppColors.primary),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    value,
                    style: const TextStyle(
                      fontFamily: kDisplayFont,
                      fontWeight: FontWeight.w700,
                      fontSize: 20,
                    ),
                  ),
                  Text(
                    label,
                    style: const TextStyle(fontSize: 12, color: AppColors.inkSoft),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _skillRow(Skill s) {
    final acc = progress.accuracy(s);
    final band = progress.bandEstimate(s);
    final n = progress.answered(s);
    return SoftCard(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.fromLTRB(14, 12, 14, 12),
      child: Column(
        children: [
          Row(
            children: [
              Text(s.emoji, style: const TextStyle(fontSize: 22)),
              const SizedBox(width: 10),
              Expanded(
                child: Text(
                  s.label,
                  style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16),
                ),
              ),
              Text(
                band == null ? 'needs 10 answers' : 'band ${band.toStringAsFixed(1)}',
                style: TextStyle(
                  fontWeight: FontWeight.w800,
                  color: band == null ? AppColors.inkSoft : s.color,
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          ThickBar(value: acc ?? 0, color: s.color),
          const SizedBox(height: 4),
          Align(
            alignment: Alignment.centerLeft,
            child: Text(
              acc == null
                  ? '$n answers so far'
                  : '${(acc * 100).round()}% right in the last ${n.clamp(0, 60)} answers',
              style: const TextStyle(fontSize: 12.5, color: AppColors.inkSoft),
            ),
          ),
        ],
      ),
    );
  }

  Widget _ratings() {
    final list = progress.selfRatings.reversed.take(6).toList();
    if (list.isEmpty) {
      return const SoftCard(
        child: Text(
          'After a speaking or writing practice, rate yourself honestly. '
          'Your ratings appear here so you can see progress.',
          style: TextStyle(color: AppColors.inkSoft),
        ),
      );
    }
    return Column(
      children: [
        for (final r in list)
          SoftCard(
            margin: const EdgeInsets.only(bottom: 8),
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            child: Row(
              children: [
                Text(r['kind'] == 'speaking' ? '🎤' : '✍️', style: const TextStyle(fontSize: 22)),
                const SizedBox(width: 10),
                Expanded(
                  child: Text(
                    '${r['kind']}  -  ${r['day']}',
                    style: const TextStyle(fontWeight: FontWeight.w700),
                  ),
                ),
                Pill('self ${(r['avg'] as num).toStringAsFixed(1)}'),
              ],
            ),
          ),
      ],
    );
  }
}

class _XpChart extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final now = DateTime.now();
    final days = [
      for (var i = 13; i >= 0; i--) now.subtract(Duration(days: i)),
    ];
    String key(DateTime d) =>
        '${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';
    final vals = [for (final d in days) progress.xpByDay[key(d)] ?? 0];
    final maxV = vals.fold<int>(1, (a, b) => b > a ? b : a);
    return SizedBox(
      height: 120,
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          for (var i = 0; i < days.length; i++)
            Expanded(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 2),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.end,
                  children: [
                    Container(
                      height: 80 * vals[i] / maxV + (vals[i] > 0 ? 3 : 1),
                      decoration: BoxDecoration(
                        color: vals[i] >= progress.dailyGoal
                            ? AppColors.success
                            : AppColors.primary.withValues(alpha: vals[i] > 0 ? 0.8 : 0.15),
                        borderRadius: BorderRadius.circular(4),
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      '${days[i].day}',
                      style: const TextStyle(fontSize: 9.5, color: AppColors.inkSoft),
                    ),
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }
}
