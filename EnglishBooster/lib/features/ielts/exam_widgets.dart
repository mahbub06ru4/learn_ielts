import 'package:flutter/material.dart';

import '../../content/models.dart';
import '../../core/theme.dart';
import '../../core/widgets.dart';

/// A whole question set answered on one page, checked together (like the
/// real IELTS Reading and Listening papers).
class ExamQuestions extends StatefulWidget {
  const ExamQuestions({
    super.key,
    required this.questions,
    required this.skill,
    required this.onSubmit,
    this.footer,
    this.submitLabel = 'Check my answers',
  });

  final List<Question> questions;
  final Skill skill;
  final String submitLabel;
  final void Function(List<bool> correct) onSubmit;

  /// Shown under the questions once they are checked.
  final Widget? footer;

  @override
  State<ExamQuestions> createState() => _ExamQuestionsState();
}

class _ExamQuestionsState extends State<ExamQuestions> {
  late final List<Object?> _given = List.filled(widget.questions.length, null);
  late final List<TextEditingController> _ctl = [
    for (final _ in widget.questions) TextEditingController(),
  ];
  bool _checked = false;
  List<bool> _ok = [];

  @override
  void dispose() {
    for (final c in _ctl) {
      c.dispose();
    }
    super.dispose();
  }

  bool _isChoice(Question q) =>
      q.kind == QKind.mcq || q.kind == QKind.tfng || q.kind == QKind.ynng;

  void _submit() {
    final res = <bool>[];
    for (var i = 0; i < widget.questions.length; i++) {
      final q = widget.questions[i];
      final g = _isChoice(q) ? _given[i] : _ctl[i].text;
      res.add(g != null && q.isCorrect(g));
    }
    FocusScope.of(context).unfocus();
    setState(() {
      _ok = res;
      _checked = true;
    });
    widget.onSubmit(res);
  }

  @override
  Widget build(BuildContext context) {
    final answered = [
      for (var i = 0; i < widget.questions.length; i++)
        _isChoice(widget.questions[i])
            ? _given[i] != null
            : _ctl[i].text.trim().isNotEmpty,
    ].where((a) => a).length;
    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 12, 20, 32),
      children: [
        for (var i = 0; i < widget.questions.length; i++) _card(i),
        const SizedBox(height: 8),
        if (!_checked)
          FilledButton(
            onPressed: _submit,
            child: Text('${widget.submitLabel}  ($answered/${widget.questions.length})'),
          ),
        if (_checked && widget.footer != null) widget.footer!,
      ],
    );
  }

  Widget _card(int i) {
    final q = widget.questions[i];
    final good = _checked && _ok[i];
    final bad = _checked && !_ok[i];
    return SoftCard(
      margin: const EdgeInsets.only(bottom: 12),
      color: good ? AppColors.successSoft : bad ? AppColors.retrySoft : null,
      borderColor: good ? AppColors.success : bad ? AppColors.retry : null,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              CircleAvatar(
                radius: 13,
                backgroundColor: widget.skill.color,
                child: Text(
                  '${i + 1}',
                  style: const TextStyle(
                    color: Colors.white,
                    fontWeight: FontWeight.w800,
                    fontSize: 13,
                  ),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Text(
                  q.prompt,
                  style: const TextStyle(
                    fontWeight: FontWeight.w700,
                    fontSize: 16,
                    height: 1.35,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          if (_isChoice(q))
            for (var k = 0; k < q.options.length; k++) _option(i, q, k)
          else
            TextField(
              controller: _ctl[i],
              enabled: !_checked,
              onChanged: (_) => setState(() {}),
              decoration: const InputDecoration(
                hintText: 'Type your answer',
                border: OutlineInputBorder(),
                isDense: true,
              ),
            ),
          if (_checked) ...[
            const SizedBox(height: 8),
            Text(
              bad ? 'Answer: ${q.correctText}' : 'Correct',
              style: TextStyle(
                fontWeight: FontWeight.w800,
                color: bad ? AppColors.retry : AppColors.success,
              ),
            ),
            if (q.explanation.isNotEmpty)
              Text(
                q.explanation,
                style: const TextStyle(color: AppColors.inkSoft, fontSize: 14),
              ),
          ],
        ],
      ),
    );
  }

  Widget _option(int i, Question q, int k) {
    final selected = _given[i] == k;
    final isRight = _checked && q.answer == k;
    Color border = const Color(0xFFD7DBF0);
    Color fill = Colors.white;
    if (selected) {
      border = AppColors.primary;
      fill = AppColors.primary.withValues(alpha: 0.08);
    }
    if (isRight) {
      border = AppColors.success;
      fill = AppColors.successSoft;
    } else if (_checked && selected) {
      border = AppColors.retry;
      fill = AppColors.retrySoft;
    }
    return Padding(
      padding: const EdgeInsets.only(bottom: 6),
      child: InkWell(
        borderRadius: BorderRadius.circular(12),
        onTap: _checked ? null : () => setState(() => _given[i] = k),
        child: Container(
          width: double.infinity,
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
          decoration: BoxDecoration(
            color: fill,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: border, width: selected || isRight ? 2 : 1),
          ),
          child: Text(q.options[k], style: const TextStyle(fontSize: 15.5)),
        ),
      ),
    );
  }
}
