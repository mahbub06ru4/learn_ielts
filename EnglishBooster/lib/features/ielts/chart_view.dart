import 'dart:math';

import 'package:flutter/material.dart';

import '../../content/models.dart';
import '../../core/theme.dart';

const _palette = [
  Color(0xFF4F46E5),
  Color(0xFFEF5B5B),
  Color(0xFF0E9F8E),
  Color(0xFFF2994A),
  Color(0xFF8E44AD),
  Color(0xFF2F80ED),
];

/// Draws an IELTS Task 1 chart (bar, line, pie) or a table from [Task1] data.
class ChartView extends StatelessWidget {
  const ChartView({super.key, required this.task});
  final Task1 task;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          task.title,
          style: Theme.of(context).textTheme.titleMedium,
        ),
        Text(
          'Unit: ${task.unit}',
          style: const TextStyle(color: AppColors.inkSoft, fontSize: 12.5),
        ),
        const SizedBox(height: 8),
        if (task.type == ChartType.table)
          _table()
        else
          SizedBox(
            height: task.type == ChartType.pie ? 190 : 220,
            child: CustomPaint(
              size: Size.infinite,
              painter: switch (task.type) {
                ChartType.bar => _BarPainter(task),
                ChartType.line => _LinePainter(task),
                _ => _PiePainter(task),
              },
            ),
          ),
        const SizedBox(height: 8),
        if (task.type == ChartType.pie)
          Wrap(
            spacing: 12,
            runSpacing: 4,
            children: [
              for (var i = 0; i < task.categories.length; i++)
                _legend(
                  _palette[i % _palette.length],
                  '${task.categories[i]} ${_fmt(task.series.first.values[i])}${task.unit == '%' ? '%' : ''}',
                ),
            ],
          )
        else if (task.type != ChartType.table)
          Wrap(
            spacing: 12,
            runSpacing: 4,
            children: [
              for (var i = 0; i < task.series.length; i++)
                _legend(_palette[i % _palette.length], task.series[i].name),
            ],
          ),
      ],
    );
  }

  Widget _legend(Color c, String t) => Row(
    mainAxisSize: MainAxisSize.min,
    children: [
      Container(
        width: 12,
        height: 12,
        decoration: BoxDecoration(color: c, borderRadius: BorderRadius.circular(3)),
      ),
      const SizedBox(width: 5),
      Text(t, style: const TextStyle(fontSize: 12.5)),
    ],
  );

  Widget _table() {
    TableRow row(List<String> cells, {bool head = false}) => TableRow(
      decoration: head
          ? BoxDecoration(color: AppColors.primary.withValues(alpha: 0.08))
          : null,
      children: [
        for (final c in cells)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 6),
            child: Text(
              c,
              textAlign: TextAlign.center,
              style: TextStyle(
                fontWeight: head ? FontWeight.w800 : FontWeight.w600,
                fontSize: 14,
              ),
            ),
          ),
      ],
    );
    return Table(
      border: TableBorder.all(color: const Color(0xFFE3E6F8)),
      children: [
        row(['', ...task.categories], head: true),
        for (final s in task.series) row([s.name, ...s.values.map(_fmt)]),
      ],
    );
  }
}

String _fmt(double v) => v == v.roundToDouble() ? v.round().toString() : v.toString();

double _niceMax(double v) {
  if (v <= 10) return 10;
  final mag = pow(10, (log(v) / ln10).floor()).toDouble();
  final n = v / mag;
  final step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * mag;
}

void _text(Canvas c, String s, Offset at, {double size = 11, Color color = AppColors.inkSoft, bool center = true, bool right = false}) {
  final tp = TextPainter(
    text: TextSpan(text: s, style: TextStyle(fontSize: size, color: color, fontFamily: kBodyFont)),
    textDirection: TextDirection.ltr,
  )..layout();
  final dx = right ? at.dx - tp.width : (center ? at.dx - tp.width / 2 : at.dx);
  tp.paint(c, Offset(dx, at.dy - tp.height / 2));
}

class _Axes {
  _Axes(this.task, Size size)
    : left = 38,
      bottom = 26,
      top = 10,
      w = size.width,
      h = size.height {
    final maxV = task.series.expand((s) => s.values).fold<double>(0, max);
    top0 = _niceMax(maxV);
  }
  final Task1 task;
  final double left, bottom, top, w, h;
  late final double top0;

