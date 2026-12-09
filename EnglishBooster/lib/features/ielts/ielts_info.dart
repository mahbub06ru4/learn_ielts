import 'package:flutter/material.dart';

import '../../core/services.dart';
import '../../core/theme.dart';
import '../../core/widgets.dart';

/// One scoring criterion of the public IELTS band descriptors.
class Criterion {
  const Criterion(this.key, this.label, this.bands);
  final String key;
  final String label;

  /// Short paraphrase of what the band looks like: band -> description.
  final Map<int, String> bands;
}

const speakingCriteria = [
  Criterion('f', 'Fluency and coherence', {
    5: 'Keeps going but with noticeable pauses and repetition; uses simple linking.',
    6: 'Willing to speak at length; some hesitation and self-correction; uses a range of linking words, not always accurately.',
    7: 'Speaks at length without effort; hesitation is mostly about ideas, not language; uses a range of linking devices.',
    8: 'Fluent; rare hesitation; develops topics fully and appropriately.',
  }),
  Criterion('l', 'Lexical resource', {
    5: 'Manages familiar topics with basic vocabulary; limited flexibility when paraphrasing.',
    6: 'Wide enough vocabulary to discuss topics at length; paraphrases with mixed success.',
    7: 'Flexible vocabulary; some less common words and idiomatic language; collocations mostly right.',
    8: 'Wide range, used skilfully and precisely; occasional small slips only.',
  }),
  Criterion('g', 'Grammatical range and accuracy', {
    5: 'Basic forms controlled; complex sentences attempted but with frequent errors.',
    6: 'Mix of simple and complex structures; errors are frequent but rarely block understanding.',
    7: 'Range of complex structures with some flexibility; many error-free sentences.',
    8: 'Wide range, mostly accurate; only occasional non-systematic mistakes.',
  }),
  Criterion('p', 'Pronunciation', {
    5: 'Some control of features, but mispronunciations sometimes reduce clarity.',
    6: 'Uses some features of pronunciation, but control is uneven; generally understood.',
    7: 'Shows the positive features of band 6 and some of band 8; easy to understand.',
    8: 'Wide range of features, sustained; easy to understand throughout; accent has little effect.',
  }),
];

const writingCriteria = [
  Criterion('t', 'Task response / achievement', {
    5: 'Addresses the task only partly; position or overview unclear; ideas not well developed.',
    6: 'Addresses all parts, though some are more fully covered; relevant position; some ideas lack support.',
    7: 'Addresses all parts; clear position; main ideas extended and supported (Task 1: clear overview, key features highlighted).',
    8: 'Sufficiently addresses all parts; well-developed, relevant, extended ideas.',
  }),
  Criterion('c', 'Coherence and cohesion', {
    5: 'Some organisation but not overall progression; cohesive devices inadequate or over-used.',
    6: 'Arranges information coherently with clear overall progression; cohesion used but sometimes faulty or mechanical.',
    7: 'Logical organisation; clear progression in each paragraph; range of cohesive devices.',
    8: 'Sequences information logically; manages paragraphing well; cohesion skilfully handled.',
  }),
  Criterion('l', 'Lexical resource', {
    5: 'Limited range; noticeable errors in spelling and word formation.',
    6: 'Adequate range; attempts less common vocabulary with some inaccuracy.',
    7: 'Sufficient range; some awareness of style and collocation; occasional errors.',
    8: 'Wide range fluently and flexibly; rare errors.',
  }),
  Criterion('g', 'Grammatical range and accuracy', {
    5: 'Limited range of structures; frequent errors, some cause difficulty.',
    6: 'Mix of simple and complex sentences; errors rarely reduce communication.',
    7: 'Variety of complex structures; frequent error-free sentences.',
    8: 'Wide range; majority of sentences error-free.',
  }),
];

