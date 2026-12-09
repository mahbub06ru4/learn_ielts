import 'package:flutter/material.dart';

import '../../content/models.dart';
import '../../core/services.dart';
import '../../core/theme.dart';
import '../../core/widgets.dart';
import '../quiz/quiz_screen.dart';

/// Vocabulary home: flashcards (spaced repetition), quizzes, word list.
class VocabHome extends StatefulWidget {
  const VocabHome({super.key});

  @override
  State<VocabHome> createState() => _VocabHomeState();
}

class _VocabHomeState extends State<VocabHome> {
  Level get level => Level.values[progress.levelIndex];

  List<Word> get dueWords => [
    for (final id in progress.srs.keys)
      if (progress.isDue(id) && content.wordById[id] != null)
        content.wordById[id]!,
  ];

  List<Word> newWords({int n = 10}) {
    final out = <Word>[];
    for (final lv in [level, ...Level.values.where((l) => l != level)]) {
      for (final w in content.wordsOf(lv)) {
        if (!progress.isLearning(w.id)) out.add(w);
        if (out.length >= n) return out;
      }
    }
    return out;
  }

  Future<void> _open(Widget w) async {
    await Navigator.of(context).push(MaterialPageRoute(builder: (_) => w));
    if (mounted) setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    final due = dueWords;
    final fresh = newWords();
    final words = content.words;
    return Scaffold(
      appBar: AppBar(title: const Text('Vocabulary')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          ModuleHeader(
            emoji: Skill.vocabulary.emoji,
            title: '${words.length} words',
            subtitle:
                'Core and academic words by CEFR level, with Bangla meanings, '
                'examples and spaced-repetition flashcards.',
            color: Skill.vocabulary.color,
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              _stat('Learning', '${progress.learningCount}', Skill.vocabulary.color),
              const SizedBox(width: 10),
              _stat('Due today', '${due.length}', AppColors.retry),
              const SizedBox(width: 10),
              _stat('Mastered', '${progress.masteredCount}', AppColors.success),
            ],
          ),
          const SizedBox(height: 14),
          _levelPicker(),
          const SizedBox(height: 14),
          if (due.isNotEmpty)
            MenuCard(
              emoji: '🔁',
              title: 'Review ${due.length} due card${due.length == 1 ? '' : 's'}',
              subtitle: 'Words you learned before, back at the right time',
              color: AppColors.retry,
              onTap: () => _open(
                FlashcardScreen(
                  title: 'Review',
                  words: due.take(20).toList(),
                ),
              ),
            ),
          MenuCard(
            emoji: '🆕',
            title: 'Learn ${fresh.length} new words',
            subtitle: 'Level ${level.code} first, then the next ones',
            color: Skill.vocabulary.color,
            onTap: fresh.isEmpty
                ? () {}
                : () => _open(FlashcardScreen(title: 'New words', words: fresh)),
          ),
          MenuCard(
            emoji: '🎯',
            title: 'Quick quiz (10 questions)',
            subtitle: 'Meaning, gap-fill, definitions and Bangla',
            color: AppColors.primary,
            onTap: () {
              final pool = _quizPool();
              _open(
                QuizScreen(
                  title: 'Vocabulary quiz',
                  skill: Skill.vocabulary,
                  questions: content.vocabQuestions(pool, max: 10),
                ),
              );
            },
          ),
          const SectionTitle('Study by topic'),
          for (final t in content.topics) _topicTile(t),
          const SizedBox(height: 6),
          MenuCard(
            emoji: '🔎',
            title: 'Word list',
            subtitle: 'Search all ${words.length} words',
            color: AppColors.inkSoft,
            onTap: () => _open(const WordListScreen()),
          ),
        ],
      ),
    );
  }

  /// Words for a quiz: the ones being learned first, then the current level.
  List<Word> _quizPool() {
    final learning = [
      for (final id in progress.srs.keys)
        if (content.wordById[id] != null) content.wordById[id]!,
    ]..shuffle();
    final rest = [...content.wordsOf(level)]..shuffle();
    final seen = <String>{};
    return [
      for (final w in [...learning, ...rest])
        if (seen.add(w.id)) w,
    ];
  }

  Widget _stat(String label, String value, Color color) {
    return Expanded(
      child: SoftCard(
        padding: const EdgeInsets.symmetric(vertical: 12),
        child: Column(
          children: [
            Text(
              value,
              style: TextStyle(
                fontFamily: kDisplayFont,
                fontWeight: FontWeight.w700,
                fontSize: 24,
                color: color,
              ),
            ),
            Text(
              label,
              style: const TextStyle(fontSize: 12.5, color: AppColors.inkSoft),
            ),
          ],
        ),
      ),
    );
  }

  Widget _levelPicker() {
    return SoftCard(
      padding: const EdgeInsets.all(12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'My level',
            style: TextStyle(fontWeight: FontWeight.w800),
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 8,
            children: [
              for (final l in Level.values)
                ChoiceChip(
                  label: Text(l.code),
                  selected: l == level,
                  onSelected: (_) {
                    progress.setLevelIndex(l.index);
                    setState(() {});
                  },
                ),
            ],
          ),
          const SizedBox(height: 4),
          Text(
            '${level.title} (about IELTS ${level.ieltsHint})',
            style: const TextStyle(color: AppColors.inkSoft, fontSize: 13),
          ),
        ],
      ),
    );
  }

  Widget _topicTile(String topic) {
    final list = [
      for (final w in content.words)
        if (w.topic == topic) w,
    ];
    final known = list.where((w) => progress.isLearning(w.id)).length;
    return SoftCard(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
      onTap: () => _open(WordListScreen(topic: topic)),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  _title(topic),
                  style: const TextStyle(
                    fontWeight: FontWeight.w800,
                    fontSize: 16,
                  ),
                ),
                const SizedBox(height: 6),
                ThickBar(
                  value: list.isEmpty ? 0 : known / list.length,
                  color: Skill.vocabulary.color,
                  height: 7,
                ),
              ],
            ),
          ),
          const SizedBox(width: 12),
          Text(
            '$known/${list.length}',
            style: const TextStyle(
              fontWeight: FontWeight.w800,
              color: AppColors.inkSoft,
            ),
          ),
        ],
      ),
    );
  }

  static String _title(String t) => t.isEmpty ? t : t[0].toUpperCase() + t.substring(1);
}

