# English Booster

Offline **spoken English and IELTS** preparation for adults and teens (Flutter, Android).
Everything runs on the phone: no account, no internet. Voices come from the phone's own
text-to-speech engine; recordings stay on the phone.

> AI agents and contributors: read [AGENTS.md](AGENTS.md) first (standing working agreement:
> work autonomously, never ask permission, never `git push`).

## What is inside

| Area | Content |
| --- | --- |
| Vocabulary | ~360 words A1-C1 with Bangla, examples, topics, phrasal verbs, idioms, collocations, IELTS academic words; Leitner flashcards; 4 quiz types |
| Grammar | 39 units A1-C1 (rules, examples, ~366 questions) |
| Phrase Lab | 16 real-life situations x 8 phrases with Bangla + speaking tips; listen, slow, record yourself, quiz |
| Dialogues | 12 conversations; the phone speaks your partner, you pick the best reply |
| Pronunciation | 45 minimal pairs, ~55 stress words, 15 tips for Bengali speakers |
| IELTS Speaking | Part 1 (15 topics), Part 2 (20 cue cards, 1 min prep + 2 min timer), Part 3 (12 sets), mock interview, phrase bank, self-rating on the 4 criteria |
| IELTS Reading | 6 timed passages; True/False/Not Given, Yes/No/Not Given, MCQ, completion, headings |
| IELTS Listening | 6 recordings in 4 parts, two voices, optional exam-style play-once |
| IELTS Writing | 6 Task 1 charts (bar, line, pie, table drawn in-app), 12 Task 2 essays with outlines + models, rule-based checker, linking words, sentence upgrade drill |
| Progress | XP, levels, streak, daily goal, per-skill accuracy, practice band estimates, 14-day chart |

## Honest limits

- Content is original and was written to follow the public CEFR / Cambridge English Profile
  topic lists and the public IELTS test format and band descriptors. It is **not** copied from
  Cambridge books and has not been reviewed by a teacher.
- Band scores shown in the app are **practice estimates** from your own answers, never official.
- There is no offline speech scoring. You record, listen back, compare with the model and rate yourself.
- The writing checker only measures structure, length, linking words, repetition and register.

## Develop

```bash
flutter pub get
flutter analyze
flutter test            # content, logic and widget smoke tests
flutter build apk --release
```

More: [docs/CURRICULUM.md](docs/CURRICULUM.md), [docs/CONTENT_FORMAT.md](docs/CONTENT_FORMAT.md),
[docs/TESTING.md](docs/TESTING.md), [docs/WORKING_AGREEMENT.md](docs/WORKING_AGREEMENT.md).
# fl_english_booster
