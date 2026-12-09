import { SITUATIONS, SPEAKING, VOCAB, type Question } from '@/content';
import { mcq } from '@/content/parse';
import { LAB, type LabItem } from '@/engines/pools';

function rng(seed: number) { let a = (seed || 1) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pick = <T,>(a: T[], r: () => number) => a[Math.floor(r() * a.length)];
const base = { options: [] as string[], answer: 0, tag: 'lab' };

export function spellingDictation(seed: number, n: number): Question[] {
  const r = rng(seed); const pool = VOCAB.filter((w) => !w.word.includes(' ') && w.word.length >= 5); const out: Question[] = []; const used = new Set<string>();
  while (out.length < n) { const w = pick(pool, r); if (used.has(w.word)) continue; used.add(w.word); out.push({ ...base, id: `dict_${seed}_${out.length}_${w.word}`, skill: 'listening', kind: 'type', prompt: 'Listen and type the word you hear. (Spelling counts in IELTS.)', speak: w.word, accepted: [w.word], explanation: `${w.word} (${w.pos}): ${w.meaning} — ${w.bangla}` }); }
  return out;
}
export function labQuestions(kind: LabItem['kind'] | 'all', seed: number, n: number): Question[] {
  const r = rng(seed); const pool = LAB.filter((x) => kind === 'all' || x.kind === kind); const idx = pool.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx.slice(0, n).map((i) => { const x = pool[i]; return { ...base, id: `lab_${x.id}`, skill: 'listening' as const, kind: 'type' as const, prompt: x.prompt, speak: x.speak, accepted: x.accepted, explanation: x.explanation }; });
}
/** A mixed 10-question daily set drawn from the learner's level. */
export function dailySet(seed: number, level: string | null, grammarQs: Question[]): Question[] {
  const r = rng(seed); const lv = level ?? 'B1';
  const words = VOCAB.filter((w) => w.level === lv || w.level === 'B1');
  const vq: Question[] = Array.from({ length: 3 }, (_, i) => { const w = pick(words, r); const others = VOCAB.filter((x) => x.id !== w.id && x.pos === w.pos); const wrong = [pick(others, r), pick(others, r), pick(others, r)].map((o) => o.meaning).filter((x, k, a) => x !== w.meaning && a.indexOf(x) === k); return mcq(`dv_${seed}_${i}`, 'vocabulary', `"${w.word}" (${w.pos}) means…`, [w.meaning, ...wrong].slice(0, 4), 0, `${w.word} = ${w.meaning} (${w.bangla}). ${w.example}`, 'daily', 0); });
  const gq = Array.from({ length: 3 }, () => pick(grammarQs, r));
  return [...vq, ...gq.filter((q, i, a) => a.findIndex((x) => x.id === q.id) === i), ...spellingDictation(seed, 2), ...labQuestions('all', seed + 7, 2)];
}
export function dailySpeakingPrompt(seed: number): string {
  const r = rng(seed); return r() < 0.5 ? pick(SPEAKING.part1, r).questions[0].text : pick(SITUATIONS, r).phrases[0].en;
}
