import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SITUATIONS, type Question } from '@/content';
import { mcq } from '@/content/parse';
import { Speak, SyntheticNote } from '@/components/Speak';
import { Quiz } from '@/components/Quiz';
import { RecordPanel } from '@/components/RecordPanel';
import { BackLink, LevelBadge } from '@/components/ui';
import { useStore } from '@/lib/store';
import NotFound from './NotFound';

export default function Phrase() {
  const { id } = useParams(); const { t, finishUnit } = useStore(); const [tab, setTab] = useState<'learn' | 'quiz'>('learn');
  const s = SITUATIONS.find((x) => x.id === id);
  const qs = useMemo<Question[]>(() => { if (!s) return []; return s.phrases.map((p, i) => { const others = SITUATIONS.flatMap((x) => x.phrases).filter((x) => x.bn !== p.bn); const wrong = [3, 17, 41].map((k) => others[(i * k + k) % others.length].en); return mcq(`ph_${s.id}_${i}`, 'speaking', `${t('How do you say this in English?', 'এটা ইংরেজিতে কীভাবে বলবে?')}  ${p.bn}`, [p.en, ...wrong], 0, p.tip || p.en, s.id, 0); }); }, [s, t]);
  if (!s) return <NotFound />;
  return (
    <div className="space-y-5">
      <BackLink to="/spoken" label={t('All situations', 'সব পরিস্থিতি')} />
      <header className="flex items-center gap-3"><span className="text-5xl" aria-hidden>{s.icon}</span><h1 className="text-3xl">{s.title}</h1><LevelBadge level={s.level} /></header>
      <div className="flex gap-2" role="tablist">{(['learn', 'quiz'] as const).map((k) => <button key={k} role="tab" aria-selected={tab === k} type="button" className={`btn min-h-11 ${tab === k ? 'btn-primary' : 'btn-soft'}`} onClick={() => setTab(k)}>{k === 'learn' ? t('1. Learn and say', '১. শেখো ও বলো') : t('2. Quiz', '২. কুইজ')}</button>)}</div>
      {tab === 'learn' ? (
        <div className="space-y-3"><p className="font-semibold text-mute">{t('Listen, say each phrase aloud, then record yourself and compare.', 'শোনো, প্রতিটি phrase জোরে বলো, তারপর রেকর্ড করে মিলিয়ে দেখো।')}</p>
          <ul className="space-y-3">{s.phrases.map((p, i) => <li key={i} className="card space-y-1 !p-4"><p className="text-xl font-extrabold">{p.en}</p><p lang="bn" className="font-bold text-indigo">{p.bn}</p>{p.tip && <p className="rounded-xl bg-sun-soft p-2 text-sm font-semibold">💡 {p.tip}</p>}<Speak text={p.en} compact label={p.en} /></li>)}</ul>
          <RecordPanel /><SyntheticNote /><button type="button" className="btn btn-orange" onClick={() => setTab('quiz')}>{t('Start quiz', 'কুইজ শুরু')} →</button></div>
      ) : <Quiz questions={qs} onFinish={(r) => finishUnit(`phrases:${s.id}`, r.percent)} actions={() => <><button type="button" className="btn btn-soft" onClick={() => setTab('learn')}>{t('Review phrases', 'phrase দেখো')}</button><Link to="/spoken" className="btn btn-orange">{t('More situations', 'আরও পরিস্থিতি')}</Link></>} />}
    </div>
  );
}
