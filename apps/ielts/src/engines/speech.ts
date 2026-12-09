import { useEffect, useState } from 'react';
const synth = () => (typeof window !== 'undefined' ? window.speechSynthesis : undefined);
export interface Voices { ok: boolean; gb: boolean; names: string[] }
const en = () => (synth()?.getVoices() ?? []).filter((v) => /^en/i.test(v.lang));
export function pickVoice(accent: 'british' | 'american', slot = 0): SpeechSynthesisVoice | undefined {
  const all = en(); const want = accent === 'british' ? /^en[-_]GB/i : /^en[-_]US/i;
  const pool = [...all.filter((v) => want.test(v.lang)), ...all.filter((v) => !want.test(v.lang))];
  return pool[slot % Math.max(1, Math.min(pool.length, 2))] ?? pool[0];
}
export function useVoices(accent: 'british' | 'american'): Voices {
  const read = (): Voices => { const v = pickVoice(accent); return { ok: !!v, gb: !!v && /^en[-_]GB/i.test(v.lang), names: en().map((x) => x.name) }; };
  const [s, setS] = useState(read);
  useEffect(() => { const y = synth(); if (!y) return; const on = () => setS(read()); y.addEventListener?.('voiceschanged', on); on(); return () => y.removeEventListener?.('voiceschanged', on); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [accent]);
  return s;
}
export function stop() { synth()?.cancel(); }
/** Speak text with the device's synthetic voice. Returns false when no voice is available (never silent without telling the user). */
export function speak(text: string, o: { accent: 'british' | 'american'; rate: number; slot?: number; onEnd?: () => void }): boolean {
  const s = synth(); const v = pickVoice(o.accent, o.slot ?? 0); if (!s || !v) return false;
  s.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = o.rate; if (o.slot) u.pitch = 0.85; if (o.onEnd) u.onend = o.onEnd; s.speak(u); return true;
}
/** Speak a sequence (e.g. a dialogue). Each item can use a different voice slot. Returns a cancel function. */
export function speakSequence(items: { text: string; slot: number }[], o: { accent: 'british' | 'american'; rate: number; onItem?: (i: number) => void; onDone?: () => void }): () => void {
  let cancelled = false; const s = synth(); if (!s) return () => {};
  s.cancel();
  const run = (i: number) => {
    if (cancelled) return; if (i >= items.length) { o.onDone?.(); return; }
    const v = pickVoice(o.accent, items[i].slot); if (!v) { o.onDone?.(); return; }
    o.onItem?.(i); const u = new SpeechSynthesisUtterance(items[i].text); u.voice = v; u.lang = v.lang; u.rate = o.rate; if (items[i].slot) u.pitch = 0.85; u.onend = () => run(i + 1); u.onerror = () => run(i + 1); s.speak(u);
  };
  run(0); return () => { cancelled = true; s.cancel(); };
}
