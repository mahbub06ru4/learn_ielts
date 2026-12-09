import { useMemo, useState } from 'react';
import { PRON } from '@/content';
import { Speak, SyntheticNote } from '@/components/Speak';
import { Quiz } from '@/components/Quiz';
import { RecordPanel } from '@/components/RecordPanel';
import { PageTitle } from '@/components/ui';
import { mcq } from '@/content/parse';
import { speak } from '@/engines/speech';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';

export default function Pronunciation() {
  const { t, prefs } = useStore(); const [tab, setTab] = useState<'tips' | 'pairs' | 'stress'>('tips'); const [play, setPlay] = useState(false); const [seed, setSeed] = useState(1);
  const quiz = useMemo(() => PRON.pairs.map((p, i) => ({ p, i })).filter((_, i) => (i * 7 + seed * 3) % 5 === 0).slice(0, 8), [seed]);
  return (
    <div className="space-y-5">
      <PageTitle title={t('Pronunciation', 'উচ্চারণ')} sub={t('Sounds and stress that Bangla speakers often find difficult. Listen, say it aloud, record yourself, and compare.', 'যেসব ধ্বনি ও stress বাংলাভাষীদের কাছে প্রায়ই কঠিন। শোনো, জোরে বলো, রেকর্ড করে মিলিয়ে দেখো।')} />
      <div className="flex flex-wrap gap-2" role="tablist">{([['tips', t('Tips for Bangla speakers', 'বাংলাভাষীদের টিপস')], ['pairs', t(`Minimal pairs (${PRON.pairs.length})`, `Minimal pair (${PRON.pairs.length})`)], ['stress', t(`Word stress (${PRON.stress.length})`, `Word stress (${PRON.stress.length})`)]] as const).map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} type="button" className={cn('btn min-h-11', tab === k ? 'btn-primary' : 'btn-soft')} onClick={() => setTab(k)}>{l}</button>)}</div>
      {tab === 'tips' && <ul className="grid gap-3 md:grid-cols-2">{PRON.tips.map((x) => <li key={x.title} className="card space-y-2 !p-4"><h2 className="text-lg">{x.title}</h2><p className="font-semibold">{x.body}</p><div className="flex flex-wrap gap-2">{x.words.map((w) => <button key={w} type="button" className="chip text-base" onClick={() => speak(w, { accent: prefs.accent, rate: prefs.rate - 0.1 })} aria-label={`${t('Listen', 'শোনো')}: ${w}`}>🔊 {w}</button>)}</div></li>)}</ul>}
      {tab === 'pairs' && (
        <div className="space-y-4"><button type="button" className="btn btn-orange" onClick={() => setPlay(!play)}>{play ? t('Back to the list', 'তালিকায় ফিরো') : t('Quiz: which word did you hear?', 'কুইজ: কোন শব্দটি শুনলে?')}</button>
          {play ? <Quiz key={seed} questions={quiz.map(({ p, i }) => { const ans = i % 2 ? p.b : p.a; return { ...mcq(`pp_${i}_${seed}`, 'speaking', t('Listen. Which word did you hear?', 'শোনো। কোন শব্দটি শুনলে?'), [p.a, p.b], i % 2 ? 1 : 0, `${p.a} / ${p.b}: ${p.note}`, 'pairs', 0, false), speak: ans }; })} actions={() => <button type="button" className="btn btn-orange" onClick={() => setSeed(seed + 1)}>{t('New quiz', 'নতুন কুইজ')}</button>} />
            : <ul className="grid gap-3 md:grid-cols-2">{PRON.pairs.map((p, i) => <li key={i} className="card space-y-1 !p-4"><p className="text-xl font-extrabold">{p.a} <span className="text-mute">/</span> {p.b}</p>{p.note && <p className="font-semibold text-mute">{p.note}</p>}<span className="flex gap-2"><Speak text={p.a} compact label={p.a} /><Speak text={p.b} compact label={p.b} /></span></li>)}</ul>}
          <RecordPanel /></div>)}
      {tab === 'stress' && <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">{PRON.stress.map((w) => <li key={w.word} className="card space-y-1 !p-4"><p className="text-2xl font-extrabold" aria-label={`${w.word}: stress on syllable ${w.stressed + 1}`}>{w.syllables.map((s, i) => <span key={i} className={cn(i === w.stressed ? 'rounded bg-orange-soft px-1 uppercase text-orange' : 'text-mute')}>{s}{i < w.syllables.length - 1 ? '·' : ''}</span>)}</p><p className="font-bold">{w.word}</p>{w.note && <p className="text-sm font-semibold text-mute">{w.note}</p>}<Speak text={w.word} compact label={w.word} /></li>)}</ul>}
      <SyntheticNote />
    </div>
  );
}
