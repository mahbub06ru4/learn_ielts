# Working agreement for AI agents (read first)

This file is the central instruction set for this repository. Follow it every session.

## Autonomy (standing orders from the owner)
- NEVER ask the owner for permission to run commands, create/edit files, install packages, build, test or run on the emulator. Just do it.
- Work unattended: the owner may be away and the Mac may be asleep. Keep going step by step: write code -> `flutter analyze` -> `flutter test` -> fix -> continue.
- Keep the Mac awake for long jobs: `caffeinate -dimsu -w <pid>` or prefix long commands with `caffeinate -dimsu`.
- If a file tool is rejected, write the file with a Shell heredoc / python instead (never stop and ask).
- Do NOT run `git push` or any git write command. The owner pushes. Print the commands for them at the end.
- Only ask the owner when truly blocked on a product decision that cannot be inferred.

## Product
- English Booster: offline spoken-English and IELTS preparation app for adults and teens (Flutter, Android).
- Curriculum is organised by CEFR level (A1-C1) and IELTS tasks. Content is original, written in the public CEFR / IELTS formats.
- Personal-use app (not for the Play Store): copyright worries are out of scope, but be honest in reports about what is original.
- Be honest: band scores are practice estimates only; there is no offline speech scoring.

## Engineering rules
- Content lives in `assets/content/*.txt` (see `docs/CONTENT_FORMAT.md` once written). Every content change must keep `flutter test` green (`test/content_test.dart`).
- Progress keys (`Skill` names) are stored on the phone: never rename them.
- Keep `flutter analyze` clean.
- Update `README.md` and `docs/` when features change.
