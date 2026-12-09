import 'package:flutter/material.dart';

import '../../core/services.dart';
import '../../core/theme.dart';
import '../../core/widgets.dart';

class SettingsScreen extends StatelessWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: progress,
      builder: (context, _) {
        final p = progress;
        return Scaffold(
          appBar: AppBar(title: const Text('Settings')),
          body: ListView(
            padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
            children: [
              SoftCard(
                child: SwitchListTile(
                  contentPadding: EdgeInsets.zero,
                  title: const Text('Show Bangla help'),
                  subtitle: const Text('Meanings and tips in Bangla where available'),
                  value: p.showBangla,
                  onChanged: p.setShowBangla,
                ),
              ),
              const SizedBox(height: 10),
              SoftCard(
                child: SwitchListTile(
                  contentPadding: EdgeInsets.zero,
                  title: const Text('IELTS exam style listening'),
                  subtitle: const Text('Recordings can be played only once until you check answers'),
                  value: p.examStyleListening,
                  onChanged: p.setExamStyle,
                ),
              ),
              const SizedBox(height: 10),
              SoftCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Voice speed', style: TextStyle(fontWeight: FontWeight.w800)),
                    Slider(
                      value: p.speechRate,
                      min: 0.25,
                      max: 0.7,
                      divisions: 9,
                      label: p.speechRate.toStringAsFixed(2),
                      onChanged: p.setSpeechRate,
                    ),
                    Row(
                      children: [
                        const Text('Slower', style: TextStyle(color: AppColors.inkSoft)),
                        const Spacer(),
                        const SpeakButton(
                          'Welcome to English Booster. Let us practise together.',
                          size: 40,
                        ),
                        const Spacer(),
                        const Text('Faster', style: TextStyle(color: AppColors.inkSoft)),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 10),
              SoftCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Daily goal (XP)', style: TextStyle(fontWeight: FontWeight.w800)),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      children: [
                        for (final g in [20, 40, 60, 100])
                          ChoiceChip(
                            label: Text('$g'),
                            selected: p.dailyGoal == g,
                            onSelected: (_) => p.setDailyGoal(g),
                          ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 10),
              SoftCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('My level', style: TextStyle(fontWeight: FontWeight.w800)),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      children: [
                        for (var i = 0; i < 5; i++)
                          ChoiceChip(
                            label: Text(['A1', 'A2', 'B1', 'B2', 'C1'][i]),
                            selected: p.levelIndex == i,
                            onSelected: (_) => p.setLevelIndex(i),
                          ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 18),
              OutlinedButton.icon(
                style: OutlinedButton.styleFrom(foregroundColor: AppColors.retry),
                icon: const Icon(Icons.delete_outline_rounded),
                label: const Text('Reset all progress'),
                onPressed: () async {
                  final ok = await showDialog<bool>(
                    context: context,
                    builder: (ctx) => AlertDialog(
                      title: const Text('Reset everything?'),
                      content: const Text(
                        'XP, streak, flashcards, scores and ratings will be erased.',
                      ),
                      actions: [
                        TextButton(
                          onPressed: () => Navigator.pop(ctx, false),
                          child: const Text('Cancel'),
                        ),
                        TextButton(
                          onPressed: () => Navigator.pop(ctx, true),
                          child: const Text('Reset'),
                        ),
                      ],
                    ),
                  );
                  if (ok == true) p.resetAll();
                },
              ),
              const SizedBox(height: 20),
              const Text(
                'English Booster works fully offline. Voices come from your '
                "phone's text-to-speech engine. Recordings stay on your phone and "
                'are not scored: compare with the model and rate yourself.',
                style: TextStyle(color: AppColors.inkSoft, fontSize: 13),
              ),
            ],
          ),
        );
      },
    );
  }
}
