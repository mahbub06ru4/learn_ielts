import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PASSAGES, type Level } from '@/content';
import { Quiz } from '@/components/Quiz';
import { Countdown } from '@/components/Countdown';
import { BackLink, Done, LevelBadge, LevelFilter, PageTitle } from '@/components/ui';
import { bandFromRaw, READING_BANDS } from '@/engines/bands';
import { useStore } from '@/lib/store';
import NotFound from './NotFound';

export default function Reading() {
  const { id } = useParams(); const { t, finishUnit, state } = useStore(); const [lv, setLv] = useState<Level | 'all'>('all'); const [timed, setTimed] = useState(false); const [started, setStarted] = useState(false);
  useEffect(() => { setStarted(false); }, [id]);
  const p = PASSAGES.find((x) => x.id === id);
  if (id) {
    if (!p) return <NotFound />;
    return (
      <div className="space-y-5">
        <BackLink to="/reading" label={t('All passages', 'সব passage')} />
        <header className="space-y-1"><div className="flex flex-wrap items-center gap-2"><LevelBadge level={p.level} /><span className="chip">{p.topic}</span><span className="chip">~{p.minutes} min</span><Done pct={state.best[`reading:${p.id}`]} /></div><h1 className="text-3xl">{p.title}</h1></header>
        <label className="flex items-center gap-2 font-bold"><input type="checkbox" className="h-5 w-5" checked={timed} onChange={(e) => { setTimed(e.target.checked); setStarted(false); }} />{t('Timed practice', 'সময়সহ অনুশীলন')}</label>
        {timed && <Countdown key={p.id} seconds={p.minutes * 60} label={t('Time left', 'বাকি সময়')} auto={started} />}
        {timed && !started ? <button type="button" className="btn btn-orange" onClick={() => setStarted(true)}>{t('Start reading and the timer', 'পড়া ও টাইমার শুরু করো')}</button> : (
          <div className="grid gap-5 lg:grid-cols-2">
            <article className="card max-h-[75vh] space-y-3 overflow-y-auto lg:sticky lg:top-40" aria-label="Passage">{p.paragraphs.map((x, i) => <p key={i} className="text-lg leading-relaxed">{x}</p>)}</article>
            <div><Quiz questions={p.questions} onFinish={(r) => finishUnit(`reading:${p.id}`, r.percent)} actions={(r) => <div className="w-full space-y-3"><p className="font-extrabold">{t('Practice band estimate for this task', 'এই কাজের practice band অনুমান')}: {bandFromRaw(r.correct, r.total, READING_BANDS).toFixed(1)} <span className="text-xs text-mute">({t('rough, not official', 'মোটামুটি, অফিসিয়াল নয়')})</span></p><Link to="/reading" className="btn btn-orange">{t('More passages', 'আরও passage')}</Link></div>} /></div>
          </div>)}
      </div>
    );
  }
  return (
    <div className="space-y-5">
      <PageTitle title="IELTS Reading" sub={t('Passages in the Academic style with True/False/Not Given, Yes/No/Not Given, multiple choice, completion and headings. In the real test you have 60 minutes for three passages.', 'Academic ধাঁচের passage; True/False/Not Given, Yes/No/Not Given, MCQ, completion ও heading প্রশ্নসহ। আসল পরীক্ষায় তিনটি passage-এর জন্য ৬০ মিনিট।')} />
      <LevelFilter value={lv} onChange={setLv} />
      <ul className="grid gap-3 md:grid-cols-2">{PASSAGES.filter((x) => lv === 'all' || x.level === lv).map((x) => <li key={x.id}><Link to={`/reading/${x.id}`} className="card flex h-full items-center gap-3 !p-4 transition hover:-translate-y-0.5"><span className="min-w-0 flex-1"><b className="text-lg">{x.title}</b><span className="block text-sm font-semibold text-mute">{x.topic} · {x.questions.length} Q · ~{x.minutes} min</span></span><LevelBadge level={x.level} /><Done pct={state.best[`reading:${x.id}`]} /></Link></li>)}</ul>
      <p className="text-sm font-semibold text-mute">{t('Tip: for each question, find the matching sentence in the passage first. "Not Given" means the passage does not say it either way.', 'টিপস: প্রতিটি প্রশ্নের জন্য আগে passage-এর মিলে যাওয়া বাক্যটি খোঁজো। "Not Given" মানে passage-এ কোনোভাবেই বলা নেই।')}</p>
    </div>
  );
}