/// Flip cards with a 5-box (Leitner) schedule.
class FlashcardScreen extends StatefulWidget {
  const FlashcardScreen({super.key, required this.title, required this.words});
  final String title;
  final List<Word> words;

  @override
  State<FlashcardScreen> createState() => _FlashcardScreenState();
}

class _FlashcardScreenState extends State<FlashcardScreen> {
  late final List<Word> _queue = List.of(widget.words);
  int _known = 0;
  int _again = 0;
  bool _flipped = false;

  Word get w => _queue.first;

  void _answer(bool knew) {
    final word = _queue.removeAt(0);
    progress.reviewWord(word.id, knew: knew);
    progress.record(Skill.vocabulary, knew);
    if (knew) {
      _known++;
    } else {
      _again++;
      // Show it again a little later in this same session.
      _queue.insert(_queue.length < 3 ? _queue.length : 3, word);
    }
    if (_queue.isEmpty) {
      progress.addXp(widget.words.length * 3 + _known);
      showDialog<void>(
        context: context,
        barrierDismissible: false,
        builder: (c) => AlertDialog(
          title: const Text('Session complete 🎉'),
          content: Text(
            '${widget.words.length} words practised.\n'
            'You needed another look ${_again}x.\n'
            '+${widget.words.length * 3 + _known} XP',
          ),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.pop(c);
                Navigator.pop(context);
              },
              child: const Text('Done'),
            ),
          ],
        ),
      );
      return;
    }
    setState(() => _flipped = false);
  }

  @override
  void dispose() {
    speech.stop();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final color = Skill.vocabulary.color;
    final done = widget.words.length - _queue.length.clamp(0, widget.words.length);
    return Scaffold(
      appBar: AppBar(title: Text(widget.title)),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(20, 4, 20, 16),
          child: Column(
            children: [
              ThickBar(
                value: widget.words.isEmpty ? 0 : done / widget.words.length,
                color: color,
              ),
              const SizedBox(height: 16),
              Expanded(
                child: GestureDetector(
                  onTap: () => setState(() => _flipped = !_flipped),
                  child: SoftCard(
                    borderColor: color.withValues(alpha: 0.5),
                    padding: const EdgeInsets.all(22),
                    child: SizedBox(
                      width: double.infinity,
                      child: _flipped ? _back(color) : _front(color),
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 14),
              if (!_flipped)
                const Text(
                  'Think of the meaning, then tap the card.',
                  style: TextStyle(color: AppColors.inkSoft),
                )
              else
                Row(
                  children: [
                    Expanded(
                      child: OutlinedButton(
                        style: OutlinedButton.styleFrom(
                          foregroundColor: AppColors.retry,
                          side: const BorderSide(color: AppColors.retry),
                        ),
                        onPressed: () => _answer(false),
                        child: const Text('Again'),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: FilledButton(
                        style: FilledButton.styleFrom(
                          backgroundColor: AppColors.success,
                        ),
                        onPressed: () => _answer(true),
                        child: const Text('I know it'),
                      ),
                    ),
                  ],
                ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _front(Color color) {
    return Column(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        Pill('${w.level.code} · ${w.pos}', color: color),
        const SizedBox(height: 18),
        Text(
          w.word,
          textAlign: TextAlign.center,
          style: const TextStyle(
            fontFamily: kDisplayFont,
            fontWeight: FontWeight.w700,
            fontSize: 38,
            color: AppColors.ink,
          ),
        ),
        const SizedBox(height: 14),
        SpeakButton(w.word, color: color, size: 52),
      ],
    );
  }

  Widget _back(Color color) {
    return SingleChildScrollView(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  w.word,
                  style: const TextStyle(
                    fontFamily: kDisplayFont,
                    fontWeight: FontWeight.w700,
                    fontSize: 28,
                  ),
                ),
              ),
              SpeakButton(w.word, color: color),
            ],
          ),
          const SizedBox(height: 6),
          Text(
            w.meaning,
            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700),
          ),
          Bn(w.bangla, style: const TextStyle(fontSize: 18)),
          const SizedBox(height: 14),
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: color.withValues(alpha: 0.08),
              borderRadius: BorderRadius.circular(14),
            ),
            child: Row(
              children: [
                Expanded(
                  child: Text(
                    '"${w.example}"',
                    style: const TextStyle(
                      fontStyle: FontStyle.italic,
                      fontSize: 16,
                      height: 1.4,
                    ),
                  ),
                ),
                SpeakButton(w.example, color: color, size: 38),
              ],
            ),
          ),
          if (w.synonyms.isNotEmpty) ...[
            const SizedBox(height: 12),
            Wrap(
              spacing: 6,
              runSpacing: 6,
              children: [
                const Text(
                  'Similar:',
                  style: TextStyle(fontWeight: FontWeight.w800),
                ),
                for (final s in w.synonyms) Pill(s, color: AppColors.inkSoft),
              ],
            ),
          ],
        ],
      ),
    );
  }
}

