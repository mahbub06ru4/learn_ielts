import 'package:flutter/material.dart';

import '../../content/models.dart';
import '../../core/services.dart';
import '../../core/theme.dart';
import '../../core/widgets.dart';
import '../grammar/grammar_screens.dart';
import '../ielts/ielts_info.dart';
import '../ielts/listening_screens.dart';
import '../ielts/reading_screens.dart';
import '../ielts/speaking_screens.dart';
import '../ielts/writing_screens.dart';
import '../progress/progress_screen.dart';
import '../progress/settings_screen.dart';
import '../spoken/spoken_screens.dart';
import '../vocab/vocab_screens.dart';

class AppShell extends StatefulWidget {
  const AppShell({super.key});

  @override
  State<AppShell> createState() => _AppShellState();
}

class _AppShellState extends State<AppShell> {
  int _tab = 0;

  static const _titles = ['English Booster', 'Learn English', 'IELTS', 'My progress'];

  @override
  Widget build(BuildContext context) {
    final tabs = <Widget>[
      const HomeTab(),
      const LearnTab(),
      const IeltsTab(),
      const ProgressTab(),
    ];
    return Scaffold(
      appBar: AppBar(
        title: Text(_titles[_tab]),
        actions: [
          IconButton(
            tooltip: 'Settings',
            icon: const Icon(Icons.settings_rounded),
            onPressed: () => Navigator.of(context).push(
              MaterialPageRoute(builder: (_) => const SettingsScreen()),
            ),
          ),
        ],
      ),
      body: IndexedStack(index: _tab, children: tabs),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tab,
        onDestinationSelected: (i) => setState(() => _tab = i),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home_rounded), label: 'Home'),
          NavigationDestination(icon: Icon(Icons.school_rounded), label: 'Learn'),
          NavigationDestination(icon: Icon(Icons.workspace_premium_rounded), label: 'IELTS'),
          NavigationDestination(icon: Icon(Icons.insights_rounded), label: 'Progress'),
        ],
      ),
    );
  }
}

Future<void> _go(BuildContext c, Widget w) =>
    Navigator.of(c).push(MaterialPageRoute(builder: (_) => w));

// ---------------------------------------------------------------- Home

