import { useEffect, useRef, useState } from 'react';
import { Mic, Repeat, Square } from 'lucide-react';
import type { ListeningUnit } from '@/content';
import { RecordPanel } from '@/components/RecordPanel';
import { checkDictation, type DictationResult } from '@/engines/dictation';
import { speak, stop } from '@/engines/speech';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';

const slotOf = (u: ListeningUnit, speaker: string) => [...new Set(u.lines.map((l) => l.speaker))].indexOf(speaker) % 2;
function useLine(u: ListeningUnit) {
  const { prefs } = useStore(); const [at, setAt] = useState(-1);
  const play = (i: number, rate = prefs.rate, loop = false) => { setAt(i); speak(u.lines[i].text, { accent: prefs.accent, rate, slot: slotOf(u, u.lines[i].speaker), onEnd: () => { setAt(-1); if (loop) setTimeout(() => play(i, rate, loop), 500); } }); };
  useEffect(() => () => stop(), []);
  return { at, play, halt: () => { stop(); setAt(-1); } };
}

/** Study mode: click any line to hear it; change speed; loop a line. */
export function StudyMode({ unit }: { unit: ListeningUnit }) {
  const { t, prefs } = useStore(); const [speed, setSpeed] = useState(prefs.rate); const [loop, setLoop] = useState(false); const l = useLine(unit);
  return (
    <section className="card space-y-3" aria-label={t('Study the transcript', 'Transcript পড়ে শেখো')}>
      <p className="font-semibold text-mute">{t('Read along, tap a line to hear it, slow it down, or loop one line until you can say it.', 'পড়ার সাথে শোনো, একটি লাইনে ট্যাপ করে শোনো, ধীর করো, বা বলতে পারা পর্যন্ত লাইনটি বারবার শোনো।')}</p>
      <div className="flex flex-wrap items-center gap-4"><label className="font-bold">{t('Speed', 'গতি')}: {(speed / 0.9).toFixed(2)}x<input type="range" min={0.5} max={1.1} step={0.1} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="ml-2 align-middle" /></label><label className="flex items-center gap-2 font-bold"><input type="checkbox" className="h-5 w-5" checked={loop} onChange={(e) => { setLoop(e.target.checked); l.halt(); }} /><Repeat className="h-4 w-4" aria-hidden />{t('Loop the line', 'লাইনটি বারবার')}</label><button type="button" className="btn btn-soft min-h-11" onClick={l.halt}>■ {t('Stop', 'থামাও')}</button></div>
      <ol className="space-y-1">{unit.lines.map((x, i) => <li key={i}><button type="button" onClick={() => l.play(i, speed, loop)} className={cn('w-full rounded-2xl border-2 px-3 py-2 text-left text-lg font-semibold', l.at === i ? 'border-indigo bg-indigo-soft' : 'border-line bg-white hover:bg-indigo-soft')} aria-label={`${t('Play line', 'লাইন শোনো')} ${i + 1}`}><b className="mr-2 text-indigo">{x.speaker}</b>{x.text}</button></li>)}</ol>
    </section>
  );
}

