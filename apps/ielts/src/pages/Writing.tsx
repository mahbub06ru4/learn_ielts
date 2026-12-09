import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { WRITING } from '@/content';
import { ChartView } from '@/components/ChartView';
import { Countdown } from '@/components/Countdown';
import { Quiz } from '@/components/Quiz';
import { SelfRating } from '@/components/SelfRating';
import { Speak } from '@/components/Speak';
import { BackLink, Done, PageTitle } from '@/components/ui';
import { WRITING_CRITERIA } from '@/engines/bands';
import { analyseWriting, countWords } from '@/engines/writing';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import NotFound from './NotFound';

function Editor({ refId, min, minutes, task1, outline }: { refId: string; min: number; minutes: number; task1: boolean; outline?: string[] }) {
  const { t, state, draft, finishUnit } = useStore(); const [text, setText] = useState(state.drafts[refId] ?? ''); const [rep, setRep] = useState<ReturnType<typeof analyseWriting> | null>(null);
  const links = useMemo(() => WRITING.links.flatMap((l) => l.words), []); const wc = countWords(text);
  return (
    <section className="space-y-3" aria-label={t('Your answer', 'তোমার উত্তর')}>
      <Countdown seconds={minutes * 60} label={t(`Suggested time: ${minutes} min`, `নির্ধারিত সময়: ${minutes} মিনিট`)} />
      {outline && <details className="card"><summary className="cursor-pointer text-lg font-extrabold">{t('Outline (a plan to follow)', 'রূপরেখা (অনুসরণ করার পরিকল্পনা)')}</summary><ol className="mt-2 list-decimal space-y-1 pl-6 font-semibold">{outline.map((o) => <li key={o}>{o}</li>)}</ol></details>}
      <label className="block font-extrabold" htmlFor="essay">{t('Write your answer here', 'এখানে তোমার উত্তর লেখো')} <span className={cn('chip ml-2', wc >= min ? 'bg-good-soft text-good' : 'bg-sun-soft text-sun')}>{wc} / {min}+ {t('words', 'শব্দ')}</span></label>
      <textarea id="essay" value={text} onChange={(e) => { setText(e.target.value); draft(refId, e.target.value); setRep(null); }} rows={14} spellCheck className="w-full rounded-2xl border-2 border-line bg-white p-3 text-lg leading-relaxed" />
      <p className="text-xs font-semibold text-mute">{t('Saved automatically in this browser only. Leave a blank line between paragraphs.', 'স্বয়ংক্রিয়ভাবে শুধু এই browser-এ সংরক্ষিত। অনুচ্ছেদের মাঝে একটি ফাঁকা লাইন রাখো।')}</p>
      <div className="flex flex-wrap gap-3"><button type="button" className="btn btn-primary" onClick={() => setRep(analyseWriting(text, { minWords: min, linkWords: links, task1 }))}>{t('Check my writing', 'আমার লেখা যাচাই করো')}</button><button type="button" className="btn btn-soft" onClick={() => { setText(''); draft(refId, ''); setRep(null); }}>{t('Clear', 'মুছো')}</button><button type="button" className="btn btn-soft" onClick={() => finishUnit(refId, 100)}>✓ {t('Mark as done', 'শেষ হিসেবে চিহ্নিত করো')}</button></div>
      {rep && <div className="card space-y-2" role="status"><h3 className="text-xl">{t('Checker results', 'Checker-এর ফল')}</h3><p className="text-sm font-semibold text-mute">{t('This checks length, structure, linking words, repetition and formal register only. It does not judge ideas, grammar or give a band.', 'এটা শুধু দৈর্ঘ্য, গঠন, linking word, পুনরাবৃত্তি ও ভাষার ধরন যাচাই করে। ভাব, ব্যাকরণ বিচার করে না, band-ও দেয় না।')}</p><ul className="space-y-1">{rep.findings.map((f, i) => <li key={i} className={cn('rounded-xl p-2 font-bold', f.good ? 'bg-good-soft text-good' : 'bg-orange-soft text-orange')}>{f.good ? '✓' : '→'} {f.text}</li>)}</ul></div>}
    </section>
  );
}