class HomeTab extends StatelessWidget {
  const HomeTab({super.key});

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: progress,
      builder: (context, _) => _build(context),
    );
  }

  Widget _build(BuildContext context) {
    final p = progress;
    final level = Level.values[p.levelIndex];
    final word = _wordOfDay();
    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
      children: [
        Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            gradient: const LinearGradient(
              colors: [Color(0xFF4F46E5), Color(0xFF7C3AED)],
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
            ),
            borderRadius: BorderRadius.circular(24),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Expanded(
                    child: Text(
                      _greeting(),
                      style: const TextStyle(
                        fontFamily: kDisplayFont,
                        color: Colors.white,
                        fontSize: 22,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                  _chip('🔥 ${p.liveStreak}'),
                  const SizedBox(width: 6),
                  _chip('⭐ Lv ${p.level}'),
                ],
              ),
              const SizedBox(height: 4),
              Text(
                'Level ${level.code} - ${level.title}  (IELTS ${level.ieltsHint})',
                style: const TextStyle(color: Colors.white70),
              ),
              const SizedBox(height: 14),
              ClipRRect(
                borderRadius: BorderRadius.circular(8),
                child: LinearProgressIndicator(
                  value: (p.todayXp / p.dailyGoal).clamp(0, 1),
                  minHeight: 10,
                  color: AppColors.gold,
                  backgroundColor: Colors.white24,
                ),
              ),
              const SizedBox(height: 6),
              Text(
                p.goalReached
                    ? 'Daily goal reached! Keep going.'
                    : '${p.todayXp} / ${p.dailyGoal} XP today',
                style: const TextStyle(color: Colors.white),
              ),
            ],
          ),
        ),
        if (word != null) ...[
          const SectionTitle('Word of the day'),
          SoftCard(
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        word.word,
                        style: const TextStyle(
                          fontFamily: kDisplayFont,
                          fontWeight: FontWeight.w700,
                          fontSize: 22,
                        ),
                      ),
                      Text(
                        '${word.pos} - ${word.level.code}  ${word.meaning}',
                        style: const TextStyle(color: AppColors.inkSoft),
                      ),
                      Bn(word.bangla),
                      const SizedBox(height: 4),
                      Text(
                        word.example,
                        style: const TextStyle(fontStyle: FontStyle.italic),
                      ),
                    ],
                  ),
                ),
                SpeakButton(word.word),
              ],
            ),
          ),
        ],
        const SectionTitle('Today\'s plan'),
        ..._plan(context, level),
      ],
    );
  }

  static String _greeting() {
    final h = DateTime.now().hour;
    if (h < 12) return 'Good morning!';
    if (h < 18) return 'Good afternoon!';
    return 'Good evening!';
  }

  static Widget _chip(String t) => Container(
    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
    decoration: BoxDecoration(
      color: Colors.white24,
      borderRadius: BorderRadius.circular(20),
    ),
    child: Text(t, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800)),
  );

  static Word? _wordOfDay() {
    final ws = content.words;
    if (ws.isEmpty) return null;
    final d = DateTime.now();
    return ws[(d.year * 400 + d.month * 31 + d.day) % ws.length];
  }

  List<Widget> _plan(BuildContext context, Level level) {
    final items = <Widget>[];
    final due = progress.dueCount;
    if (due > 0) {
      items.add(
        MenuCard(
          emoji: '🔁',
          title: 'Review $due flashcard${due == 1 ? '' : 's'}',
          subtitle: 'Do these first: they are due today',
          color: AppColors.retry,
          onTap: () => _go(context, const VocabHome()),
        ),
      );
    } else {
      items.add(
        MenuCard(
          emoji: '📚',
          title: 'Learn 10 new words',
          subtitle: 'Flashcards with Bangla and examples',
          color: Skill.vocabulary.color,
          onTap: () => _go(context, const VocabHome()),
        ),
      );
    }
    final units = content.grammar;
    GrammarUnit? g;
    for (final u in units.where((u) => u.level == level)) {
      if (!progress.isDone(grammarUnitId(u))) {
        g = u;
        break;
      }
    }
    g ??= units.cast<GrammarUnit?>().firstWhere(
      (u) => !progress.isDone(grammarUnitId(u!)),
      orElse: () => null,
    );
    if (g != null) {
      final unit = g;
      items.add(
        MenuCard(
          emoji: '🧩',
          title: 'Grammar: ${unit.title}',
          subtitle: '${unit.level.code}  -  ${unit.rules.length} rules, ${unit.questions.length} questions',
          color: Skill.grammar.color,
          onTap: () => _go(context, GrammarLessonScreen(unit: unit)),
        ),
      );
    }
    final dlg = content.dialogues.where((d) => !progress.isDone('dlg:${d.id}'));
    if (dlg.isNotEmpty) {
      final d = dlg.first;
      items.add(
        MenuCard(
          emoji: '🗣️',
          title: 'Dialogue: ${d.title}',
          subtitle: 'Practise a real conversation',
          color: Skill.speaking.color,
          onTap: () => _go(context, DialogueScreen(dialogue: d)),
        ),
      );
    }
    final t = content.speaking.part1.where((t) => !progress.isDone('sp1:${t.name}'));
    if (t.isNotEmpty) {
      final topic = t.first;
      items.add(
        MenuCard(
          emoji: '🎤',
          title: 'IELTS Speaking Part 1: ${topic.name}',
          subtitle: 'Answer aloud and record yourself',
          color: Skill.speaking.color,
          onTap: () => _go(
            context,
            SpeakPracticeScreen(
              title: topic.name,
              unitId: 'sp1:${topic.name}',
              steps: part1Steps(topic),
            ),
          ),
        ),
      );
    }
    final lu = content.listening.where((u) => !progress.isDone(listeningUnitId(u)));
    if (lu.isNotEmpty) {
      final u = lu.first;
      items.add(
        MenuCard(
          emoji: '🎧',
          title: 'Listening: ${u.title}',
          subtitle: 'Part ${u.part}  -  ${u.questions.length} questions',
          color: Skill.listening.color,
          onTap: () => _go(context, ListeningScreen(unit: u)),
        ),
      );
    }
    final ru = content.passages.where((u) => !progress.isDone(readingUnitId(u)));
    if (ru.isNotEmpty) {
      final r = ru.first;
      items.add(
        MenuCard(
          emoji: '📖',
          title: 'Reading: ${r.title}',
          subtitle: '${r.level.code}  -  ${r.minutes} min',
          color: Skill.reading.color,
          onTap: () => _go(context, ReadingScreen(passage: r)),
        ),
      );
    }
    final wu = content.writing.task2.where((t) => !progress.isDone('write:${t.id}'));
    if (wu.isNotEmpty) {
      final w = wu.first;
      items.add(
        MenuCard(
          emoji: '✍️',
          title: 'Writing Task 2: ${w.title}',
          subtitle: w.type,
          color: Skill.writing.color,
          onTap: () => _go(context, Task2Screen(task: w)),
        ),
      );
    }
    return items;
  }
}

