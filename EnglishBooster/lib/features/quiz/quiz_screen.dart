import 'dart:math';

import 'package:flutter/material.dart';

import '../../content/models.dart';
import '../../core/services.dart';
import '../../core/theme.dart';
import '../../core/widgets.dart';
import 'result_screen.dart';

/// Plays a list of questions one by one: multiple choice, True/False/Not
/// Given, word order and typed gap-fill. Shows an explanation after each one.
class QuizScreen extends StatefulWidget {
  const QuizScreen({
    super.key,
    required this.title,
    required this.questions,
    required this.skill,
    this.unitId,
    this.xpPerCorrect = 5,
  });

  final String title;
  final List<Question> questions;
  final Skill skill;

  /// When set, the best score is saved under this id.
  final String? unitId;
  final int xpPerCorrect;

  @override
  State<QuizScreen> createState() => _QuizScreenState();
}

class _QuizScreenState extends State<QuizScreen> {
  int _i = 0;
  int? _picked;
  bool _checked = false;
  bool _right = false;
  final _typed = TextEditingController();
  List<String> _bank = [];
  List<String> _chosen = [];
  final List<Question> _wrong = [];
  int _correct = 0;

  Question get q => widget.questions[_i];

  @override
  void initState() {
    super.initState();
    _prepare();
  }

  @override
  void dispose() {
    _typed.dispose();
    speech.stop();
    super.dispose();
  }

  void _prepare() {
    _picked = null;
    _checked = false;
    _typed.clear();
    _chosen = [];
    if (q.kind == QKind.order) {
      _bank = List.of(q.options)..shuffle(Random(q.id.hashCode));
      if (_bank.join(' ') == q.accepted.first) {
        _bank = _bank.reversed.toList();
      }
    }
  }

  void _submit(Object given) {
    if (_checked) return;
    final ok = q.isCorrect(given);
    progress.record(widget.skill, ok);
    setState(() {
      _checked = true;
      _right = ok;
      if (ok) {
        _correct++;
      } else {
        _wrong.add(q);
      }
    });
  }

  void _next() {
    if (_i + 1 < widget.questions.length) {
      setState(() {
        _i++;
        _prepare();
      });
      return;
    }
    final total = widget.questions.length;
    final percent = (100 * _correct / total).round();
    final xp = _correct * widget.xpPerCorrect + (_correct == total ? 10 : 0);
    progress.addXp(xp);
    if (widget.unitId != null) progress.finishUnit(widget.unitId!, percent);
    Navigator.of(context).pushReplacement(
      MaterialPageRoute(
        builder: (_) => ResultScreen(
          title: widget.title,
          skill: widget.skill,
          correct: _correct,
          total: total,
          xp: xp,
          wrong: _wrong,
        ),
      ),
    );
  }

  Future<bool> _confirmLeave() async {
    if (_i == 0 && !_checked) return true;
    final leave = await showDialog<bool>(
      context: context,
      builder: (c) => AlertDialog(
        title: const Text('Leave this practice?'),
        content: const Text('Your answers so far are kept in your progress.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(c, false),
            child: const Text('Keep going'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(c, true),
            child: const Text('Leave'),
          ),
        ],
      ),
    );
    return leave ?? false;
  }