export default function Writing() {
  const { part, id } = useParams(); const { t, state } = useStore(); const [seed, setSeed] = useState(0);
  if (part === 'links') return <div className="space-y-4"><BackLink to="/writing" label="IELTS Writing" /><PageTitle title={t('Linking words', 'Linking word')} sub={t('Use a range, not the same word every time. Do not start every sentence with a linker.', 'একই শব্দ বারবার নয়, বৈচিত্র্য ব্যবহার করো। প্রতিটি বাক্য linker দিয়ে শুরু করো না।')} /><ul className="grid gap-3 md:grid-cols-2">{WRITING.links.map((l) => <li key={l.category} className="card space-y-2 !p-4"><h2 className="text-lg">{l.category}</h2><p className="flex flex-wrap gap-2">{l.words.map((w) => <span key={w} className="chip text-base">{w}</span>)}</p></li>)}</ul></div>;
  if (part === 'upgrade') return <div className="space-y-4"><BackLink to="/writing" label="IELTS Writing" /><PageTitle title={t('Sentence upgrade drill', 'বাক্য উন্নত করার অনুশীলন')} sub={t('Choose the sentence that sounds better in an IELTS essay.', 'IELTS essay-তে কোন বাক্যটি ভালো শোনায় তা বাছো।')} /><Quiz key={seed} questions={WRITING.upgrades} actions={() => <button type="button" className="btn btn-orange" onClick={() => setSeed(seed + 1)}>{t('Again', 'আবার')}</button>} /></div>;
  if (part === 'task1' && id) {
    const x = WRITING.task1.find((y) => y.id === id); if (!x) return <NotFound />;
    return (
      <div className="space-y-5"><BackLink to="/writing" label="IELTS Writing" /><PageTitle title={`Task 1: ${x.title}`} sub={t('Write at least 150 words in about 20 minutes.', 'প্রায় ২০ মিনিটে অন্তত ১৫০ শব্দ লেখো।')} />
        <div className="card space-y-3"><p className="text-lg font-bold">{x.prompt}</p><ChartView task={x} /></div>
        <Editor refId={`task1:${x.id}`} min={150} minutes={20} task1 />
        <details className="card"><summary className="cursor-pointer text-lg font-extrabold">{t('Key features to mention and a model answer (open after you have written)', 'উল্লেখ করার মূল বিষয় ও নমুনা উত্তর (লেখার পরে খোলো)')}</summary><div className="mt-2 space-y-2 font-semibold"><ul className="list-disc pl-6">{x.keyFeatures.map((k) => <li key={k}>{k}</li>)}</ul><hr className="border-line" />{x.model.map((m, i) => <p key={i}>{m}</p>)}<Speak text={x.model.join(' ')} label="model" /></div></details>
        <SelfRating kind="writing" refId={`task1:${x.id}`} criteria={WRITING_CRITERIA} /></div>
    );
  }
  if (part === 'task2' && id) {
    const x = WRITING.task2.find((y) => y.id === id); if (!x) return <NotFound />;
    return (
      <div className="space-y-5"><BackLink to="/writing" label="IELTS Writing" /><PageTitle title={`Task 2: ${x.title}`} sub={t('Write at least 250 words in about 40 minutes.', 'প্রায় ৪০ মিনিটে অন্তত ২৫০ শব্দ লেখো।')} />
        <div className="card space-y-2"><span className="chip">{x.type}</span><p className="text-xl font-bold">{x.question}</p></div>
        <Editor refId={`task2:${x.id}`} min={250} minutes={40} task1={false} outline={x.outline} />
        <details className="card"><summary className="cursor-pointer text-lg font-extrabold">{t('Model answer (open after you have written)', 'নমুনা উত্তর (লেখার পরে খোলো)')}</summary><div className="mt-2 space-y-2 font-semibold">{x.model.map((m, i) => <p key={i}>{m}</p>)}<Speak text={x.model.join(' ')} label="model" /></div></details>
        <SelfRating kind="writing" refId={`task2:${x.id}`} criteria={WRITING_CRITERIA} /></div>
    );
  }
  if (part) return <NotFound />;
  return (
    <div className="space-y-6">
      <PageTitle title="IELTS Writing" sub={t('Task 1 describes a chart (150+ words, ~20 min). Task 2 is an essay (250+ words, ~40 min) and carries more weight. Write, check with the checker, compare with the model, then rate yourself.', 'Task 1-এ chart বর্ণনা (১৫০+ শব্দ, ~২০ মিনিট)। Task 2 হলো essay (২৫০+ শব্দ, ~৪০ মিনিট) এবং এর গুরুত্ব বেশি। লেখো, checker দিয়ে যাচাই করো, নমুনার সাথে মিলাও, তারপর নিজেকে মাপো।')} />
      <div className="flex flex-wrap gap-3"><Link to="/writing/links" className="btn btn-soft">{t('Linking words', 'Linking word')}</Link><Link to="/writing/upgrade" className="btn btn-soft">{t('Sentence upgrade drill', 'বাক্য উন্নত করো')}</Link><Link to="/ielts" className="btn btn-soft">{t('Band descriptors', 'Band descriptor')}</Link></div>
      <section className="space-y-2"><h2 className="text-2xl">Task 1 ({WRITING.task1.length})</h2><ul className="grid gap-2 md:grid-cols-2">{WRITING.task1.map((x) => <li key={x.id}><Link to={`/writing/task1/${x.id}`} className="flex items-center gap-2 rounded-2xl border-2 border-line bg-white p-3 font-extrabold hover:bg-indigo-soft"><span className="chip">{x.type}</span><span className="min-w-0 flex-1">{x.title}</span>{state.drafts[`task1:${x.id}`] && <span className="chip bg-sun-soft text-sun">draft</span>}<Done pct={state.best[`task1:${x.id}`]} /></Link></li>)}</ul></section>
      <section className="space-y-2"><h2 className="text-2xl">Task 2 ({WRITING.task2.length})</h2><ul className="grid gap-2 md:grid-cols-2">{WRITING.task2.map((x) => <li key={x.id}><Link to={`/writing/task2/${x.id}`} className="flex items-center gap-2 rounded-2xl border-2 border-line bg-white p-3 font-extrabold hover:bg-indigo-soft"><span className="chip">{x.type}</span><span className="min-w-0 flex-1">{x.title}</span>{state.drafts[`task2:${x.id}`] && <span className="chip bg-sun-soft text-sun">draft</span>}<Done pct={state.best[`task2:${x.id}`]} /></Link></li>)}</ul></section>
    </div>
  );
}
