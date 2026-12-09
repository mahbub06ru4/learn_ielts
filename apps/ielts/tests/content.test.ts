import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import * as P from '@/content/parse';
const f = (n: string) => readFileSync(`content/${n}.txt`, 'utf8');
describe('EnglishBooster content parses', () => {
  it('vocab', () => expect(P.parseVocab(f('vocab')).length).toBeGreaterThan(300));
  it('grammar', () => { const g = P.parseGrammar(f('grammar')); expect(g.length).toBeGreaterThanOrEqual(39); });
  it('phrases/dialogues', () => { expect(P.parsePhrases(f('phrases')).length).toBeGreaterThanOrEqual(16); expect(P.parseDialogues(f('dialogues')).length).toBeGreaterThanOrEqual(12); });
  it('pronunciation', () => { const p = P.parsePronunciation(f('pronunciation')); expect(p.pairs.length).toBeGreaterThan(40); expect(p.tips.length).toBeGreaterThan(10); });
  it('speaking', () => { const s = P.parseSpeaking(f('ielts_speaking')); expect(s.part1.length).toBeGreaterThanOrEqual(15); expect(s.cards.length).toBeGreaterThanOrEqual(20); expect(s.part3.length).toBeGreaterThanOrEqual(12); });
  it('reading/listening/writing', () => { expect(P.parseReading(f('reading')).length).toBeGreaterThanOrEqual(6); expect(P.parseListening(f('listening')).length).toBeGreaterThanOrEqual(6); const w = P.parseWriting(f('writing')); expect(w.task1.length).toBeGreaterThanOrEqual(6); expect(w.task2.length).toBeGreaterThanOrEqual(12); });
});
