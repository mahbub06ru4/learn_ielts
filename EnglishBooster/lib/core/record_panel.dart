import 'dart:async';

import 'package:flutter/material.dart';

import 'services.dart';
import 'theme.dart';

/// Record yourself, then play it back. Nothing is uploaded or scored: the
/// learner compares with the model answer and rates themselves.
class RecordPanel extends StatefulWidget {
  const RecordPanel({
    super.key,
    this.color = AppColors.retry,
    this.onTake,
    this.compact = false,
  });

  final Color color;
  final bool compact;

  /// Called with the length of every finished take (seconds).
  final void Function(int seconds)? onTake;

  @override
  State<RecordPanel> createState() => _RecordPanelState();
}

class _RecordPanelState extends State<RecordPanel> {
  late final VoiceRec _rec = Services.instance.makeRecorder();
  Timer? _tick;
  int _seconds = 0;
  bool _recording = false;
  bool _hasTake = false;
  bool _playing = false;
  String? _path;
  String? _error;

  @override
  void dispose() {
    _tick?.cancel();
    _rec.dispose();
    super.dispose();
  }

  Future<void> _toggle() async {
    if (_recording) {
      _tick?.cancel();
      final p = await _rec.stop();
      if (!mounted) return;
      setState(() {
        _recording = false;
        _hasTake = true;
        _path = p;
      });
      widget.onTake?.call(_seconds);
      return;
    }
    await speech.stop();
    final ok = await _rec.start();
    if (!mounted) return;
    if (!ok) {
      setState(() => _error = 'Microphone permission is needed to record.');
      return;
    }
    setState(() {
      _error = null;
      _recording = true;
      _hasTake = false;
      _seconds = 0;
    });
    _tick = Timer.periodic(const Duration(seconds: 1), (_) {
      if (mounted) setState(() => _seconds++);
    });
  }

  Future<void> _play() async {
    final p = _path;
    if (p == null) return;
    if (_playing) {
      await _rec.stopPlayback();
      setState(() => _playing = false);
      return;
    }
    setState(() => _playing = true);
    await _rec.play(p);
    // The player has no completion hook here; release the button later.
    Future.delayed(Duration(seconds: _seconds + 1), () {
      if (mounted) setState(() => _playing = false);
    });
  }

  String get _time {
    final m = _seconds ~/ 60;
    final s = (_seconds % 60).toString().padLeft(2, '0');
    return '$m:$s';
  }

  @override
  Widget build(BuildContext context) {
    final c = widget.color;
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            FilledButton.icon(
              style: FilledButton.styleFrom(
                backgroundColor: _recording ? AppColors.ink : c,
                minimumSize: const Size(150, 48),
              ),
              onPressed: _toggle,
              icon: Icon(
                _recording ? Icons.stop_rounded : Icons.mic_rounded,
              ),
              label: Text(
                _recording
                    ? 'Stop  $_time'
                    : _hasTake
                    ? 'Record again'
                    : 'Record',
              ),
            ),
            if (_hasTake && _path != null) ...[
              const SizedBox(width: 10),
              OutlinedButton.icon(
                style: OutlinedButton.styleFrom(
                  minimumSize: const Size(120, 48),
                ),
                onPressed: _play,
                icon: Icon(
                  _playing ? Icons.stop_rounded : Icons.play_arrow_rounded,
                ),
                label: Text(_playing ? 'Stop' : 'Play'),
              ),
            ],
          ],
        ),
        if (_hasTake && _path == null)
          const Padding(
            padding: EdgeInsets.only(top: 6),
            child: Text(
              'Saved (no playback on this device).',
              style: TextStyle(color: AppColors.inkSoft, fontSize: 12.5),
            ),
          ),
        if (_error != null)
          Padding(
            padding: const EdgeInsets.only(top: 6),
            child: Text(
              _error!,
              style: const TextStyle(color: AppColors.retry, fontSize: 13),
            ),
          ),
      ],
    );
  }
}
