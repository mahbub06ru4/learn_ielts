import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { GRAMMAR } from '@/content';
import { Quiz } from '@/components/Quiz';
import { PageTitle } from '@/components/ui';
import { dailySet } from '@/engines/lab';
import { today } from '@/engines/progress';
import { useStore } from '@/lib/store';

const seedOfDay = () => Number(today().replace(/-/g, '')) % 100000;
const allG = GRAMMAR.flatMap((g) => g.questions);

export default function Practice() {
  const { t, state, clearMistakes } = useStore(); const [sp] = useSearchParams(); const mode = sp.get('m') ?? 'home'; const [round, setRound] = useState(0);
  const daily = useMemo(() => dailySet(seedOfDay() + round, state.level, allG), [state.level, round]);
  const mistakes = useMemo(() => state.mistakes.map((m) => m.q).reverse().slice(0, 15), [state.mistakes.length, round]); // eslint-disable-line react-hooks/exhaustive-deps
  if (mode === 'daily') return (<div className="space-y-4"><Link to="/practice" className="btn btn-soft min-h-11">← {t('Practice', 'অনুশীলন')}</Link><PageTitle title={t('Daily practice', 'আজকের অনুশীলন')} sub={t('A mixed set: words, grammar, spelling and numbers by ear. About 8 minutes.', 'মিশ্র সেট: শব্দ, ব্যাকরণ, বানান ও শুনে সংখ্যা। প্রায় ৮ মিনিট।')} /><Quiz key={`d${round}`} questions={daily} actions={() => <button type="button" className="btn btn-orange" onClick={() => setRound(round + 1)}>{t('Another set', 'আরেকটি সেট')}</button>} /></div>);
  if (mode === 'mistakes') return (<div className="space-y-4"><Link to="/practice" className="btn btn-soft min-h-11">← {t('Practice', 'অনুশীলন')}</Link><PageTitle title={t('Mistake notebook', 'ভুলের খাতা')} sub={t('Questions you got wrong. Answer one correctly and it leaves the notebook.', 'যেগুলো ভুল করেছ। একবার ঠিক উত্তর দিলে সেটি খাতা থেকে সরে যাবে।')} />{mistakes.length ? <Quiz key={`m${round}`} questions={mistakes} actions={() => <button type="button" className="btn btn-orange" onClick={() => setRound(round + 1)}>{t('Practise the rest', 'বাকিগুলো করো')}</button>} /> : <p className="card font-bold">{t('Your notebook is empty. Well done!', 'তোমার খাতা খালি। সাবাশ!')}</p>}</div>);
  const card = 'card block space-y-1 hover:bg-indigo-soft';
  return (
    <div className="space-y-5"><PageTitle title={t('Practice', 'অনুশীলন')} sub={t('Short sessions you can do any day, with audio.', 'প্রতিদিন করার মতো ছোট সেশন, audio সহ।')} />
      <div className="grid gap-4 md:grid-cols-2">
        <Link to="/practice?m=daily" className={card}><p className="text-3xl" aria-hidden>🌞</p><h2 className="text-xl">{t('Daily practice', 'আজকের অনুশীলন')}</h2><p className="text-mute">{t('10 mixed questions at your level.', 'তোমার স্তরের ১০টি মিশ্র প্রশ্ন।')}</p></Link>
        <Link to="/practice?m=mistakes" className={card}><p className="text-3xl" aria-hidden>📓</p><h2 className="text-xl">{t('Mistake notebook', 'ভুলের খাতা')} ({state.mistakes.length})</h2><p className="text-mute">{t('Fix what you got wrong before.', 'আগে যা ভুল করেছ তা শুধরে নাও।')}</p></Link>
        <Link to="/lab" className={card}><p className="text-3xl" aria-hidden>🎧</p><h2 className="text-xl">{t('Listening lab', 'Listening ল্যাব')}</h2><p className="text-mute">{t('Numbers, phone numbers, spelling, dates, prices and times by ear.', 'শুনে সংখ্যা, ফোন নম্বর, বানান, তারিখ, দাম ও সময়।')}</p></Link>
        <Link to="/strategies" className={card}><p className="text-3xl" aria-hidden>🧭</p><h2 className="text-xl">{t('Strategies and common errors', 'কৌশল ও সাধারণ ভুল')}</h2><p className="text-mute">{t('Exam tips and the mistakes Bangladeshi learners make most.', 'পরীক্ষার কৌশল এবং বাংলাদেশি শিক্ষার্থীদের সবচেয়ে সাধারণ ভুল।')}</p></Link>
      </div>
      {state.mistakes.length > 0 && <button type="button" className="btn btn-soft" onClick={() => { if (confirm(t('Clear the mistake notebook?', 'ভুলের খাতা খালি করবে?'))) clearMistakes(); }}>{t('Clear notebook', 'খাতা খালি করো')}</button>}
    </div>
  );
}
