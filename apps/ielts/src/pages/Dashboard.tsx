import { Link } from 'react-router-dom';
import { Flame, Star, Trophy } from 'lucide-react';
import { useStore } from '@/lib/store';
import { SKILLS } from '@/content/types';
import { accuracy, bandEstimate, level as lvl, overallBand, streak, isDue } from '@/engines/progress';
import { CATALOG } from '@/content/catalog';
import { VOCAB } from '@/content';
import { cn } from '@/lib/utils';

export default function Dashboard() {
  const { t, state } = useStore();
  const ob = overallBand(state); const doneUnits = CATALOG.filter((i) => i.key in state.best).length;
  const due = VOCAB.filter((w) => isDue(state, w.id)).length;
  const next = CATALOG.find((i) => !(i.id in state.best) && (!state.level || !i.level || i.level === state.level)) ?? CATALOG[0];
  const weak = SKILLS.map((s) => ({ s, a: accuracy(state, s.id) })).filter((x) => x.a !== null && (x.a as number) < 0.7).sort((a, b) => (a.a as number) - (b.a as number))[0];
  return (
    <div className="space-y-6">
      <section className="card bg-gradient-to-br from-indigo-soft via-white to-orange-soft"><h1 className="text-3xl">{t('My learning', 'আমার শেখা')} 👋</h1>
        <p className="font-semibold text-mute">{state.level ? `${t('Level', 'স্তর')} ${state.level}` : t('You have not chosen a level yet.', 'এখনো স্তর বেছে নাওনি।')}</p>
        <div className="mt-4 flex flex-wrap gap-3"><Link to={next.to} className="btn btn-orange">{t('Next lesson', 'পরের পাঠ')}: {next.title}</Link><Link to="/plan" className="btn btn-soft">{t('Study plan', 'স্টাডি প্ল্যান')}</Link>{!state.level && <Link to="/start" className="btn btn-soft">{t('Find my level', 'আমার স্তর জানো')}</Link>}</div></section>
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">{[{ i: Trophy, n: doneUnits, l: t('Lessons done', 'পাঠ শেষ') }, { i: Flame, n: streak(state), l: t('Day streak', 'দিনের ধারা') }, { i: Star, n: state.xp, l: 'XP' }, { i: Trophy, n: lvl(state.xp), l: t('XP level', 'XP লেভেল') }].map(({ i: Icon, n, l }) => <div key={l} className="card flex items-center gap-3 !p-4"><Icon className="h-9 w-9 text-orange" aria-hidden /><div><p className="text-3xl font-extrabold leading-none">{n}</p><p className="text-sm font-bold text-mute">{l}</p></div></div>)}</section>
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card space-y-3"><h2 className="text-xl">{t('Skills and practice bands', 'দক্ষতা ও practice band')}</h2>
          <ul className="space-y-2">{SKILLS.map((s) => { const a = accuracy(state, s.id); const b = bandEstimate(state, s.id); return <li key={s.id} className="flex items-center gap-3"><span className="w-32 shrink-0 text-sm font-extrabold">{s.emoji} {t(s.en, s.bn)}</span><span className="h-3 flex-1 overflow-hidden rounded-full bg-line" aria-hidden><span className={cn('block h-full rounded-full', (a ?? 0) >= 0.8 ? 'bg-good' : (a ?? 0) >= 0.6 ? 'bg-sky' : 'bg-orange')} style={{ width: `${Math.round((a ?? 0) * 100)}%` }} /></span><span className="w-20 text-right text-sm font-bold text-mute">{a === null ? t('need 10 answers', '১০টি উত্তর লাগবে') : `${Math.round(a * 100)}% · ${b?.toFixed(1)}`}</span></li>; })}</ul>
          <p className="font-extrabold">{t('Overall practice band', 'মোট practice band')}: {ob ? ob.toFixed(1) : '—'}</p>
          <p className="text-xs font-semibold text-mute">{t('These are rough estimates from your recent answers (last 30 per skill). They are not official IELTS bands. Speaking and writing are rated by you in their own pages.', 'এগুলো তোমার সাম্প্রতিক উত্তর (প্রতি দক্ষতায় শেষ ৩০টি) থেকে মোটামুটি অনুমান, অফিসিয়াল IELTS band নয়। Speaking ও writing তুমি নিজে সংশ্লিষ্ট পাতায় মাপবে।')}</p></section>
        <div className="space-y-5">
          <section className="card space-y-2"><h2 className="text-xl">{t('Today', 'আজ')}</h2><p className="font-semibold">{due} {t('vocabulary cards are due for review.', 'টি শব্দ-কার্ড আজ পুনরায় দেখার সময়।')}</p><Link to="/vocabulary?tab=cards" className="btn btn-soft min-h-11 self-start">{t('Review flashcards', 'ফ্ল্যাশকার্ড দেখো')}</Link>
            {weak && <p className="font-semibold">{t('Weakest skill', 'সবচেয়ে দুর্বল দক্ষতা')}: <b>{t(weak.s.en, weak.s.bn)}</b> ({Math.round((weak.a as number) * 100)}%)</p>}</section>
          <section className="card space-y-2"><h2 className="text-xl">{t('Recent self-ratings', 'সাম্প্রতিক নিজের রেটিং')}</h2>{state.ratings.length ? <ul className="font-semibold">{state.ratings.slice(-4).reverse().map((r) => <li key={r.id}>{new Date(r.at).toLocaleDateString()} — {r.kind}: {r.avg.toFixed(1)}</li>)}</ul> : <p className="font-semibold text-mute">{t('None yet. Practise a speaking or writing task and rate yourself.', 'এখনো নেই। একটি speaking বা writing কাজ করে নিজেকে মাপো।')}</p>}</section>
        </div>
      </div>
    </div>
  );
}
