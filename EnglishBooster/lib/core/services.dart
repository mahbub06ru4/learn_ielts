import 'dart:async';

import 'package:audioplayers/audioplayers.dart';
import 'package:flutter_tts/flutter_tts.dart';
import 'package:path_provider/path_provider.dart';
import 'package:record/record.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../content/content.dart';
import 'progress.dart';

/// Reads English text aloud with the phone's own text-to-speech engine, so it
/// works offline. Tests use [FakeSpeech].
abstract class SpeechOut {
  bool get available;
  Future<void> init();

  /// Speaks [text] and completes when the voice has finished (or stopped).
  Future<void> speak(
    String text, {
    double rate = 0.45,
    double pitch = 1.0,
    String locale = 'en-US',
  });
  Future<void> stop();
}

class PhoneSpeech implements SpeechOut {
  final FlutterTts _tts = FlutterTts();
  bool _ok = false;
  Completer<void>? _done;

  @override
  bool get available => _ok;

  @override
  Future<void> init() async {
    try {
      await _tts.awaitSpeakCompletion(false);
      _tts.setCompletionHandler(() => _finish());
      _tts.setCancelHandler(() => _finish());
      _tts.setErrorHandler((_) => _finish());
      final langs = await _tts.getLanguages;
      _ok = langs is List && langs.isNotEmpty;
      await _tts.setLanguage('en-US');
      await _tts.setVolume(1.0);
    } catch (_) {
      _ok = false;
    }
  }

  void _finish() {
    final c = _done;
    if (c != null && !c.isCompleted) c.complete();
  }

  @override
  Future<void> speak(
    String text, {
    double rate = 0.45,
    double pitch = 1.0,
    String locale = 'en-US',
  }) async {
    if (!_ok) return;
    await stop();
    _done = Completer<void>();
    try {
      await _tts.setLanguage(locale);
      await _tts.setSpeechRate(rate);
      await _tts.setPitch(pitch);
      await _tts.speak(text);
      await _done!.future.timeout(
        Duration(seconds: 20 + text.length ~/ 6),
        onTimeout: () {},
      );
    } catch (_) {
      _finish();
    }
  }

  @override
  Future<void> stop() async {
    try {
      await _tts.stop();
    } catch (_) {}
    _finish();
  }
}

class FakeSpeech implements SpeechOut {
  final List<String> spoken = [];
  @override
  bool get available => true;
  @override
  Future<void> init() async {}
  @override
  Future<void> speak(
    String text, {
    double rate = 0.45,
    double pitch = 1.0,
    String locale = 'en-US',
  }) async => spoken.add(text);
  @override
  Future<void> stop() async {}
}

/// Records the learner's voice and plays it back, so they can compare it with
/// the phone voice. (Nothing is uploaded or scored; offline by design.)
abstract class VoiceRec {
  Future<bool> start();
  Future<String?> stop();
  Future<void> play(String path);
  Future<void> stopPlayback();
  Future<void> dispose();
  bool get isRecording;
}

class PhoneRecorder implements VoiceRec {
  final AudioRecorder _rec = AudioRecorder();
  final AudioPlayer _player = AudioPlayer();
  bool _recording = false;

  @override
  bool get isRecording => _recording;

  @override
  Future<bool> start() async {
    try {
      if (!await _rec.hasPermission()) return false;
      final dir = await getTemporaryDirectory();
      final path =
          '${dir.path}/take_${DateTime.now().millisecondsSinceEpoch}.m4a';
      await _rec.start(const RecordConfig(encoder: AudioEncoder.aacLc), path: path);
      _recording = true;
      return true;
    } catch (_) {
      _recording = false;
      return false;
    }
  }

  @override
  Future<String?> stop() async {
    try {
      final p = await _rec.stop();
      _recording = false;
      return p;
    } catch (_) {
      _recording = false;
      return null;
    }
  }

  @override
  Future<void> play(String path) async {
    try {
      await _player.stop();
      await _player.play(DeviceFileSource(path));
    } catch (_) {}
  }

  @override
  Future<void> stopPlayback() async {
    try {
      await _player.stop();
    } catch (_) {}
  }

  @override
  Future<void> dispose() async {
    try {
      if (_recording) await _rec.stop();
      await _rec.dispose();
      await _player.dispose();
    } catch (_) {}
  }
}

class FakeRecorder implements VoiceRec {
  bool _on = false;
  @override
  bool get isRecording => _on;
  @override
  Future<bool> start() async => _on = true;
  @override
  Future<String?> stop() async {
    _on = false;
    return null;
  }

  @override
  Future<void> play(String path) async {}
  @override
  Future<void> stopPlayback() async {}
  @override
  Future<void> dispose() async {}
}

/// Simple service locator (one place, easy to replace in tests).
class Services {
  Services({
    required this.content,
    required this.progress,
    required this.speech,
    required this.makeRecorder,
  });

  final Content content;
  final Progress progress;
  final SpeechOut speech;
  final VoiceRec Function() makeRecorder;

  static late Services instance;

  static Future<Services> create() async {
    final prefs = await SharedPreferences.getInstance();
    final speech = PhoneSpeech();
    // The phone's voice engine can take a long time to wake up on a cold
    // start. Never keep the learner waiting on the splash screen for it.
    await speech.init().timeout(const Duration(seconds: 3), onTimeout: () {});
    final s = Services(
      content: await Content.load(),
      progress: Progress(prefs),
      speech: speech,
      makeRecorder: PhoneRecorder.new,
    );
    instance = s;
    return s;
  }
}

Content get content => Services.instance.content;
Progress get progress => Services.instance.progress;
SpeechOut get speech => Services.instance.speech;
