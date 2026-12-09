import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { GRAMMAR, LEVELS, LEVEL_INFO, type Level } from '@/content';
import { Quiz } from '@/components/Quiz';
import { Speak } from '@/components/Speak';
import { BackLink, Done, LevelBadge, LevelFilter, PageTitle } from '@/components/ui';
import { useStore } from '@/lib/store';
import NotFound from './NotFound';

export default function Grammar() {
  const { id } = useParams(); const { t, state, finishUnit } = useStore(); const [lv, setLv] = useState<Level | 'all'>('all'); const [tab, setTab] = useState<'learn' | 'practice'>('learn'); const [seed, setSeed] = useState(0);
  if (id) {
    const u = GRAMMAR.find((g) => g.id === id); if (!u) return <NotFound />;
    const i = GRAMMAR.indexOf(u); const nx = GRAMMAR[i + 1]; const qs = seed ? [...u.questions].reverse() : u.questions;
    return (
      <div className="space-y-5">
        <BackLink to="/grammar" label={t('All grammar units', 'সব ব্যাকরণ ইউনিট')} />
        <header className="space-y-1"><div className="flex items-center gap-2"><LevelBadge level={u.level} /><Done pct={state.best[`grammar:${u.id}`]} /></div><h1 className="text-3xl">{u.title}</h1></header>
        <div className="flex gap-2" role="tablist">{(['learn', 'practice'] as const).map((k) => <button key={k} role="tab" aria-selected={tab === k} type="button" className={`btn min-h-11 ${tab === k ? 'btn-primary' : 'btn-soft'}`} onClick={() => setTab(k)}>{k === 'learn' ? t('1. Learn', '১. শেখো') : `${t('2. Practise', '২. অনুশীলন')} (${u.questions.length})`}</button>)}</div>
        {tab === 'learn' ? (
          <div className="space-y-3"><div className="card space-y-2">{u.intro.map((p, k) => <p key={k} className="text-lg font-semibold">{p}</p>)}</div>
            <ul className="space-y-3">{u.rules.map((r, k) => <li key={k} className="card space-y-1 !p-4"><p className="text-lg font-extrabold">{r.text}</p>{r.example && <p className="rounded-xl bg-sun-soft p-2 font-semibold">{r.example}</p>}<Speak text={r.text} compact label={r.text.slice(0, 30)} /></li>)}</ul>
            <button type="button" className="btn btn-orange" onClick={() => setTab('practice')}>{t('Start practice', 'অনুশীলন শুরু')} →</button></div>
        ) : <Quiz key={seed} questions={qs} onFinish={(r) => finishUnit(`grammar:${u.id}`, r.percent)} actions={() => <><button type="button" className="btn btn-soft" onClick={() => setSeed(seed ? 0 : 1)}>{t('Try again', 'আবার চেষ্টা')}</button><button type="button" className="btn btn-soft" onClick={() => setTab('learn')}>{t('Review the rules', 'নিয়মগুলো দেখো')}</button>{nx && <Link to={`/grammar/${nx.id}`} className="btn btn-orange" onClick={() => { setTab('learn'); setSeed(0); }}>{t('Next unit', 'পরের ইউনিট')} →</Link>}</>} />}
      </div>
    );
  }
  return (
    <div className="space-y-5">
      <PageTitle title={t('Grammar', 'ব্যাকরণ')} sub={t(`${GRAMMAR.length} units from A1 to C1. Each has short rules with examples and practice questions with explanations. Common mistakes of Bangla speakers are pointed out.`, `A1 থেকে C1 পর্যন্ত ${GRAMMAR.length}টি ইউনিট। প্রতিটিতে উদাহরণসহ ছোট নিয়ম এবং ব্যাখ্যাসহ অনুশীলন প্রশ্ন আছে। বাংলাভাষীদের সাধারণ ভুলগুলো দেখানো হয়েছে।`)} />
      <LevelFilter value={lv} onChange={setLv} />
      {LEVELS.filter((l) => lv === 'all' || l === lv).map((l) => (
        <section key={l} className="space-y-2"><h2 className="text-xl">{l} — {t(LEVEL_INFO[l].title, LEVEL_INFO[l].bn)} <span className="text-sm text-mute">({LEVEL_INFO[l].band})</span></h2>
          <ul className="grid gap-2 md:grid-cols-2">{GRAMMAR.filter((g) => g.level === l).map((g) => <li key={g.id}><Link to={`/grammar/${g.id}`} className="flex items-center gap-3 rounded-2xl border-2 border-line bg-white p-3 hover:bg-indigo-soft"><span className="min-w-0 flex-1 font-extrabold">{g.title}</span><Done pct={state.best[`grammar:${g.id}`]} /><span className="chip">{g.questions.length} Q</span></Link></li>)}</ul></section>))}
    </div>
  );
}
