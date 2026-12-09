# Architecture

Vite + React 19 + TypeScript + Tailwind, HashRouter, no backend.
- `content/*.txt` → `src/content/parse.ts` (typed parsers) → `src/content/index.ts` (loaded at build via `?raw`).
- `src/content/catalog.ts` (one list of every lesson), `plan.ts` (study plans), `guides.ts` (Bangla teacher guides generated per lesson type).
- `src/engines/` progress (localStorage, spaced repetition, bands), bands tables, writing checker, speech (device TTS, honest when missing).
- `src/components/` Quiz (mcq/tfng/ynng/order/type), Countdown, RecordPanel (MediaRecorder, in-memory), ChartView (SVG), SelfRating, Speak.
- `src/pages/` all pages. Storage keys: `skilldev-ielts:progress:v1`, `skilldev-ielts:prefs:v1`.
- Tests (`npm test`): parsers on the real content, scoring, progress, placement, checker, plans, guides.