  @override
  Widget build(BuildContext context) {
    final color = widget.skill.color;
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) async {
        if (didPop) return;
        final nav = Navigator.of(context);
        if (await _confirmLeave()) nav.pop();
      },
      child: Scaffold(
        appBar: AppBar(
          title: Text(widget.title),
          leading: IconButton(
            icon: const Icon(Icons.close_rounded),
            tooltip: 'Close',
            onPressed: () async {
              final nav = Navigator.of(context);
              if (await _confirmLeave()) nav.pop();
            },
          ),
        ),
        body: SafeArea(
          child: Column(
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 4, 20, 8),
                child: Row(
                  children: [
                    Expanded(
                      child: ThickBar(
                        value: _i / widget.questions.length,
                        color: color,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Text(
                      '${_i + 1} / ${widget.questions.length}',
                      style: const TextStyle(
                        fontWeight: FontWeight.w800,
                        color: AppColors.inkSoft,
                      ),
                    ),
                  ],
                ),
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 8, 20, 20),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      _promptCard(color),
                      const SizedBox(height: 14),
                      _answerArea(color),
                      if (_checked) ...[
                        const SizedBox(height: 14),
                        _feedback(),
                      ],
                    ],
                  ),
                ),
              ),
              _bottomBar(color),
            ],
          ),
        ),
      ),
    );
  }

  Widget _promptCard(Color color) {
    return SoftCard(
      borderColor: color.withValues(alpha: 0.4),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (q.context != null && q.context!.isNotEmpty) ...[
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: color.withValues(alpha: 0.08),
                borderRadius: BorderRadius.circular(14),
              ),
              child: Text(
                q.context!,
                style: const TextStyle(fontSize: 16, height: 1.45),
              ),
            ),
            const SizedBox(height: 12),
          ],
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Text(
                  q.prompt,
                  style: const TextStyle(
                    fontFamily: kDisplayFont,
                    fontWeight: FontWeight.w600,
                    fontSize: 19,
                    height: 1.35,
                    color: AppColors.ink,
                  ),
                ),
              ),
              if (q.speak != null) ...[
                const SizedBox(width: 10),
                SpeakButton(q.speak!, color: color),
              ],
            ],
          ),
        ],
      ),
    );
  }

  Widget _answerArea(Color color) {
    switch (q.kind) {
      case QKind.mcq:
      case QKind.tfng:
      case QKind.ynng:
        return Column(
          children: [
            for (var k = 0; k < q.options.length; k++)
              _OptionTile(
                label: q.options[k],
                badge: String.fromCharCode(65 + k),
                color: color,
                state: !_checked
                    ? (_picked == k ? _Tile.picked : _Tile.idle)
                    : k == q.answer
                    ? _Tile.right
                    : k == _picked
                    ? _Tile.wrong
                    : _Tile.dim,
                onTap: _checked
                    ? null
                    : () {
                        setState(() => _picked = k);
                        _submit(k);
                      },
              ),
          ],
        );
      case QKind.type:
        return TextField(
          controller: _typed,
          enabled: !_checked,
          autocorrect: false,
          enableSuggestions: false,
          textCapitalization: TextCapitalization.none,
          style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700),
          decoration: InputDecoration(
            hintText: 'Type your answer',
            filled: true,
            fillColor: Colors.white,
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(16),
              borderSide: BorderSide(color: color),
            ),
          ),
          onChanged: (_) => setState(() {}),
          onSubmitted: (v) => v.trim().isEmpty ? null : _submit(v),
        );
      case QKind.order:
        return Column(
          children: [
            Container(
              constraints: const BoxConstraints(minHeight: 84),
              width: double.infinity,
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: color.withValues(alpha: 0.5)),
              ),
              child: Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  for (var k = 0; k < _chosen.length; k++)
                    _WordChip(
                      _chosen[k],
                      color: color,
                      filled: true,
                      onTap: _checked
                          ? null
                          : () => setState(() {
                              _bank.add(_chosen.removeAt(k));
                            }),
                    ),
                ],
              ),
            ),
            const SizedBox(height: 12),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              alignment: WrapAlignment.center,
              children: [
                for (var k = 0; k < _bank.length; k++)
                  _WordChip(
                    _bank[k],
                    color: color,
                    onTap: _checked
                        ? null
                        : () => setState(() {
                            _chosen.add(_bank.removeAt(k));
                          }),
                  ),
              ],
            ),
          ],
        );
    }
  }

  Widget _feedback() {
    final ok = _right;
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: ok ? AppColors.successSoft : AppColors.retrySoft,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(
          color: ok ? AppColors.success : AppColors.retry,
          width: 1.5,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            ok ? 'Correct! 🎉' : 'Not quite',
            style: TextStyle(
              fontFamily: kDisplayFont,
              fontWeight: FontWeight.w700,
              fontSize: 18,
              color: ok ? AppColors.success : AppColors.retry,
            ),
          ),
          if (!ok) ...[
            const SizedBox(height: 4),
            Text.rich(
              TextSpan(
                children: [
                  const TextSpan(text: 'Answer: '),
                  TextSpan(
                    text: q.correctText,
                    style: const TextStyle(fontWeight: FontWeight.w800),
                  ),
                ],
              ),
            ),
          ],
          if (q.explanation.isNotEmpty) ...[
            const SizedBox(height: 6),
            Text(q.explanation, style: const TextStyle(height: 1.4)),
          ],
        ],
      ),
    );
  }

  Widget _bottomBar(Color color) {
    final isLast = _i + 1 == widget.questions.length;
    Widget button;
    if (_checked) {
      button = FilledButton(
        style: FilledButton.styleFrom(backgroundColor: color),
        onPressed: _next,
        child: Text(isLast ? 'See my results' : 'Next'),
      );
    } else if (q.kind == QKind.type) {
      button = FilledButton(
        style: FilledButton.styleFrom(backgroundColor: color),
        onPressed: _typed.text.trim().isEmpty
            ? null
            : () => _submit(_typed.text),
        child: const Text('Check'),
      );
    } else if (q.kind == QKind.order) {
      button = FilledButton(
        style: FilledButton.styleFrom(backgroundColor: color),
        onPressed: _bank.isNotEmpty ? null : () => _submit(_chosen.join(' ')),
        child: const Text('Check'),
      );
    } else {
      button = const SizedBox(height: 54);
    }
    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 4, 20, 14),
      child: button,
    );
  }
}

