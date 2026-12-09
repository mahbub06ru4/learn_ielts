import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SPEAKING, type SpeakingQ } from '@/content';
import { p1id, p3id } from '@/content/catalog';
import { Countdown } from '@/components/Countdown';
import { RecordPanel } from '@/components/RecordPanel';
import { SelfRating } from '@/components/SelfRating';
import { Speak, SyntheticNote } from '@/components/Speak';
import { BackLink, Done, PageTitle } from '@/components/ui';
import { SPEAKING_CRITERIA } from '@/engines/bands';
import { speak, stop } from '@/engines/speech';
import { useStore } from '@/lib/store';
import NotFound from './NotFound';

function QuestionList({ qs, unit, part }: { qs: SpeakingQ[]; unit: string; part: 1 | 3 }) {
  const { t, finishUnit } = useStore(); const [show, setShow] = useState<Record<number, boolean>>({});
  return (
    <div className="space-y-4">
      <p className="font-semibold text-mute">{part === 1 ? t('Answer in 2–3 sentences: answer, reason, example. Listen to the question, speak, record, then compare with the sample.', '২–৩টি বাক্যে উত্তর দাও: উত্তর, কারণ, উদাহরণ। প্রশ্ন শোনো, বলো, রেকর্ড করো, তারপর নমুনার সাথে মিলাও।') : t('Give an opinion, explain it, and add an example. Aim for 4–6 sentences. The hint shows an idea you can use.', 'মতামত দাও, ব্যাখ্যা করো, উদাহরণ দাও। ৪–৬টি বাক্যের লক্ষ্য রাখো। hint-এ একটি ধারণা দেওয়া আছে।')}</p>
      <ol className="space-y-3">{qs.map((q, i) => <li key={i} className="card space-y-2 !p-4"><p className="text-xl font-extrabold">{i + 1}. {q.text}</p><Speak text={q.text} compact label={q.text} slot={1} />
        {q.sample && <><button type="button" className="btn btn-soft min-h-11" aria-expanded={!!show[i]} onClick={() => setShow({ ...show, [i]: !show[i] })}>{show[i] ? t('Hide', 'লুকাও') : part === 1 ? t('Show sample answer', 'নমুনা উত্তর দেখাও') : t('Show hint', 'hint দেখাও')}</button>{show[i] && <div className="rounded-2xl bg-sun-soft p-3 font-semibold"><p>{q.sample}</p>{part === 1 && <Speak text={q.sample} compact label="sample" />}</div>}</>}</li>)}</ol>
      <RecordPanel /><SyntheticNote />
      <button type="button" className="btn btn-orange" onClick={() => finishUnit(unit, 100)}>✓ {t('Mark this practice as done', 'এই অনুশীলন শেষ হিসেবে চিহ্নিত করো')}</button>
      <SelfRating kind="speaking" refId={unit} criteria={SPEAKING_CRITERIA} />
    </div>
  );
}