/// Raw score to band (public conversion tables for 40-item tests; the exact
/// table can change a little between test versions).
const listeningBands = <(int, double)>[
  (39, 9.0), (37, 8.5), (35, 8.0), (32, 7.5), (30, 7.0), (26, 6.5),
  (23, 6.0), (18, 5.5), (16, 5.0), (13, 4.5), (10, 4.0),
];
const readingBands = <(int, double)>[
  (39, 9.0), (37, 8.5), (35, 8.0), (33, 7.5), (30, 7.0), (27, 6.5),
  (23, 6.0), (19, 5.5), (15, 5.0), (13, 4.5), (10, 4.0),
];

/// Scales a raw score on any test length to a 40-item band estimate.
double bandFromRaw(int correct, int total, List<(int, double)> table) {
  if (total <= 0) return 0;
  final scaled = (correct * 40 / total).round();
  for (final (min, band) in table) {
    if (scaled >= min) return band;
  }
  return 3.5;
}

/// Opens a self-rating dialog. Returns true when the learner saved it.
Future<bool> showSelfRating(
  BuildContext context, {
  required String kind,
  required String id,
  required List<Criterion> criteria,
}) async {
  final values = {for (final c in criteria) c.key: 6.0};
  final saved = await showModalBottomSheet<bool>(
    context: context,
    isScrollControlled: true,
    showDragHandle: true,
    builder: (ctx) => StatefulBuilder(
      builder: (ctx, setS) => SafeArea(
        child: SingleChildScrollView(
          padding: EdgeInsets.fromLTRB(
            20,
            0,
            20,
            20 + MediaQuery.of(ctx).viewInsets.bottom,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Rate yourself honestly',
                style: Theme.of(ctx).textTheme.titleLarge,
              ),
              const SizedBox(height: 4),
              const Text(
                'Compare with the sample and the descriptors. Your rating is '
                'only for tracking; it is not an official score.',
                style: TextStyle(color: AppColors.inkSoft),
              ),
              for (final c in criteria) ...[
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        c.label,
                        style: const TextStyle(fontWeight: FontWeight.w800),
                      ),
                    ),
                    Pill(values[c.key]!.toStringAsFixed(1)),
                  ],
                ),
                Slider(
                  value: values[c.key]!,
                  min: 4,
                  max: 9,
                  divisions: 10,
                  label: values[c.key]!.toStringAsFixed(1),
                  onChanged: (v) => setS(() => values[c.key] = v),
                ),
                Text(
                  c.bands[(values[c.key]!.floor().clamp(5, 8))] ?? '',
                  style: const TextStyle(
                    color: AppColors.inkSoft,
                    fontSize: 13,
                  ),
                ),
              ],
              const SizedBox(height: 16),
              FilledButton(
                onPressed: () => Navigator.of(ctx).pop(true),
                child: const Text('Save rating'),
              ),
            ],
          ),
        ),
      ),
    ),
  );
  if (saved == true) {
    final avg = values.values.reduce((a, b) => a + b) / values.length;
    progress.addSelfRating({
      'kind': kind,
      'id': id,
      ...values,
      'avg': (avg * 2).round() / 2,
    });
    progress.addXp(10);
    return true;
  }
  return false;
}

// ---------------------------------------------------------------- screens

