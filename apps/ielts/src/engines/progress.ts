import type { Level, Question, Skill } from '@/content/types';
import { SKILLS } from '@/content/types';

export interface Rating { id: string; kind: 'speaking' | 'writing'; ref: string; at: number; scores: Record<string, number>; avg: number }
export interface State {
  v: 1; xp: number; dates: string[]; recent: Record<string, string>; best: Record<string, number>;
  srs: Record<string, { box: number; due: string }>; ratings: Rating[]; drafts: Record<string, string>;
  plan: Record<string, boolean>; level: Level | null; mistakes: { q: Question; at: number }[]; mocks: { at: number; kind: string; band: number; detail: string }[];
}
const KEY = 'skilldev-ielts:progress:v1';
export const emptyState = (): State => ({ v: 1, xp: 0, dates: [], recent: {}, best: {}, srs: {}, ratings: [], drafts: {}, plan: {}, level: null, mistakes: [], mocks: [] });
export function load(): State { try { const r = localStorage.getItem(KEY); return r ? { ...emptyState(), ...JSON.parse(r) } : emptyState(); } catch { return emptyState(); } }
export function save(s: State) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage full or blocked */ } }
export const reset = () => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } };
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const touch = (s: State): State => (s.dates.includes(today()) ? s : { ...s, dates: [...s.dates.slice(-400), today()] });

export function recordAnswer(s: State, skill: Skill, ok: boolean): State {
  const h = ((s.recent[skill] ?? '') + (ok ? '1' : '0')).slice(-30);
  return touch({ ...s, xp: s.xp + (ok ? 2 : 1), recent: { ...s.recent, [skill]: h } });
}
export function finishUnit(s: State, id: string, percent: number): State {
  const first = !(id in s.best);
  return touch({ ...s, xp: s.xp + (first ? 20 : 5), best: { ...s.best, [id]: Math.max(s.best[id] ?? 0, percent) } });
}
export const accuracy = (s: State, k: Skill): number | null => { const h = s.recent[k] ?? ''; return h.length < 10 ? null : [...h].filter((c) => c === '1').length / h.length; };
export const bandFromAccuracy = (a: number) => Math.round(Math.min(9, Math.max(3, 3.5 + 5.5 * Math.min(1, Math.max(0, a)))) * 2) / 2;
export const bandEstimate = (s: State, k: Skill): number | null => { const a = accuracy(s, k); return a === null ? null : bandFromAccuracy(a); };
export function overallBand(s: State): number | null {
  const b = SKILLS.map((k) => bandEstimate(s, k.id)).filter((x): x is number => x !== null);
  return b.length < 3 ? null : Math.round((b.reduce((a, c) => a + c, 0) / b.length) * 2) / 2;
}
export function streak(s: State): number {
  const set = new Set(s.dates); let n = 0; const d = new Date();
  if (!set.has(today(d))) d.setDate(d.getDate() - 1);
  while (set.has(today(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
export const level = (xp: number) => Math.floor(Math.sqrt(xp / 50)) + 1;

// Leitner flashcards: box 1..5, review after 1, 2, 4, 8, 16 days.
const GAP = [0, 1, 2, 4, 8, 16];
export function review(s: State, id: string, knew: boolean): State {
  const box = knew ? Math.min(5, (s.srs[id]?.box ?? 0) + 1) : 1;
  const d = new Date(); d.setDate(d.getDate() + GAP[box]);
  return touch({ ...s, xp: s.xp + (knew ? 2 : 1), srs: { ...s.srs, [id]: { box, due: today(d) } } });
}
export const isDue = (s: State, id: string) => { const r = s.srs[id]; return !r || r.due <= today(); };
export function addRating(s: State, r: Omit<Rating, 'id' | 'at'>): State { return touch({ ...s, xp: s.xp + 10, ratings: [...s.ratings.slice(-200), { ...r, id: Math.random().toString(36).slice(2), at: Date.now() }] }); }
export const saveDraft = (s: State, id: string, text: string): State => ({ ...s, drafts: { ...s.drafts, [id]: text } });
export const setPlan = (s: State, id: string, on: boolean): State => ({ ...s, plan: { ...s.plan, [id]: on } });
export const addMock = (s: State, m: State['mocks'][number]): State => touch({ ...s, xp: s.xp + 40, mocks: [...s.mocks.slice(-30), m] });

export function exportJson(s: State) { return JSON.stringify({ app: 'skilldev-ielts', exportedAt: new Date().toISOString(), state: s }, null, 2); }
export function parseImport(text: string): { state?: State; error?: string } {
  try { const j = JSON.parse(text); const st = j?.app === 'skilldev-ielts' ? j.state : null; if (!st || st.v !== 1 || typeof st.xp !== 'number') return { error: 'This is not a SkillDev IELTS progress file.' }; return { state: { ...emptyState(), ...st } }; }
  catch { return { error: 'The file is not valid JSON.' }; }
}

/** Mistake notebook: a wrong answer is kept (latest 80); answering it right later removes it. */
export function trackMistake(s: State, q: Question, ok: boolean): State {
  const rest = s.mistakes.filter((m) => m.q.id !== q.id);
  if (ok) return rest.length === s.mistakes.length ? s : { ...s, mistakes: rest };
  return { ...s, mistakes: [...rest, { q, at: Date.now() }].slice(-80) };
}
export const clearMistakes = (s: State): State => ({ ...s, mistakes: [] });
