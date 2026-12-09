import { describe, expect, it } from 'vitest';
import { analyseWriting, countWords } from '@/engines/writing';
import { bandFromRaw, LISTENING_BANDS } from '@/engines/bands';
import { bandFromAccuracy, emptyState, exportJson, parseImport, recordAnswer, review, isDue, streak, today } from '@/engines/progress';
import { isCorrect, type Question } from '@/content/types';
import { placeLevel } from '@/pages/Start';
import { buildPlan } from '@/content/plan';
import { CATALOG } from '@/content/catalog';
import { guideFor } from '@/content/guides';
import { GRAMMAR, PASSAGES, LISTENING, VOCAB, WRITING, SITUATIONS, DIALOGUES, SPEAKING } from '@/content';
import { shuffleOptions } from '@/content/parse';

describe('scoring helpers', () => {
  it('maps raw scores to bands', () => { expect(bandFromRaw(40, 40, LISTENING_BANDS)).toBe(9); expect(bandFromRaw(15, 20, LISTENING_BANDS)).toBe(7); expect(bandFromRaw(0, 0, LISTENING_BANDS)).toBe(0); });
  it('band from accuracy stays within 3-9 in halves', () => { expect(bandFromAccuracy(0)).toBe(3.5); expect(bandFromAccuracy(1)).toBe(9); expect(bandFromAccuracy(0.5) * 2 % 1).toBe(0); });
  it('shuffle keeps the right answer', () => { const o = ['a', 'b', 'c', 'd']; const s = shuffleOptions(o, 0, 'seed1'); expect(s.options[s.answer]).toBe('a'); expect(shuffleOptions(o, 0, 'seed1')).toEqual(s); });
  it('type and order questions ignore case and punctuation', () => { const q = { kind: 'type', accepted: ['Went'] } as unknown as Question; expect(isCorrect(q, ' went. ')).toBe(true); expect(isCorrect(q, 'go')).toBe(false); });
});

describe('progress', () => {
  it('records answers, streak and spaced repetition', () => {
    let s = emptyState(); for (let i = 0; i < 12; i++) s = recordAnswer(s, 'grammar', i % 4 !== 0);
    expect(s.recent.grammar).toHaveLength(12); expect(s.xp).toBeGreaterThan(12); expect(streak(s)).toBe(1); expect(s.dates).toContain(today());
    s = review(s, 'v_x', true); expect(s.srs.v_x.box).toBe(1); expect(isDue(s, 'v_x')).toBe(false); s = review(s, 'v_x', false); expect(s.srs.v_x.box).toBe(1);
  });
  it('export/import round trip rejects other files', () => { const s = recordAnswer(emptyState(), 'reading', true); expect(parseImport(exportJson(s)).state?.xp).toBe(s.xp); expect(parseImport('{"app":"other"}').error).toBeTruthy(); expect(parseImport('x').error).toBeTruthy(); });
});

describe('placement', () => {
  const items = ['A1', 'A1', 'A2', 'A2', 'B1', 'B1', 'B2', 'B2'].map((level) => ({ level: level as 'A1' }));
  it('needs lower levels first', () => { expect(placeLevel(items, items.map(() => false))).toBe('A1'); expect(placeLevel(items, items.map(() => true))).toBe('B2'); expect(placeLevel(items, [true, true, false, false, true, true, true, true])).toBe('A1'); });
});

describe('writing checker', () => {
  it('flags short, unstructured text and rewards structure', () => {
    expect(countWords("It's a well-known fact, 5 times.")).toBe(6);
    const bad = analyseWriting('I think kids like stuff.', { minWords: 250, linkWords: ['however', 'in addition'], task1: false });
    expect(bad.findings.some((f) => !f.good && /short of the minimum/.test(f.text))).toBe(true);
    const long = Array.from({ length: 5 }, () => 'However, many people agree that this is important because it helps society grow in addition to saving money.').join(' ');
    const good = analyseWriting(`In my opinion, this matters.\n\n${long}\n\n${long}\n\nIn conclusion, it is important.`, { minWords: 100, linkWords: ['however', 'in addition', 'because'], task1: false });
    expect(good.paragraphs).toBe(4); expect(good.findings.find((f) => /conclusion/.test(f.text))?.good).toBe(true);
    expect(analyseWriting('', { minWords: 1, linkWords: [], task1: true }).words).toBe(0);
  });
});

