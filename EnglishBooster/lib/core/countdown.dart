import 'dart:async';

import 'package:flutter/material.dart';

import 'theme.dart';

/// A count-down clock with start / pause and a progress ring. Used for the
/// IELTS preparation minute, long turn, reading and writing timers.
class Countdown extends StatefulWidget {
  const Countdown({
    super.key,
    required this.seconds,
    this.label = '',
    this.color = AppColors.primary,
    this.onDone,
    this.onStart,
    this.autoStart = false,
    this.countUp = false,
  });

  final int seconds;
  final String label;
  final Color color;
  final VoidCallback? onDone;
  final VoidCallback? onStart;
  final bool autoStart;

  /// Show elapsed time instead of time left.
  final bool countUp;

  @override
  State<Countdown> createState() => CountdownState();
}

class CountdownState extends State<Countdown> {
  Timer? _t;
  int _left = 0;
  bool _running = false;

  int get left => _left;
  int get elapsed => widget.seconds - _left;
  bool get running => _running;

  @override
  void initState() {
    super.initState();
    _left = widget.seconds;
    if (widget.autoStart) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) start();
      });
    }
  }

  @override
  void didUpdateWidget(covariant Countdown oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.seconds != widget.seconds && !_running) {
      setState(() => _left = widget.seconds);
    }
  }

  @override
  void dispose() {
    _t?.cancel();
    super.dispose();
  }

  void start() {
    if (_running) return;
    if (_left <= 0) _left = widget.seconds;
    setState(() => _running = true);
    widget.onStart?.call();
    _t = Timer.periodic(const Duration(seconds: 1), (t) {
      if (!mounted) return;
      setState(() => _left--);
      if (_left <= 0) {
        t.cancel();
        setState(() {
          _left = 0;
          _running = false;
        });
        widget.onDone?.call();
      }
    });
  }

  void stop() {
    _t?.cancel();
    if (mounted) setState(() => _running = false);
  }

  void reset() {
    _t?.cancel();
    if (mounted) {
      setState(() {
        _running = false;
        _left = widget.seconds;
      });
    }
  }

  static String format(int s) {
    final m = s ~/ 60;
    return '$m:${(s % 60).toString().padLeft(2, '0')}';
  }

  @override
  Widget build(BuildContext context) {
    final frac = widget.seconds == 0 ? 0.0 : _left / widget.seconds;
    final danger = _left <= 10 && _running && !widget.countUp;
    final shown = widget.countUp ? widget.seconds - _left : _left;
    final col = danger ? AppColors.retry : widget.color;
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        SizedBox(
          width: 64,
          height: 64,
          child: Stack(
            alignment: Alignment.center,
            children: [
              SizedBox.expand(
                child: CircularProgressIndicator(
                  value: widget.countUp ? 1 - frac : frac,
                  strokeWidth: 6,
                  color: col,
                  backgroundColor: col.withValues(alpha: 0.15),
                ),
              ),
              Text(
                format(shown),
                style: TextStyle(
                  fontWeight: FontWeight.w800,
                  fontSize: 14,
                  color: col,
                ),
              ),
            ],
          ),
        ),
        const SizedBox(width: 12),
        Flexible(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              if (widget.label.isNotEmpty)
                Text(
                  widget.label,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontWeight: FontWeight.w800,
                    color: AppColors.ink,
                  ),
                ),
              TextButton(
                style: TextButton.styleFrom(
                  padding: EdgeInsets.zero,
                  minimumSize: const Size(10, 30),
                  tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                ),
                onPressed: _running ? stop : start,
                child: Text(
                  _running
                      ? 'Pause'
                      : (_left == widget.seconds ? 'Start' : 'Resume'),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