enum _Tile { idle, picked, right, wrong, dim }

class _OptionTile extends StatelessWidget {
  const _OptionTile({
    required this.label,
    required this.badge,
    required this.color,
    required this.state,
    required this.onTap,
  });
  final String label;
  final String badge;
  final Color color;
  final _Tile state;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final (bg, border) = switch (state) {
      _Tile.right => (AppColors.successSoft, AppColors.success),
      _Tile.wrong => (AppColors.retrySoft, AppColors.retry),
      _Tile.picked => (color.withValues(alpha: 0.1), color),
      _ => (Colors.white, const Color(0xFFD9DDF3)),
    };
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Opacity(
        opacity: state == _Tile.dim ? 0.55 : 1,
        child: Material(
          color: Colors.transparent,
          child: InkWell(
            borderRadius: BorderRadius.circular(18),
            onTap: onTap,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
              decoration: BoxDecoration(
                color: bg,
                borderRadius: BorderRadius.circular(18),
                border: Border.all(
                  color: border,
                  width: state == _Tile.idle || state == _Tile.dim ? 1.5 : 2.5,
                ),
              ),
              child: Row(
                children: [
                  Container(
                    width: 30,
                    height: 30,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: state == _Tile.right
                          ? AppColors.success
                          : state == _Tile.wrong
                          ? AppColors.retry
                          : color,
                      shape: BoxShape.circle,
                    ),
                    child: Text(
                      badge,
                      style: const TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.w900,
                        fontSize: 14,
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      label,
                      style: const TextStyle(
                        fontSize: 16.5,
                        fontWeight: FontWeight.w700,
                        height: 1.3,
                      ),
                    ),
                  ),
                  if (state == _Tile.right)
                    const Icon(
                      Icons.check_circle_rounded,
                      color: AppColors.success,
                    ),
                  if (state == _Tile.wrong)
                    const Icon(Icons.cancel_rounded, color: AppColors.retry),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _WordChip extends StatelessWidget {
  const _WordChip(
    this.text, {
    required this.color,
    this.filled = false,
    this.onTap,
  });
  final String text;
  final Color color;
  final bool filled;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: filled ? color : Colors.white,
      borderRadius: BorderRadius.circular(14),
      child: InkWell(
        borderRadius: BorderRadius.circular(14),
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(14),
            border: Border.all(color: color, width: 1.5),
          ),
          child: Text(
            text,
            style: TextStyle(
              fontWeight: FontWeight.w800,
              fontSize: 16,
              color: filled ? Colors.white : AppColors.ink,
            ),
          ),
        ),
      ),
    );
  }
}