function Part2({ id }: { id: string }) {
  const c = SPEAKING.cards.find((x) => x.id === id); const { t, finishUnit } = useStore(); const [phase, setPhase] = useState<'prep' | 'talk'>('prep');
  useEffect(() => { setPhase('prep'); }, [id]);
  if (!c) return <NotFound />;
  return (
    <div className="space-y-4">
      <article className="card space-y-2 border-indigo"><p className="chip">{c.category}</p><h2 className="text-2xl">{c.prompt}</h2><p className="font-bold">{t('You should say:', 'তোমাকে বলতে হবে:')}</p><ul className="list-disc pl-6 text-lg font-semibold">{c.points.map((p) => <li key={p}>{p}</li>)}</ul><Speak text={`${c.prompt}. You should say: ${c.points.join('. ')}`} label={c.title} slot={1} /></article>
      <div className="grid gap-3 md:grid-cols-2"><div><p className="mb-1 font-extrabold">1. {t('Prepare: 1 minute. Make notes on paper.', 'প্রস্তুতি: ১ মিনিট। কাগজে নোট করো।')}</p><Countdown seconds={60} label={t('Prepare', 'প্রস্তুতি')} onEnd={() => setPhase('talk')} /></div><div><p className="mb-1 font-extrabold">2. {t('Speak: up to 2 minutes without stopping.', 'বলো: থেমে না গিয়ে ২ মিনিট পর্যন্ত।')}</p><Countdown seconds={120} label={t('Speak', 'বলো')} /></div></div>
      {phase === 'talk' && <p role="status" className="font-extrabold text-orange">{t('Preparation time is over: start speaking!', 'প্রস্তুতির সময় শেষ: এবার বলো!')}</p>}
      <RecordPanel />
      <details className="card"><summary className="cursor-pointer text-lg font-extrabold">{t('Model answer (open after you have spoken)', 'নমুনা উত্তর (বলার পরে খোলো)')}</summary><div className="mt-2 space-y-2 font-semibold">{c.sample.map((p, i) => <p key={i}>{p}</p>)}<Speak text={c.sample.join(' ')} label="model answer" />{c.followUp && <p className="rounded-2xl bg-sky-soft p-3"><b>{t('Follow-up question', 'ফলো-আপ প্রশ্ন')}:</b> {c.followUp} <Speak text={c.followUp} compact label="follow-up" slot={1} /></p>}</div></details>
      <button type="button" className="btn btn-orange" onClick={() => finishUnit(`speaking2:${c.id}`, 100)}>✓ {t('Mark this practice as done', 'এই অনুশীলন শেষ হিসেবে চিহ্নিত করো')}</button>
      <SelfRating kind="speaking" refId={`speaking2:${c.id}`} criteria={SPEAKING_CRITERIA} /><SyntheticNote />
    </div>
  );
}

function Mock() {
  const { t, prefs, finishUnit } = useStore(); const [step, setStep] = useState(-1); const stopRef = useRef<() => void>(() => {});
  const seed = useRef(Math.floor(Math.random() * 1000));
  const p1 = useRef(SPEAKING.part1[seed.current % SPEAKING.part1.length]); const card = useRef(SPEAKING.cards[seed.current % SPEAKING.cards.length]); const p3 = useRef(SPEAKING.part3[seed.current % SPEAKING.part3.length]);
  const steps = [...p1.current.questions.slice(0, 4).map((q) => ({ part: 1, text: q.text })), { part: 2, text: card.current.prompt }, ...p3.current.questions.slice(0, 4).map((q) => ({ part: 3, text: q.text }))];
  const s = steps[step];
  useEffect(() => { if (s) speak(s.part === 2 ? `Now, I'm going to give you a topic. ${card.current.prompt}. You have one minute to prepare.` : s.text, { accent: prefs.accent, rate: prefs.rate, slot: 1 }); return () => stop(); }, [step]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => stopRef.current(), []);
  if (step < 0) return <div className="card space-y-3 text-center"><h2 className="text-2xl">{t('Mock speaking interview', 'Mock speaking interview')}</h2><p className="font-semibold text-mute">{t('About 12 minutes: 4 Part 1 questions, one Part 2 cue card, 4 Part 3 questions. The "examiner" voice reads each question. Record yourself and rate yourself at the end.', 'প্রায় ১২ মিনিট: ৪টি Part 1 প্রশ্ন, ১টি Part 2 cue card, ৪টি Part 3 প্রশ্ন। "examiner" voice প্রতিটি প্রশ্ন পড়ে। রেকর্ড করো এবং শেষে নিজেকে মাপো।')}</p><button type="button" className="btn btn-orange" onClick={() => setStep(0)}>{t('Start the interview', 'ইন্টারভিউ শুরু করো')}</button></div>;
  if (!s) return <div className="space-y-4"><div className="card text-center"><p className="text-5xl" aria-hidden>🎉</p><h2 className="text-2xl">{t('Interview finished', 'ইন্টারভিউ শেষ')}</h2></div><SelfRating kind="speaking" refId="mock-interview" criteria={SPEAKING_CRITERIA} /><button type="button" className="btn btn-soft" onClick={() => { finishUnit('speaking:mock', 100); setStep(-1); }}>{t('Save and restart', 'সংরক্ষণ করে আবার শুরু')}</button></div>;
  return (
    <div className="space-y-4"><p className="chip">Part {s.part} · {step + 1}/{steps.length}</p>
      <div className="card space-y-3"><h2 className="text-2xl">{s.text}</h2><Speak text={s.part === 2 ? card.current.prompt : s.text} label="question" slot={1} />
        {s.part === 2 && <><ul className="list-disc pl-6 font-semibold">{card.current.points.map((p) => <li key={p}>{p}</li>)}</ul><Countdown seconds={60} label={t('Prepare', 'প্রস্তুতি')} /><Countdown seconds={120} label={t('Speak', 'বলো')} /></>}
        <RecordPanel /></div>
      <button type="button" className="btn btn-orange" onClick={() => setStep(step + 1)}>{step + 1 === steps.length ? t('Finish', 'শেষ করো') : t('Next question', 'পরের প্রশ্ন')} →</button></div>
  );
}

