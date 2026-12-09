import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DIALOGUES } from '@/content';
import { speak, speakSequence, stop } from '@/engines/speech';
import { Speak, SyntheticNote } from '@/components/Speak';
import { BackLink, LevelBadge } from '@/components/ui';
import { shuffleOptions } from '@/content/parse';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import NotFound from './NotFound';

export default function DialoguePage() {
  const { id } = useParams(); const { t, prefs, answer, finishUnit } = useStore(); const d = DIALOGUES.find((x) => x.id === id);
  const [step, setStep] = useState(0); const [picked, setPicked] = useState<number | null>(null); const [score, setScore] = useState(0); const [saved, setSaved] = useState(false); const [voiceMsg, setVoiceMsg] = useState('');
  const cancel = useRef<() => void>(() => {});
  const line = d?.lines[step]; const choices = line?.learner ? shuffleOptions([line.text, ...line.wrongs], 0, `${d!.id}_${step}`) : null;
  useEffect(() => { setStep(0); setPicked(null); setScore(0); setSaved(false); return () => { cancel.current(); stop(); }; }, [id]);
  // read the partner's lines aloud automatically until the learner's turn
  useEffect(() => {
    if (!d || !line || line.learner) return; const ok = speak(line.text, { accent: prefs.accent, rate: prefs.rate, slot: 1 });
    setVoiceMsg(ok ? '' : t('No English voice on this device: read the partner line yourself.', 'এই ডিভাইসে ইংরেজি voice নেই: partner-এর লাইনটি নিজে পড়ো।'));
  }, [d, step]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!d) return <NotFound />;
  const finished = step >= d.lines.length; const turns = d.lines.filter((l) => l.learner).length;
  if (finished && !saved) { setSaved(true); finishUnit(`dialogues:${d.id}`, Math.round((score / turns) * 100)); }
  const choose = (k: number) => { if (picked !== null || !choices) return; setPicked(k); const ok = k === choices.answer; if (ok) setScore((s) => s + 1); answer('speaking', ok); };
  const next = () => { setPicked(null); setStep(step + 1); };
  const shown = d.lines.slice(0, Math.min(step + 1, d.lines.length));
  return (
    <div className="space-y-5">
      <BackLink to="/spoken" label={t('All dialogues', 'সব সংলাপ')} />
      <header className="space-y-1"><div className="flex flex-wrap items-center gap-2"><LevelBadge level={d.level} /><span className="chip">{d.topic}</span></div><h1 className="text-3xl">{d.title}</h1><p className="font-semibold text-mute">{t('The phone speaks your partner. On your turn, choose the best reply, then say it aloud.', 'Partner-এর লাইন voice-এ বলা হবে। তোমার পালায় সবচেয়ে ভালো উত্তরটি বাছো, তারপর জোরে বলো।')}</p></header>
      <ol className="card space-y-3" aria-live="polite">{shown.map((l, i) => { const mine = l.learner; const done = i < step || finished; return <li key={i} className={cn('flex', mine ? 'justify-end' : 'justify-start')}><div className={cn('max-w-[85%] rounded-2xl px-4 py-2 text-lg font-bold', mine ? 'bg-indigo text-white' : 'bg-indigo-soft')}><span className="block text-xs opacity-80">{mine ? t('You', 'তুমি') : l.speaker}</span>{mine && !done ? '…' : l.text}{(!mine || done) && <Speak text={l.text} slot={l.learner ? 0 : 1} compact className="ml-2 align-middle" label={l.text} />}</div></li>; })}</ol>
      {voiceMsg && <p role="status" className="font-bold text-orange">{voiceMsg}</p>}
      {!finished && line && !line.learner && <button type="button" className="btn btn-orange" onClick={next}>{t('Continue', 'চালিয়ে যাও')} →</button>}
      {!finished && line?.learner && choices && (
        <div className="card space-y-2"><h2 className="text-lg">{t('Your turn: choose the best reply', 'তোমার পালা: সবচেয়ে ভালো উত্তর বাছো')}</h2>
          {choices.options.map((o, k) => <button key={k} type="button" disabled={picked !== null} onClick={() => choose(k)} className={cn('block min-h-12 w-full rounded-2xl border-2 px-4 py-3 text-left text-lg font-bold', picked === null ? 'border-line bg-white hover:bg-indigo-soft' : k === choices.answer ? 'border-good bg-good-soft' : k === picked ? 'border-bad bg-bad-soft' : 'border-line bg-white opacity-60')}>{o}</button>)}
          {picked !== null && <div className="space-y-2"><p role="status" className={cn('font-extrabold', picked === choices.answer ? 'text-good' : 'text-bad')}>{picked === choices.answer ? t('Good reply!', 'ভালো উত্তর!') : `${t('Best reply', 'সবচেয়ে ভালো উত্তর')}: ${line.text}`}</p><p className="font-semibold">{t('Now say it aloud:', 'এবার জোরে বলো:')} “{line.text}”</p><Speak text={line.text} label={line.text} /><button type="button" className="btn btn-orange" onClick={next}>{t('Continue', 'চালিয়ে যাও')} →</button></div>}
        </div>)}
      {finished && <div className="card space-y-3 text-center"><p className="text-5xl" aria-hidden>🎭</p><h2 className="text-2xl">{score} / {turns} {t('good replies', 'টি ভালো উত্তর')}</h2><div className="flex flex-wrap justify-center gap-3"><button type="button" className="btn btn-soft" onClick={() => { setStep(0); setPicked(null); setScore(0); setSaved(false); }}>{t('Play again', 'আবার খেলো')}</button><button type="button" className="btn btn-soft" onClick={() => { cancel.current = speakSequence(d.lines.map((l) => ({ text: l.text, slot: l.learner ? 0 : 1 })), { accent: prefs.accent, rate: prefs.rate }); }}>▶ {t('Listen to the whole dialogue', 'পুরো সংলাপ শোনো')}</button><Link to="/spoken" className="btn btn-orange">{t('More dialogues', 'আরও সংলাপ')}</Link></div></div>}
      <SyntheticNote />
    </div>
  );
}
