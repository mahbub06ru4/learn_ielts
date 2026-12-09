import { useState } from 'react';
import { ERRORS, STRATEGIES } from '@/content/strategies';
import { Speak } from '@/components/Speak';
import { PageTitle } from '@/components/ui';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';

const TOPICS = [['all', 'All', 'সব'], ['grammar', 'Grammar', 'ব্যাকরণ'], ['words', 'Words', 'শব্দ'], ['pron', 'Pronunciation', 'উচ্চারণ']] as const;
export default function Strategies() {
  const { t } = useStore(); const [topic, setTopic] = useState<(typeof TOPICS)[number][0]>('all');
  return (
    <div className="space-y-6"><PageTitle title={t('Strategies and common errors', 'কৌশল ও সাধারণ ভুল')} sub={t('What helps in the exam, and the mistakes many Bangladeshi learners make. Based on common teaching experience, not on exam statistics.', 'পরীক্ষায় কী কাজে লাগে, আর অনেক বাংলাদেশি শিক্ষার্থীর সাধারণ ভুল। এটি সাধারণ শিক্ষণ অভিজ্ঞতার ভিত্তিতে, পরীক্ষার পরিসংখ্যান নয়।')} />
      <section className="grid gap-4 lg:grid-cols-2">{STRATEGIES.map((s) => <article key={s.id} className="card space-y-2"><h2 className="text-xl"><span aria-hidden>{s.icon}</span> {t(s.title, s.titleBn)}</h2><ul className="list-disc space-y-2 pl-5 font-semibold">{s.tips.map((x, i) => <li key={i}>{t(x.en, x.bn)}</li>)}</ul></article>)}</section>
      <section className="space-y-3"><h2 className="text-2xl">{t('Common errors', 'সাধারণ ভুল')}</h2>
        <div className="flex flex-wrap gap-2" role="tablist">{TOPICS.map(([k, en, bn]) => <button key={k} role="tab" aria-selected={topic === k} type="button" onClick={() => setTopic(k)} className={cn('btn min-h-11', topic === k ? 'btn-primary' : 'btn-soft')}>{t(en, bn)}</button>)}</div>
        <ul className="grid gap-3 md:grid-cols-2">{ERRORS.filter((e) => topic === 'all' || e.topic === topic).map((e, i) => <li key={i} className="card space-y-1"><p className="font-bold text-bad">✗ {e.wrong}</p><p className="flex flex-wrap items-center gap-2 font-bold text-good">✓ {e.right}{e.topic !== 'pron' && <Speak text={e.right.split(' / ')[0]} compact label={e.right} />}</p><p className="text-sm font-semibold text-mute">{e.whyBn}</p></li>)}</ul></section>
    </div>
  );
}