class IeltsInfoScreen extends StatelessWidget {
  const IeltsInfoScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('IELTS at a glance')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          _block(context, Skill.listening, 'Listening', '30 min + 10 min transfer  -  40 questions', [
            'Four recordings: everyday conversation, everyday monologue, '
                'academic discussion, academic lecture.',
            'You hear each recording once. Read the questions during the pauses.',
            'Question types: form / note / table completion, multiple choice, '
                'matching, map or plan labelling, sentence completion.',
            'Spelling counts. Check singular/plural and word limits.',
          ]),
          _block(context, Skill.reading, 'Reading (Academic)', '60 min  -  3 passages  -  40 questions', [
            'Texts come from books, journals and newspapers; difficulty rises.',
            'Types: True / False / Not Given, Yes / No / Not Given, matching headings, '
                'matching information, multiple choice, sentence and summary completion.',
            'No extra time to copy answers: write on the answer sheet as you go.',
            'About 20 minutes per passage. Skip hard questions and return.',
          ]),
          _block(context, Skill.writing, 'Writing', '60 min  -  2 tasks', [
            'Task 1 (Academic): describe a chart, table, graph or process, at least 150 words, about 20 minutes.',
            'Task 2: an essay in at least 250 words, about 40 minutes. It carries more weight than Task 1.',
            'Four criteria: task response, coherence and cohesion, lexical resource, grammatical range and accuracy.',
          ]),
          _block(context, Skill.speaking, 'Speaking', '11 - 14 min  -  face to face', [
            'Part 1 (4-5 min): introduction and familiar topics such as home, work, hobbies.',
            'Part 2 (3-4 min): one minute to prepare, then talk for 1-2 minutes on a cue card.',
            'Part 3 (4-5 min): abstract discussion linked to the Part 2 topic.',
            'Four criteria: fluency and coherence, lexical resource, grammatical range and accuracy, pronunciation.',
          ]),
          const SectionTitle('Raw score to band (40 items)'),
          _table(context),
          const SizedBox(height: 8),
          const Text(
            'Tables are approximate and based on public information. Real tests '
            'may convert slightly differently. Overall band is the average of the four skills, '
            'rounded to the nearest half band.',
            style: TextStyle(color: AppColors.inkSoft, fontSize: 13),
          ),
        ],
      ),
    );
  }

  Widget _block(
    BuildContext context,
    Skill s,
    String title,
    String sub,
    List<String> points,
  ) {
    return SoftCard(
      margin: const EdgeInsets.only(top: 12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Text(s.emoji, style: const TextStyle(fontSize: 26)),
              const SizedBox(width: 10),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(title, style: Theme.of(context).textTheme.titleMedium),
                    Text(
                      sub,
                      style: const TextStyle(
                        color: AppColors.inkSoft,
                        fontSize: 13,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          for (final p in points)
            Padding(
              padding: const EdgeInsets.only(bottom: 4),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('•  ', style: TextStyle(color: s.color, fontSize: 16)),
                  Expanded(child: Text(p, style: const TextStyle(height: 1.35))),
                ],
              ),
            ),
        ],
      ),
    );
  }

  Widget _table(BuildContext context) {
    TableRow row(String a, String b, String c, {bool head = false}) {
      final st = TextStyle(
        fontWeight: head ? FontWeight.w800 : FontWeight.w600,
        color: head ? AppColors.primary : AppColors.ink,
      );
      return TableRow(
        children: [
          for (final t in [a, b, c])
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 6),
              child: Text(t, style: st, textAlign: TextAlign.center),
            ),
        ],
      );
    }

    final bands = [for (final e in listeningBands) e.$2];
    return SoftCard(
      child: Table(
        children: [
          row('Band', 'Listening', 'Reading', head: true),
          for (final b in bands)
            row(
              b.toString(),
              '${listeningBands.firstWhere((e) => e.$2 == b).$1}+',
              '${readingBands.firstWhere((e) => e.$2 == b).$1}+',
            ),
        ],
      ),
    );
  }
}

class BandDescriptorsScreen extends StatelessWidget {
  const BandDescriptorsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    Widget group(String title, List<Criterion> list, Color color) {
      return Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SectionTitle(title),
          for (final c in list)
            SoftCard(
              margin: const EdgeInsets.only(bottom: 10),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    c.label,
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                  const SizedBox(height: 6),
                  for (final e in c.bands.entries)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 6),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Pill('Band ${e.key}', color: color),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              e.value,
                              style: const TextStyle(fontSize: 14, height: 1.35),
                            ),
                          ),
                        ],
                      ),
                    ),
                ],
              ),
            ),
        ],
      );
    }

    return Scaffold(
      appBar: AppBar(title: const Text('Band descriptors')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          const Text(
            'Short paraphrases of the public IELTS band descriptors, to help you '
            'rate your own practice.',
            style: TextStyle(color: AppColors.inkSoft),
          ),
          group('Speaking', speakingCriteria, Skill.speaking.color),
          group('Writing', writingCriteria, Skill.writing.color),
        ],
      ),
    );
  }
}
