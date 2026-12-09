# Testing

```bash
flutter analyze        # must be clean
flutter test           # all suites
```

- `test/content_test.dart`: every content file parses; every level has vocabulary and grammar; every word builds all four quiz types; question ids are unique and answers are in range; Task 1/2 models complete.
- `test/logic_test.dart`: XP/level/streak, band estimate rules, flashcard boxes, persistence, writing checker, raw-score to band tables.
- `test/smoke_test.dart`: the app shell and its four tabs; every hub screen; every grammar unit, phrase situation, reading passage, listening unit, Task 1/2 item, Part 1/2/3 item opens without layout errors; functional flows (reading check, listening play + transcript, writing feedback, quiz XP, dialogue completion, flashcard box).

On a device: `flutter build apk --release`, install with `adb install -r build/app/outputs/flutter-apk/app-release.apk`.
The first cold start on an emulator can take 20+ seconds while the voice engine wakes up.
