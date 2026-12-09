# SkillDev IELTS & Spoken English

Free, structured **spoken English and IELTS preparation** for Bangladeshi students, teachers and parents. A static website by SkillDev Academy (GitHub Pages: https://ielts.skilldev.org). No accounts, no tracking, no backend.

## What is inside
| Area | Content |
|---|---|
| Vocabulary | 360+ words A1–C1 with Bangla, examples, synonyms; spaced-repetition flashcards; 4 quiz types |
| Grammar | 39 units A1–C1, 360+ questions with explanations |
| Spoken English | 16 Phrase Lab situations (Bangla + tips), 12 role-play dialogues, pronunciation (minimal pairs, stress, tips for Bangla speakers) |
| IELTS Speaking | 15 Part 1 topics, 20 Part 2 cue cards (1 min prep + 2 min timers), 12 Part 3 sets, mock interview, phrase bank, scoring criteria |
| IELTS Listening | 6 recordings in 4 parts, two voices, exam-style play-once |
| IELTS Reading | 6 timed passages, TFNG / YNNG / MCQ / completion / headings |
| IELTS Writing | 6 Task 1 charts (drawn as SVG), 12 Task 2 essays with outlines and models, rule-based checker, linking words, sentence-upgrade drill |
| Study plans | 8-week Spoken and 12-week IELTS plans for A1–C1, with tick-off |
| Placement | A1–C1 level check |
| Mock test | Shortened Reading + Listening test with practice band estimate |
| Teacher Mode | Bangla lesson plan per lesson (timings, mistakes, homework, checklist), hide-able answer key, print, **assignment links** (no server) |
| Worksheets | Printable worksheet for every lesson, vocabulary sheet maker, answer-key toggle |
| Practice | Daily mixed set, **mistake notebook** (wrong answers return until corrected), **Listening lab** (numbers, phone numbers, spelling names, dates, prices, times, word spelling by ear), strategies and common errors of Bangladeshi learners |
| Listening modes | Exam practice, **Dictation** (word-by-word check), **Shadowing** (listen, say, record, compare), study transcript with speed and loop |
| Offline | Installable (PWA); one button saves all audio for use without internet |
| Progress | XP, streak, practice bands, self-ratings, JSON export/import, printable report |

## Honest limits
- Content is original and follows the public CEFR levels and public IELTS format/band descriptors. It is **not** copied from any book or past paper and has **not** been reviewed by an IELTS teacher or a Bangla reviewer.
- Band scores are **practice estimates**, never official. This site is not affiliated with IELTS, the British Council, IDP or Cambridge.
- Audio is **synthetic** British English (about 1,600 pre-rendered clips: male and female voice, made with the macOS `say` voices and `scripts/make-audio.ts`; the device voice is the fallback), not human recordings. The UI says so. Replace any clip with a human recording of the same file name to upgrade it. There is no automatic speech scoring: learners record, listen back, compare and self-rate; teachers can rate too.
- The writing checker measures length, structure, linking words, repetition and register only.
- Voice recordings live in page memory only and are never uploaded or saved.

## Repository layout
- `apps/ielts/` – the website (Vite + React + TypeScript + Tailwind, HashRouter)
- `apps/ielts/content/*.txt` – the content, one fact per line (format in `docs/CONTENT_FORMAT.md`)
- `docs/` – GitHub Pages output (built site + `CNAME`) **and** project documentation (markdown)
- `EnglishBooster/` – the original Flutter Android app the content came from (source only, kept for reference)

## Develop
```bash
cd apps/ielts
npm install
npm run dev       # local
npm test          # parsers, content, progress, checker, plans, guides
npm run build     # typecheck + build
npx tsx scripts/make-audio.ts   # (macOS) render missing audio clips and update the manifest
npm run deploy    # build into ../../docs (keeps the .md docs) with CNAME ielts.skilldev.org
```
See `docs/`: CURRICULUM, TEACHER_GUIDE, CONTENT_FORMAT, DEPLOYMENT, ARCHITECTURE.
