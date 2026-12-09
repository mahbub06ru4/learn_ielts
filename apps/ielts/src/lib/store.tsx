import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import * as P from '@/engines/progress';
import type { Level, Question, Skill } from '@/content/types';

export interface Prefs { lang: 'bn' | 'en'; accent: 'british' | 'american'; rate: number; largeText: boolean; reduceMotion: boolean }
const DEFAULTS: Prefs = { lang: 'bn', accent: 'british', rate: 0.9, largeText: false, reduceMotion: false };
const PKEY = 'skilldev-ielts:prefs:v1';
const loadPrefs = (): Prefs => { try { const r = localStorage.getItem(PKEY); return r ? { ...DEFAULTS, ...JSON.parse(r) } : DEFAULTS; } catch { return DEFAULTS; } };

interface Ctx {
  prefs: Prefs; setPrefs: (p: Partial<Prefs>) => void; state: P.State;
  answer: (skill: Skill, ok: boolean, q?: Question) => void; clearMistakes: () => void; finishUnit: (id: string, pct: number) => void; review: (id: string, knew: boolean) => void;
  rate: (r: Omit<P.Rating, 'id' | 'at'>) => void; draft: (id: string, text: string) => void; plan: (id: string, on: boolean) => void;
  setLevel: (l: Level) => void; addMock: (m: P.State['mocks'][number]) => void; replaceState: (s: P.State) => void; resetAll: () => void;
  t: (en: string, bn: string) => string;
}
const C = createContext<Ctx | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  const [prefs, setP] = useState<Prefs>(loadPrefs); const [state, setS] = useState<P.State>(P.load);
  const setPrefs = useCallback((p: Partial<Prefs>) => setP((o) => { const n = { ...o, ...p }; try { localStorage.setItem(PKEY, JSON.stringify(n)); } catch { /* ignore */ } return n; }), []);
  const upd = useCallback((f: (s: P.State) => P.State) => setS((o) => { const n = f(o); P.save(n); return n; }), []);
  useEffect(() => { const r = document.documentElement; r.classList.toggle('large-text', prefs.largeText); r.classList.toggle('reduce-motion', prefs.reduceMotion); r.lang = prefs.lang === 'bn' ? 'bn' : 'en'; }, [prefs]);
  const value = useMemo<Ctx>(() => ({
    prefs, setPrefs, state,
    answer: (k, ok, q) => upd((s) => { const n = P.recordAnswer(s, k, ok); return q ? P.trackMistake(n, q, ok) : n; }), clearMistakes: () => upd(P.clearMistakes), finishUnit: (id, p) => upd((s) => P.finishUnit(s, id, p)), review: (id, k) => upd((s) => P.review(s, id, k)),
    rate: (r) => upd((s) => P.addRating(s, r)), draft: (id, t) => upd((s) => P.saveDraft(s, id, t)), plan: (id, on) => upd((s) => P.setPlan(s, id, on)),
    setLevel: (l) => upd((s) => ({ ...s, level: l })), addMock: (m) => upd((s) => P.addMock(s, m)), replaceState: (s) => upd(() => s), resetAll: () => { P.reset(); setS(P.emptyState()); },
    t: (en, bn) => (prefs.lang === 'bn' ? bn : en),
  }), [prefs, state, setPrefs, upd]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
export function useStore(): Ctx { const c = useContext(C); if (!c) throw new Error('StoreProvider missing'); return c; }