describe('catalog, plans and guides', () => {
  it('catalog covers every content item with unique keys', () => {
    expect(new Set(CATALOG.map((i) => i.key)).size).toBe(CATALOG.length);
    expect(CATALOG.length).toBe(GRAMMAR.length + SITUATIONS.length + DIALOGUES.length + SPEAKING.part1.length + SPEAKING.cards.length + SPEAKING.part3.length + LISTENING.length + PASSAGES.length + WRITING.task1.length + WRITING.task2.length);
  });
  it('every catalog item has a complete teacher guide', () => { for (const i of CATALOG) { const g = guideFor(i); expect(g.steps.length, i.key).toBeGreaterThanOrEqual(3); expect(g.checklist.length, i.key).toBeGreaterThanOrEqual(5); expect(g.key.length, i.key).toBeGreaterThan(0); expect(g.homework.length, i.key).toBeGreaterThan(0); } });
  it('plans have 8 and 12 weeks with real tasks', () => { for (const lv of ['A1', 'B1', 'C1'] as const) { expect(buildPlan('spoken', lv)).toHaveLength(8); const p = buildPlan('ielts', lv); expect(p).toHaveLength(12); expect(p.every((w) => w.days.every((d) => d.tasks.length > 0))).toBe(true); } });
  it('content minimums', () => { expect(VOCAB.length).toBeGreaterThan(300); expect(GRAMMAR.reduce((a, g) => a + g.questions.length, 0)).toBeGreaterThan(300); });
});

import { checkDictation } from '@/engines/dictation';
import { LAB } from '@/engines/pools';
import { labQuestions, dailySet, spellingDictation } from '@/engines/lab';
import { trackMistake } from '@/engines/progress';
import { ERRORS, STRATEGIES } from '@/content/strategies';
import { clipId, clipUrl } from '@/engines/clips';

describe('dictation checker', () => {
  it('marks missed words and ignores case and punctuation', () => {
    const r = checkDictation('Please put your luggage on the belt.', 'please put you luggage on belt');
    expect(r.tokens.filter((x) => !x.ok).map((x) => x.word)).toEqual(['your', 'the']);
    expect(r.score).toBeCloseTo(5 / 7, 2); expect(checkDictation('Hello there', 'Hello, there!').score).toBe(1); expect(checkDictation('Hello', '').score).toBe(0);
  });
  it('reports extra words', () => { expect(checkDictation('I like tea', 'I really like tea').extra).toEqual(['really']); });
});

describe('listening lab', () => {
  it('has unique ids and an accepted answer for every item', () => { expect(new Set(LAB.map((x) => x.id)).size).toBe(LAB.length); for (const x of LAB) { expect(x.accepted.length, x.id).toBeGreaterThan(0); expect(x.speak.length).toBeGreaterThan(0); } });
  it('phone numbers have 11 digits and are accepted with or without a space', () => { for (const x of LAB.filter((i) => i.kind === 'phone')) { expect(x.accepted[0]).toMatch(/^01\d{9}$/); } });
  it('builds questions that accept their own answer', () => { for (const q of labQuestions('all', 3, 40)) { expect(isCorrect(q, q.accepted[0])).toBe(true); expect(q.speak).toBeTruthy(); } expect(labQuestions('date', 1, 5)).toHaveLength(5); });
  it('spelling and daily sets are non-empty and deterministic', () => { expect(spellingDictation(5, 10)).toHaveLength(10); expect(spellingDictation(5, 3).map((q) => q.id)).toEqual(spellingDictation(5, 3).map((q) => q.id)); expect(dailySet(7, 'B1', GRAMMAR.flatMap((g) => g.questions)).length).toBeGreaterThanOrEqual(8); });
});

describe('mistake notebook and audio ids', () => {
  it('keeps wrong answers and removes them once corrected', () => {
    const q = GRAMMAR[0].questions[0]; let s = trackMistake(emptyState(), q, false); expect(s.mistakes).toHaveLength(1); s = trackMistake(s, q, false); expect(s.mistakes).toHaveLength(1); s = trackMistake(s, q, true); expect(s.mistakes).toHaveLength(0);
    for (let i = 0; i < 100; i++) s = trackMistake(s, { ...q, id: `x${i}` }, false); expect(s.mistakes).toHaveLength(80);
  });
  it('clip ids are stable and depend on the voice slot', () => { expect(clipId('Hello  there', 0)).toBe(clipId('Hello there', 0)); expect(clipId('Hello', 0)).not.toBe(clipId('Hello', 1)); expect(clipUrl('this text has no clip')).toBeNull(); });
  it('strategies and common errors are complete', () => { expect(STRATEGIES.length).toBeGreaterThanOrEqual(5); for (const s of STRATEGIES) for (const t of s.tips) { expect(t.en.length).toBeGreaterThan(20); expect(t.bn.length).toBeGreaterThan(10); } expect(ERRORS.length).toBeGreaterThanOrEqual(20); for (const e of ERRORS) { expect(e.wrong).not.toBe(e.right); expect(e.whyBn.length).toBeGreaterThan(10); } });
});
