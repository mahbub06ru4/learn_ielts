/// A simple, offline, rule-based checker for IELTS-style writing. It looks at
/// measurable things (length, paragraphs, linking words, repetition, informal
/// words). It does NOT judge ideas or grammar, and it never gives a band.
class Finding {
  const Finding(this.good, this.text);
  final bool good;
  final String text;
}

class WritingReport {
  const WritingReport({
    required this.words,
    required this.sentences,
    required this.paragraphs,
    required this.linkersUsed,
    required this.findings,
  });

  final int words;
  final int sentences;
  final int paragraphs;
  final List<String> linkersUsed;
  final List<Finding> findings;

  int get goodCount => findings.where((f) => f.good).length;
}

int countWords(String text) =>
    RegExp(r"[A-Za-z0-9][A-Za-z0-9'’-]*").allMatches(text).length;

const _stop = {
  'the', 'a', 'an', 'and', 'or', 'but', 'of', 'to', 'in', 'on', 'at', 'for',
  'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be', 'been', 'it', 'its',
  'this', 'that', 'these', 'those', 'as', 'than', 'their', 'there', 'they',
  'have', 'has', 'had', 'not', 'can', 'will', 'would', 'should', 'may', 'more',
  'people', 'which', 'who', 'also', 'so', 'if', 'i', 'we', 'you', 'he', 'she',
};

const _informal = [
  'a lot of', 'lots of', 'kids', 'guys', 'stuff', 'things like that', 'very',
  'really', 'good thing', 'bad thing', 'get ', 'gonna', 'wanna', 'okay',
];