  Rect get plot => Rect.fromLTRB(left, top, w - 6, h - bottom);
  double y(double v) => plot.bottom - plot.height * v / top0;

  void grid(Canvas c) {
    final p = Paint()
      ..color = const Color(0xFFE3E6F8)
      ..strokeWidth = 1;
    for (var i = 0; i <= 5; i++) {
      final v = top0 * i / 5;
      final yy = y(v);
      c.drawLine(Offset(plot.left, yy), Offset(plot.right, yy), p);
      _text(c, _fmt(v), Offset(plot.left - 5, yy), right: true);
    }
  }
}

class _BarPainter extends CustomPainter {
  _BarPainter(this.t);
  final Task1 t;

  @override
  void paint(Canvas canvas, Size size) {
    final ax = _Axes(t, size)..grid(canvas);
    final n = t.categories.length;
    final groupW = ax.plot.width / n;
    final ns = t.series.length;
    final barW = groupW * 0.7 / ns;
    for (var i = 0; i < n; i++) {
      final gx = ax.plot.left + groupW * i + groupW * 0.15;
      for (var s = 0; s < ns; s++) {
        final v = t.series[s].values[i];
        final r = Rect.fromLTRB(gx + barW * s, ax.y(v), gx + barW * (s + 1) - 2, ax.plot.bottom);
        canvas.drawRRect(
          RRect.fromRectAndCorners(r, topLeft: const Radius.circular(4), topRight: const Radius.circular(4)),
          Paint()..color = _palette[s % _palette.length],
        );
      }
      _text(canvas, t.categories[i], Offset(ax.plot.left + groupW * (i + 0.5), ax.plot.bottom + 13));
    }
  }

  @override
  bool shouldRepaint(covariant _BarPainter old) => old.t != t;
}

class _LinePainter extends CustomPainter {
  _LinePainter(this.t);
  final Task1 t;

  @override
  void paint(Canvas canvas, Size size) {
    final ax = _Axes(t, size)..grid(canvas);
    final n = t.categories.length;
    double x(int i) => n == 1 ? ax.plot.center.dx : ax.plot.left + ax.plot.width * (i + 0.5) / n;
    for (var i = 0; i < n; i++) {
      _text(canvas, t.categories[i], Offset(x(i), ax.plot.bottom + 13));
    }
    for (var s = 0; s < t.series.length; s++) {
      final col = _palette[s % _palette.length];
      final path = Path();
      for (var i = 0; i < n; i++) {
        final p = Offset(x(i), ax.y(t.series[s].values[i]));
        i == 0 ? path.moveTo(p.dx, p.dy) : path.lineTo(p.dx, p.dy);
      }
      canvas.drawPath(
        path,
        Paint()
          ..color = col
          ..style = PaintingStyle.stroke
          ..strokeWidth = 3
          ..strokeJoin = StrokeJoin.round,
      );
      for (var i = 0; i < n; i++) {
        canvas.drawCircle(Offset(x(i), ax.y(t.series[s].values[i])), 4.5, Paint()..color = col);
      }
    }
  }

  @override
  bool shouldRepaint(covariant _LinePainter old) => old.t != t;
}

class _PiePainter extends CustomPainter {
  _PiePainter(this.t);
  final Task1 t;

  @override
  void paint(Canvas canvas, Size size) {
    final vals = t.series.first.values;
    final total = vals.fold<double>(0, (a, b) => a + b);
    final r = min(size.width, size.height) / 2 - 6;
    final rect = Rect.fromCircle(center: size.center(Offset.zero), radius: r);
    var a = -pi / 2;
    for (var i = 0; i < vals.length; i++) {
      final sweep = 2 * pi * vals[i] / total;
      canvas.drawArc(rect, a, sweep, true, Paint()..color = _palette[i % _palette.length]);
      canvas.drawArc(
        rect,
        a,
        sweep,
        true,
        Paint()
          ..color = Colors.white
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2,
      );
      if (vals[i] / total > 0.06) {
        final mid = a + sweep / 2;
        _text(
          canvas,
          '${_fmt(vals[i])}${t.unit == '%' ? '%' : ''}',
          rect.center + Offset(cos(mid), sin(mid)) * (r * 0.68),
          size: 12,
          color: Colors.white,
        );
      }
      a += sweep;
    }
  }

  @override
  bool shouldRepaint(covariant _PiePainter old) => old.t != t;
}