/** Dictation mode: hear one line, type it, see exactly which words you missed. */
export function DictationMode({ unit }: { unit: ListeningUnit }) {
  const { t, answer } = useStore(); const l = useLine(unit); const [i, setI] = useState(0); const [typed, setTyped] = useState(''); const [res, setRes] = useState<DictationResult | null>(null); const [scores, setScores] = useState<number[]>([]); const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { setI(0); setTyped(''); setRes(null); setScores([]); }, [unit.id]);
  useEffect(() => { if (i < unit.lines.length) { const id = setTimeout(() => l.play(i), 300); return () => clearTimeout(id); } }, [i, unit.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (i >= unit.lines.length) { const avg = scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) : 0; return <div className="card space-y-3 text-center"><p className="text-5xl" aria-hidden>{avg >= 80 ? '🏆' : '👍'}</p><h2 className="text-2xl">{t('Dictation score', 'Dictation স্কোর')}: {avg}%</h2><button type="button" className="btn btn-orange" onClick={() => { setI(0); setScores([]); setRes(null); setTyped(''); }}>{t('Try again', 'আবার চেষ্টা')}</button></div>; }
  const check = () => { const r = checkDictation(unit.lines[i].text, typed); setRes(r); setScores((s) => [...s, r.score]); answer('listening', r.score >= 0.8); };
  return (
    <section className="card space-y-3" aria-live="polite">
      <p className="font-bold text-mute">{t('Line', 'লাইন')} {i + 1} / {unit.lines.length}. {t('Listen as many times as you need, then type exactly what you hear.', 'যতবার দরকার শোনো, তারপর যা শুনলে ঠিক তাই লেখো।')}</p>
      <div className="flex flex-wrap gap-2"><button type="button" className="btn btn-primary" onClick={() => l.play(i)}>▶ {t('Play', 'শোনো')}</button><button type="button" className="btn btn-soft" onClick={() => l.play(i, 0.55)}>🐢 {t('Slow', 'ধীরে')}</button></div>
      <textarea ref={ref} value={typed} onChange={(e) => setTyped(e.target.value)} disabled={!!res} rows={3} spellCheck={false} autoCapitalize="off" aria-label={t('Type what you hear', 'যা শুনছ লেখো')} className="w-full rounded-2xl border-2 border-line bg-white p-3 text-lg" />
      {!res ? <button type="button" className="btn btn-orange" disabled={!typed.trim()} onClick={check}>{t('Check', 'যাচাই')}</button> : (
        <div className="space-y-2" role="status"><p className="rounded-2xl bg-paper p-3 text-lg font-bold">{res.tokens.map((k, n) => <span key={n}><span className={cn(k.ok ? 'text-good' : 'rounded bg-bad-soft px-1 text-bad')}>{k.word}</span>{' '}</span>)}</p><p className="font-extrabold">{Math.round(res.score * 100)}% {t('of the words correct', 'শব্দ সঠিক')}{res.extra.length > 0 && <span className="ml-2 text-sm font-semibold text-mute">{t('Extra or wrong words you typed', 'অতিরিক্ত বা ভুল শব্দ')}: {res.extra.join(', ')}</span>}</p><button type="button" className="btn btn-primary" onClick={() => { setI(i + 1); setTyped(''); setRes(null); }}>{t('Next line', 'পরের লাইন')} →</button></div>)}
    </section>
  );
}

/** Shadowing mode: hear a line, say it straight after, record yourself, compare. */
export function ShadowMode({ unit }: { unit: ListeningUnit }) {
  const { t } = useStore(); const l = useLine(unit); const [i, setI] = useState(0);
  useEffect(() => setI(0), [unit.id]);
  if (i >= unit.lines.length) return <div className="card space-y-3 text-center"><p className="text-5xl" aria-hidden>🎤</p><h2 className="text-2xl">{t('Shadowing finished', 'Shadowing শেষ')}</h2><button type="button" className="btn btn-orange" onClick={() => setI(0)}>{t('Again', 'আবার')}</button></div>;
  return (
    <section className="card space-y-3"><p className="font-semibold text-mute">{t('1. Listen. 2. Say the line at the same speed and rhythm. 3. Record yourself and compare.', '১. শোনো। ২. একই গতি ও ছন্দে লাইনটি বলো। ৩. রেকর্ড করে মিলিয়ে দেখো।')}</p>
      <p className="text-sm font-bold text-mute">{t('Line', 'লাইন')} {i + 1} / {unit.lines.length}</p>
      <p className="rounded-2xl bg-indigo-soft p-3 text-xl font-extrabold"><b className="mr-2 text-indigo">{unit.lines[i].speaker}</b>{unit.lines[i].text}</p>
      <div className="flex flex-wrap gap-2"><button type="button" className="btn btn-primary" onClick={() => l.play(i)}><Mic className="h-5 w-5" aria-hidden />{t('Listen', 'শোনো')}</button><button type="button" className="btn btn-soft" onClick={() => l.play(i, 0.55)}>🐢 {t('Slow', 'ধীরে')}</button><button type="button" className="btn btn-soft" onClick={l.halt}><Square className="h-4 w-4" aria-hidden />{t('Stop', 'থামাও')}</button></div>
      <RecordPanel /><div className="flex gap-2"><button type="button" className="btn btn-soft" disabled={i === 0} onClick={() => setI(i - 1)}>←</button><button type="button" className="btn btn-orange" onClick={() => setI(i + 1)}>{t('Next line', 'পরের লাইন')} →</button></div></section>
  );
}