WritingReport analyseWriting(
  String text, {
  required int minWords,
  required List<String> linkWords,
  required bool task1,
}) {
  final words = countWords(text);
  final trimmed = text.trim();
  final lower = ' ${trimmed.toLowerCase()} ';
  final paras = trimmed.isEmpty
      ? 0
      : trimmed.split(RegExp(r'\n\s*\n')).where((p) => p.trim().isNotEmpty).length;
  final sents = trimmed.isEmpty
      ? 0
      : trimmed.split(RegExp(r'[.!?]+')).where((s) => countWords(s) > 2).length;

  final used = <String>[];
  for (final l in linkWords) {
    final w = l.toLowerCase();
    if (w.contains(' ') || w.length > 3) {
      if (lower.contains(RegExp('[^a-z]${RegExp.escape(w)}[^a-z]'))) used.add(l);
    }
  }

  final f = <Finding>[];
  if (words == 0) {
    return WritingReport(
      words: 0,
      sentences: 0,
      paragraphs: 0,
      linkersUsed: const [],
      findings: const [Finding(false, 'Write something first.')],
    );
  }

  // Length
  if (words >= minWords) {
    f.add(Finding(true, '$words words: meets the minimum of $minWords.'));
  } else {
    f.add(
      Finding(
        false,
        '$words words: ${minWords - words} short of the minimum of $minWords. '
        'A short answer loses marks for task response.',
      ),
    );
  }
  if (words > minWords * 1.6) {
    f.add(
      const Finding(
        false,
        'Quite long. Over-long answers waste time; focus on clear key points.',
      ),
    );
  }

  // Structure
  final wantParas = task1 ? 3 : 4;
  if (paras >= wantParas) {
    f.add(Finding(true, '$paras paragraphs: clear structure.'));
  } else {
    f.add(
      Finding(
        false,
        'Only $paras paragraph${paras == 1 ? '' : 's'}. Aim for at least $wantParas '
        '(${task1 ? 'intro, overview, details' : 'introduction, two body paragraphs, conclusion'}). '
        'Leave a blank line between paragraphs.',
      ),
    );
  }

  if (task1) {
    if (lower.contains('overall') ||
        lower.contains('in general') ||
        lower.contains('it is clear') ||
        lower.contains('as can be seen')) {
      f.add(const Finding(true, 'Has an overview sentence.'));
    } else {
      f.add(
        const Finding(
          false,
          'No overview found. Add one sentence such as "Overall, ..." that '
          'states the main trend or biggest difference.',
        ),
      );
    }
    final nums = RegExp(r'\d').allMatches(text).length;
    f.add(
      nums >= 4
          ? const Finding(true, 'Uses figures from the chart to support points.')
          : const Finding(false, 'Include more exact figures from the chart.'),
    );
    if (lower.contains(' i think ') || lower.contains(' i believe ')) {
      f.add(const Finding(false, 'Task 1 is factual: avoid giving opinions.'));
    }
  } else {
    final concl = lower.contains('in conclusion') ||
        lower.contains('to sum up') ||
        lower.contains('to conclude') ||
        lower.contains('overall,') ||
        lower.contains('all things considered');
    f.add(
      concl
          ? const Finding(true, 'Has a conclusion.')
          : const Finding(false, 'No clear conclusion. Finish with "In conclusion, ...".'),
    );
    final opinion = lower.contains('in my opinion') ||
        lower.contains('i believe') ||
        lower.contains('i agree') ||
        lower.contains('i disagree') ||
        lower.contains('in my view') ||
        lower.contains('i think') ||
        lower.contains('this essay');
    f.add(
      opinion
          ? const Finding(true, 'Your position is stated.')
          : const Finding(false, 'State your position clearly in the introduction.'),
    );
  }

  // Linking words
  if (used.length >= 4) {
    f.add(Finding(true, 'Good range of linking words: ${used.take(6).join(', ')}.'));
  } else if (used.isNotEmpty) {
    f.add(
      Finding(
        false,
        'Linking words used: ${used.join(', ')}. Try to use at least 4 different ones.',
      ),
    );
  } else {
    f.add(
      const Finding(
        false,
        'No linking words found. Add some from the Linking Words list.',
      ),
    );
  }

  // Repetition
  final counts = <String, int>{};
  for (final m in RegExp(r"[a-z][a-z'-]{3,}").allMatches(lower)) {
    final w = m.group(0)!;
    if (_stop.contains(w)) continue;
    counts[w] = (counts[w] ?? 0) + 1;
  }
  final repeated = counts.entries.where((e) => e.value >= 5).toList()
    ..sort((a, b) => b.value.compareTo(a.value));
  if (repeated.isEmpty) {
    f.add(const Finding(true, 'No obviously over-used words.'));
  } else {
    f.add(
      Finding(
        false,
        'Repeated often: ${repeated.take(4).map((e) => '"${e.key}" x${e.value}').join(', ')}. '
        'Use synonyms or pronouns.',
      ),
    );
  }

  // Sentence length
  if (sents > 0) {
    final avg = words / sents;
    if (avg < 10) {
      f.add(
        Finding(
          false,
          'Sentences are short (average ${avg.toStringAsFixed(1)} words). Combine '
          'ideas with "although", "which", "because".',
        ),
      );
    } else if (avg > 32) {
      f.add(
        Finding(
          false,
          'Sentences are very long (average ${avg.toStringAsFixed(1)} words). Split some.',
        ),
      );
    } else {
      f.add(
        Finding(true, 'Sentence length is balanced (average ${avg.toStringAsFixed(1)} words).'),
      );
    }
  }

  // Formal register
  final contractions = RegExp(r"\b\w+n't\b|\b\w+'(re|ve|ll|d|m)\b").allMatches(lower).length;
  if (contractions > 0) {
    f.add(
      Finding(
        false,
        'Contractions found ($contractions). Write "do not", "it is" in formal writing.',
      ),
    );
  }
  final informal = [for (final i in _informal) if (lower.contains(' $i') ) i.trim()];
  if (informal.isNotEmpty) {
    f.add(
      Finding(
        false,
        'Informal words to replace: ${informal.take(5).join(', ')}.',
      ),
    );
  }

  return WritingReport(
    words: words,
    sentences: sents,
    paragraphs: paras,
    linkersUsed: used,
    findings: f,
  );
}