export default function Speaking() {
  const { part, id } = useParams(); const { t, state } = useStore(); const [bandKey, setBandKey] = useState(6);
  if (part === 'mock') return <div className="space-y-4"><BackLink to="/speaking" label="IELTS Speaking" /><PageTitle title={t('Mock interview', 'Mock interview')} /><Mock /></div>;
  if (part === 'bank') return <div className="space-y-4"><BackLink to="/speaking" label="IELTS Speaking" /><PageTitle title={t('Phrase bank', 'Phrase bank')} sub={t('Useful phrases for speaking. Learn a few and use them naturally; do not memorise whole answers.', 'বলার জন্য দরকারি phrase। কয়েকটি শিখে স্বাভাবিকভাবে ব্যবহার করো; পুরো উত্তর মুখস্থ করো না।')} /><ul className="grid gap-3 md:grid-cols-2">{SPEAKING.banks.map((b) => <li key={b.category} className="card space-y-2 !p-4"><h2 className="text-lg">{b.category}</h2><ul className="space-y-1">{b.phrases.map((p) => <li key={p} className="flex items-center gap-2 font-semibold"><Speak text={p} compact label={p} />{p}</li>)}</ul></li>)}</ul></div>;
  if (part === 'criteria') return <div className="space-y-4"><BackLink to="/speaking" label="IELTS Speaking" /><PageTitle title={t('How speaking is scored', 'Speaking কীভাবে মাপা হয়')} sub={t('The four public criteria, each worth a quarter of the band. Pick a band to see a short description.', 'চারটি প্রকাশিত মানদণ্ড, প্রতিটি band-এর এক-চতুর্থাংশ। একটি band বেছে সংক্ষিপ্ত বিবরণ দেখো।')} /><div className="flex gap-2" role="group">{[5, 6, 7, 8].map((b) => <button key={b} type="button" aria-pressed={bandKey === b} className={`btn min-h-11 ${bandKey === b ? 'btn-primary' : 'btn-soft'}`} onClick={() => setBandKey(b)}>Band {b}</button>)}</div><ul className="space-y-3">{SPEAKING_CRITERIA.map((c) => <li key={c.key} className="card !p-4"><h2 className="text-lg">{t(c.en, c.bn)}</h2><p className="font-semibold">{c.bands[bandKey]}</p></li>)}</ul></div>;
  if (part && id) {
    if (part === 'part1') { const p = SPEAKING.part1.find((x) => p1id(x.name) === id); if (!p) return <NotFound />; return <div className="space-y-4"><BackLink to="/speaking" label="IELTS Speaking" /><PageTitle title={`Part 1: ${p.name}`} /><QuestionList qs={p.questions} unit={`speaking1:${id}`} part={1} /></div>; }
    if (part === 'part3') { const p = SPEAKING.part3.find((x) => p3id(x.topic) === id); if (!p) return <NotFound />; return <div className="space-y-4"><BackLink to="/speaking" label="IELTS Speaking" /><PageTitle title={`Part 3: ${p.topic}`} /><QuestionList qs={p.questions} unit={`speaking3:${id}`} part={3} /></div>; }
    if (part === 'part2') { const c = SPEAKING.cards.find((x) => x.id === id); if (!c) return <NotFound />; return <div className="space-y-4"><BackLink to="/speaking" label="IELTS Speaking" /><PageTitle title={`Part 2: ${c.title}`} /><Part2 id={id} /></div>; }
    return <NotFound />;
  }
  if (part) return <NotFound />;
  return (
    <div className="space-y-6">
      <PageTitle title="IELTS Speaking" sub={t('Three parts, 11–14 minutes, face to face. Practise each part, record yourself, compare with the model answers and rate yourself on the four criteria.', 'তিনটি অংশ, ১১–১৪ মিনিট, সামনাসামনি। প্রতিটি অংশ অনুশীলন করো, রেকর্ড করো, নমুনা উত্তরের সাথে মিলাও এবং চারটি মানদণ্ডে নিজেকে মাপো।')} />
      <div className="flex flex-wrap gap-3"><Link to="/speaking/mock" className="btn btn-orange">{t('Mock interview', 'Mock interview')}</Link><Link to="/speaking/bank" className="btn btn-soft">{t('Phrase bank', 'Phrase bank')}</Link><Link to="/speaking/criteria" className="btn btn-soft">{t('Scoring criteria', 'মূল্যায়নের মানদণ্ড')}</Link><Link to="/ielts" className="btn btn-soft">{t('IELTS at a glance', 'এক নজরে IELTS')}</Link></div>
      <section className="space-y-2"><h2 className="text-2xl">Part 1 — {t('Familiar topics', 'পরিচিত বিষয়')} ({SPEAKING.part1.length})</h2><ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{SPEAKING.part1.map((p) => <li key={p.name}><Link to={`/speaking/part1/${p1id(p.name)}`} className="flex items-center gap-2 rounded-2xl border-2 border-line bg-white p-3 font-extrabold hover:bg-indigo-soft"><span className="min-w-0 flex-1">{p.name}</span><Done pct={state.best[`speaking1:${p1id(p.name)}`]} /></Link></li>)}</ul></section>
      <section className="space-y-2"><h2 className="text-2xl">Part 2 — {t('Cue cards', 'Cue card')} ({SPEAKING.cards.length})</h2><ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{SPEAKING.cards.map((c) => <li key={c.id}><Link to={`/speaking/part2/${c.id}`} className="flex items-center gap-2 rounded-2xl border-2 border-line bg-white p-3 font-extrabold hover:bg-indigo-soft"><span className="min-w-0 flex-1">{c.title}<span className="block text-xs font-bold text-mute">{c.category}</span></span><Done pct={state.best[`speaking2:${c.id}`]} /></Link></li>)}</ul></section>
      <section className="space-y-2"><h2 className="text-2xl">Part 3 — {t('Discussion', 'আলোচনা')} ({SPEAKING.part3.length})</h2><ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{SPEAKING.part3.map((p) => <li key={p.topic}><Link to={`/speaking/part3/${p3id(p.topic)}`} className="flex items-center gap-2 rounded-2xl border-2 border-line bg-white p-3 font-extrabold hover:bg-indigo-soft"><span className="min-w-0 flex-1">{p.topic}</span><Done pct={state.best[`speaking3:${p3id(p.topic)}`]} /></Link></li>)}</ul></section>
    </div>
  );
}