class WordListScreen extends StatefulWidget {
  const WordListScreen({super.key, this.topic});
  final String? topic;

  @override
  State<WordListScreen> createState() => _WordListScreenState();
}

class _WordListScreenState extends State<WordListScreen> {
  String _query = '';
  Level? _level;

  @override
  Widget build(BuildContext context) {
    final q = _query.toLowerCase();
    final list = [
      for (final w in content.words)
        if ((widget.topic == null || w.topic == widget.topic) &&
            (_level == null || w.level == _level) &&
            (q.isEmpty ||
                w.word.toLowerCase().contains(q) ||
                w.meaning.toLowerCase().contains(q) ||
                w.bangla.contains(_query)))
          w,
    ];
    return Scaffold(
      appBar: AppBar(title: Text(widget.topic == null ? 'Word list' : widget.topic!)),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 4, 20, 8),
            child: TextField(
              decoration: InputDecoration(
                hintText: 'Search English or Bangla',
                prefixIcon: const Icon(Icons.search_rounded),
                filled: true,
                fillColor: Colors.white,
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(16),
                  borderSide: BorderSide.none,
                ),
              ),
              onChanged: (v) => setState(() => _query = v),
            ),
          ),
          SizedBox(
            height: 44,
            child: ListView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 16),
              children: [
                Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    label: const Text('All'),
                    selected: _level == null,
                    onSelected: (_) => setState(() => _level = null),
                  ),
                ),
                for (final l in Level.values)
                  Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: ChoiceChip(
                      label: Text(l.code),
                      selected: _level == l,
                      onSelected: (_) => setState(() => _level = l),
                    ),
                  ),
              ],
            ),
          ),
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.fromLTRB(20, 4, 20, 20),
              itemCount: list.length,
              itemBuilder: (_, i) => _WordTile(list[i]),
            ),
          ),
        ],
      ),
    );
  }
}

class _WordTile extends StatelessWidget {
  const _WordTile(this.w);
  final Word w;

  @override
  Widget build(BuildContext context) {
    return SoftCard(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text.rich(
                  TextSpan(
                    children: [
                      TextSpan(
                        text: w.word,
                        style: const TextStyle(
                          fontFamily: kDisplayFont,
                          fontWeight: FontWeight.w700,
                          fontSize: 20,
                        ),
                      ),
                      TextSpan(
                        text: '  ${w.pos}',
                        style: const TextStyle(
                          color: AppColors.inkSoft,
                          fontStyle: FontStyle.italic,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              Pill(w.level.code, color: Skill.vocabulary.color),
              const SizedBox(width: 8),
              SpeakButton(w.word, color: Skill.vocabulary.color, size: 36),
            ],
          ),
          const SizedBox(height: 4),
          Text(w.meaning),
          Bn(w.bangla),
          const SizedBox(height: 4),
          Text(
            w.example,
            style: const TextStyle(
              fontStyle: FontStyle.italic,
              color: AppColors.inkSoft,
            ),
          ),
        ],
      ),
    );
  }
}