// ---------------------------------------------------------------- Learn

class LearnTab extends StatelessWidget {
  const LearnTab({super.key});

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: progress,
      builder: (context, _) => ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          const SectionTitle('Core skills'),
          MenuCard(
            emoji: Skill.vocabulary.emoji,
            title: 'Vocabulary',
            subtitle: '${content.words.length} words  -  flashcards, quizzes, topics',
            color: Skill.vocabulary.color,
            onTap: () => _go(context, const VocabHome()),
          ),
          MenuCard(
            emoji: Skill.grammar.emoji,
            title: 'Grammar',
            subtitle: '${content.grammar.length} units from A1 to C1',
            color: Skill.grammar.color,
            onTap: () => _go(context, const GrammarHome()),
          ),
          const SectionTitle('Spoken English'),
          MenuCard(
            emoji: '💬',
            title: 'Phrase Lab',
            subtitle: '${content.situations.length} real-life situations',
            color: Skill.speaking.color,
            onTap: () => _go(context, const PhraseHome()),
          ),
          MenuCard(
            emoji: '🗣️',
            title: 'Dialogues',
            subtitle: '${content.dialogues.length} conversations with a phone partner',
            color: Skill.speaking.color,
            onTap: () => _go(context, const DialogueHome()),
          ),
          MenuCard(
            emoji: '👂',
            title: 'Pronunciation',
            subtitle: 'Sounds, stress and tips for Bengali speakers',
            color: Skill.speaking.color,
            onTap: () => _go(context, const PronunciationHome()),
          ),
        ],
      ),
    );
  }
}

// ---------------------------------------------------------------- IELTS

class IeltsTab extends StatelessWidget {
  const IeltsTab({super.key});

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: progress,
      builder: (context, _) => ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          MenuCard(
            emoji: '📋',
            title: 'IELTS at a glance',
            subtitle: 'Format, question types, band tables',
            color: AppColors.primary,
            onTap: () => _go(context, const IeltsInfoScreen()),
          ),
          const SectionTitle('Practise the four skills'),
          MenuCard(
            emoji: Skill.speaking.emoji,
            title: 'Speaking',
            subtitle: 'Parts 1-3, mock interview, phrase bank',
            color: Skill.speaking.color,
            onTap: () => _go(context, const SpeakingHome()),
          ),
          MenuCard(
            emoji: Skill.listening.emoji,
            title: 'Listening',
            subtitle: '${content.listening.length} recordings in 4 parts',
            color: Skill.listening.color,
            onTap: () => _go(context, const ListeningHome()),
          ),
          MenuCard(
            emoji: Skill.reading.emoji,
            title: 'Reading',
            subtitle: '${content.passages.length} timed passages',
            color: Skill.reading.color,
            onTap: () => _go(context, const ReadingHome()),
          ),
          MenuCard(
            emoji: Skill.writing.emoji,
            title: 'Writing',
            subtitle: 'Task 1 charts, Task 2 essays, checker',
            color: Skill.writing.color,
            onTap: () => _go(context, const WritingHome()),
          ),
          const SectionTitle('Boost'),
          MenuCard(
            emoji: '📏',
            title: 'Band descriptors',
            subtitle: 'How speaking and writing are marked',
            color: AppColors.inkSoft,
            onTap: () => _go(context, const BandDescriptorsScreen()),
          ),
        ],
      ),
    );
  }
}
