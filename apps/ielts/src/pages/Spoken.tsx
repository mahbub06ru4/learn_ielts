import { useState } from 'react';
import { Link } from 'react-router-dom';
import { DIALOGUES, SITUATIONS, type Level } from '@/content';
import { Done, LevelBadge, LevelFilter, PageTitle } from '@/components/ui';
import { useStore } from '@/lib/store';

export default function Spoken() {
  const { t, state } = useStore(); const [lv, setLv] = useState<Level | 'all'>('all');
  return (
    <div className="space-y-6">
      <PageTitle title={t('Spoken English', 'স্পোকেন ইংলিশ')} sub={t('Learn the phrases people really use, practise them aloud, and role-play conversations. Also see Grammar, Vocabulary and Pronunciation in the menu.', 'মানুষ যে phrase সত্যিই ব্যবহার করে তা শেখো, জোরে অনুশীলন করো এবং কথোপকথনে অভিনয় করো। মেনুতে ব্যাকরণ, শব্দভান্ডার ও উচ্চারণও আছে।')} />
      <LevelFilter value={lv} onChange={setLv} />
      <section className="space-y-2"><h2 className="text-2xl">{t('Phrase Lab', 'Phrase Lab')}</h2><ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{SITUATIONS.filter((s) => lv === 'all' || s.level === lv).map((s) => <li key={s.id}><Link to={`/phrases/${s.id}`} className="card flex h-full items-center gap-3 !p-4 transition hover:-translate-y-0.5"><span className="text-4xl" aria-hidden>{s.icon}</span><span className="min-w-0 flex-1"><span className="block font-extrabold">{s.title}</span><span className="text-sm font-semibold text-mute">{s.phrases.length} phrases</span></span><LevelBadge level={s.level} /><Done pct={state.best[`phrases:${s.id}`]} /></Link></li>)}</ul></section>
      <section className="space-y-2"><h2 className="text-2xl">{t('Dialogues (role-play)', 'সংলাপ (অভিনয়)')}</h2><ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{DIALOGUES.filter((d) => lv === 'all' || d.level === lv).map((d) => <li key={d.id}><Link to={`/dialogues/${d.id}`} className="card flex h-full items-center gap-3 !p-4 transition hover:-translate-y-0.5"><span className="min-w-0 flex-1"><span className="block font-extrabold">{d.title}</span><span className="text-sm font-semibold text-mute">{d.topic} · {d.lines.filter((l) => l.learner).length} {t('turns', 'বার')}</span></span><LevelBadge level={d.level} /><Done pct={state.best[`dialogues:${d.id}`]} /></Link></li>)}</ul></section>
    </div>
  );
}
