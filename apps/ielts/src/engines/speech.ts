import { useEffect, useState } from 'react';
import { clipCount, clipUrl } from '@/engines/clips';

const synth = () => (typeof window !== 'undefined' ? window.speechSynthesis : undefined);
export interface Voices { ok: boolean; gb: boolean; names: string[]; clips: boolean }
const en = () => (synth()?.getVoices() ?? []).filter((v) => /^en/i.test(v.lang));
export function pickVoice(accent: 'british' | 'american', slot = 0): SpeechSynthesisVoice | undefined {
  const all = en(); const want = accent === 'british' ? /^en[-_]GB/i : /^en[-_]US/i;
  const pool = [...all.filter((v) => want.test(v.lang)), ...all.filter((v) => !want.test(v.lang))];
  return pool[slot % Math.max(1, Math.min(pool.length, 2))] ?? pool[0];
}
/** ok = something can be played: a pre-rendered clip set ships with the site, or the device has an English voice. */
export function useVoices(accent: 'british' | 'american'): Voices {
  const read = (): Voices => { const v = pickVoice(accent); return { ok: clipCount() > 0 || !!v, gb: !!v && /^en[-_]GB/i.test(v.lang), names: en().map((x) => x.name), clips: clipCount() > 0 }; };
  const [s, setS] = useState(read);
  useEffect(() => { const y = synth(); if (!y) return; const on = () => setS(read()); y.addEventListener?.('voiceschanged', on); on(); return () => y.removeEventListener?.('voiceschanged', on); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [accent]);
  return s;
}

/** Where a piece of text will be spoken from: a shipped clip, the device voice, or nothing. */
export const sourceOf = (text: string, slot: number, accent: 'british' | 'american'): 'clip' | 'device' | 'none' => (clipUrl(text, slot) ? 'clip' : pickVoice(accent, slot) ? 'device' : 'none');

// one shared <audio> element: reliable on iOS and lets us stop everything at once
let el: HTMLAudioElement | null = null;
const audio = () => (el ??= new Audio());
const toRate = (r: number) => Math.min(1.5, Math.max(0.5, r / 0.9));
export function stop() { synth()?.cancel(); if (el) { el.onended = null; el.onerror = null; el.pause(); } }

function playOne(text: string, slot: number, o: { accent: 'british' | 'american'; rate: number }, done: () => void, fail: () => void): boolean {
  const url = clipUrl(text, slot);
  if (url) { const a = audio(); a.onended = done; a.onerror = () => { a.onerror = null; if (!deviceSpeak(text, slot, o, done)) fail(); }; a.src = url; a.playbackRate = toRate(o.rate); (a as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true; void a.play().catch(() => { if (!deviceSpeak(text, slot, o, done)) fail(); }); return true; }
  return deviceSpeak(text, slot, o, done);
}
function deviceSpeak(text: string, slot: number, o: { accent: 'british' | 'american'; rate: number }, done: () => void): boolean {
  const s = synth(); const v = pickVoice(o.accent, slot); if (!s || !v) return false;
  const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = o.rate; if (slot) u.pitch = 1.05; u.onend = done; u.onerror = done; s.speak(u); return true;
}
/** Speak text: a shipped clip if there is one, otherwise the device's synthetic voice. Returns false when neither exists. */
export function speak(text: string, o: { accent: 'british' | 'american'; rate: number; slot?: number; onEnd?: () => void }): boolean {
  stop(); return playOne(text, o.slot ?? 0, o, () => o.onEnd?.(), () => o.onEnd?.());
}
/** Speak a sequence (dialogue, recording). Each item picks its own voice slot. Returns a cancel function. */
export function speakSequence(items: { text: string; slot: number }[], o: { accent: 'british' | 'american'; rate: number; gapMs?: number; onItem?: (i: number) => void; onDone?: () => void }): () => void {
  let cancelled = false; stop();
  const run = (i: number) => {
    if (cancelled) return; if (i >= items.length) { o.onDone?.(); return; }
    o.onItem?.(i); const next = () => { if (!cancelled) setTimeout(() => run(i + 1), o.gapMs ?? 350); };
    if (!playOne(items[i].text, items[i].slot, o, next, next)) { o.onDone?.(); }
  };
  run(0); return () => { cancelled = true; stop(); };
}
