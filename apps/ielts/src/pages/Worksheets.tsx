import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Printer } from 'lucide-react';
import { DIALOGUES, GRAMMAR, LISTENING, PASSAGES, SITUATIONS, SPEAKING, VOCAB, WRITING, correctText, type Question } from '@/content';
import { CATALOG, ITEM_MAP, MODULES, p1id, p3id } from '@/content/catalog';
import { ChartView } from '@/components/ChartView';
import { BackLink, LevelBadge, PageTitle } from '@/components/ui';
import { useStore } from '@/lib/store';
import NotFound from './NotFound';

const Lines = ({ n }: { n: number }) => <div aria-hidden>{Array.from({ length: n }, (_, i) => <div key={i} className="h-9 border-b border-ink/40" />)}</div>;
function Qs({ qs, key_ }: { qs: Question[]; key_: boolean }) {
  return (
    <ol className="space-y-3">{qs.map((q, i) => (
      <li key={q.id} className="break-inside-avoid"><p className="font-bold">{i + 1}. {q.prompt}{key_ && <span className="ml-2 font-extrabold text-good">→ {correctText(q)}</span>}</p>
        {(q.kind === 'mcq' || q.kind === 'tfng' || q.kind === 'ynng') && <p className="flex flex-wrap gap-x-5 gap-y-1 pl-4 text-lg">{q.options.map((o, k) => <span key={k}>{String.fromCharCode(65 + k)}. {o}</span>)}</p>}
        {q.kind === 'type' && <p className="ml-4 inline-block h-8 w-56 border-b-2 border-ink align-bottom" />}
        {q.kind === 'order' && <><p className="pl-4 text-lg">{[...q.options].sort().join('  /  ')}</p><p className="ml-4 h-8 border-b-2 border-ink" /></>}
      </li>))}</ol>
  );
}

export default function Worksheets() {
  const { module, id } = useParams(); const { t } = useStore(); const [key, setKey] = useState(false); const [vlv, setVlv] = useState('B1'); const [topic, setTopic] = useState('all');
  const topics = useMemo(() => ['all', ...new Set(VOCAB.map((w) => w.topic))].sort(), []);
  if (module === 'vocabulary') {
    const words = VOCAB.filter((w) => w.level === vlv && (topic === 'all' || w.topic === topic)).slice(0, 30);
    return (
      <div className="space-y-4"><div className="no-print flex flex-wrap items-center gap-2"><BackLink to="/worksheets" label={t('All worksheets', 'সব ওয়ার্কশিট')} /><label className="font-bold">Level <select value={vlv} onChange={(e) => setVlv(e.target.value)} className="rounded-xl border-2 border-line bg-white px-2 py-2">{['A1', 'A2', 'B1', 'B2', 'C1'].map((l) => <option key={l}>{l}</option>)}</select></label><label className="font-bold">{t('Topic', 'বিষয়')} <select value={topic} onChange={(e) => setTopic(e.target.value)} className="rounded-xl border-2 border-line bg-white px-2 py-2">{topics.map((x) => <option key={x}>{x}</option>)}</select></label><label className="flex items-center gap-2 font-bold"><input type="checkbox" className="h-5 w-5" checked={key} onChange={(e) => setKey(e.target.checked)} />{t('Show answers', 'উত্তর দেখাও')}</label><button type="button" className="btn btn-primary min-h-11" onClick={() => window.print()}><Printer className="h-5 w-5" aria-hidden />{t('Print', 'প্রিন্ট')}</button></div>
        <article className="card space-y-3 print:border-0 print:shadow-none"><header className="flex flex-wrap items-end justify-between border-b-2 border-ink pb-2"><div><p className="text-sm font-bold">SkillDev IELTS &amp; Spoken English</p><h1 className="text-2xl">Vocabulary {vlv}{topic !== 'all' ? ` — ${topic}` : ''}</h1></div><p className="text-sm font-bold">{t('Name', 'নাম')}: ____________ {t('Date', 'তারিখ')}: ______</p></header>
          <table className="w-full text-left text-lg"><thead><tr className="border-b-2 border-line"><th className="py-1">English</th><th>{t('Meaning in your own words / Bangla', 'নিজের ভাষায় অর্থ / বাংলা')}</th><th>{t('My sentence', 'আমার বাক্য')}</th></tr></thead><tbody>{words.map((w) => <tr key={w.id} className="border-b border-line align-top"><td className="py-2 font-extrabold">{w.word} <span className="text-sm font-semibold text-mute">({w.pos})</span></td><td className="min-w-40">{key ? <span className="text-good">{w.bangla} — {w.meaning}</span> : <span className="block h-8 border-b border-ink/40" />}</td><td className="min-w-40">{key ? <span className="text-good">{w.example}</span> : <span className="block h-8 border-b border-ink/40" />}</td></tr>)}</tbody></table>
          {!words.length && <p className="font-semibold text-mute">{t('No words for this choice.', 'এই বাছাইয়ে কোনো শব্দ নেই।')}</p>}</article></div>
    );
  }
  if (module && id) {
    const item = ITEM_MAP.get(`${module}:${id}`); if (!item) return <NotFound />;
    let body: React.ReactNode = null;
    if (item.module === 'grammar') { const u = GRAMMAR.find((g) => g.id === id)!; body = <><section className="space-y-1">{u.rules.map((r, i) => <p key={i} className="font-semibold"><b>{r.text}</b> {r.example}</p>)}</section><Qs qs={u.questions} key_={key} /></>; }
    else if (item.module === 'phrases') { const s = SITUATIONS.find((x) => x.id === id)!; body = <><p className="font-semibold">{t('Write each phrase in English.', 'প্রতিটি phrase ইংরেজিতে লেখো।')}</p><ol className="space-y-2">{s.phrases.map((p, i) => <li key={i} className="break-inside-avoid"><p lang="bn" className="font-bold">{i + 1}. {p.bn}</p>{key ? <p className="font-extrabold text-good">{p.en}</p> : <div className="h-8 border-b border-ink/40" />}</li>)}</ol></>; }
    else if (item.module === 'dialogues') { const d = DIALOGUES.find((x) => x.id === id)!; body = <ul className="space-y-2">{d.lines.map((l, i) => <li key={i} className="font-semibold"><b>{l.speaker}:</b> {l.learner ? (key ? <span className="font-extrabold text-good">{l.text}</span> : <span className="inline-block h-6 w-3/4 border-b border-ink/40 align-bottom" />) : l.text}</li>)}</ul>; }
    else if (item.module === 'reading') { const p = PASSAGES.find((x) => x.id === id)!; body = <><div className="space-y-2">{p.paragraphs.map((x, i) => <p key={i} className="text-lg leading-relaxed">{x}</p>)}</div><h2 className="text-xl">Questions</h2><Qs qs={p.questions} key_={key} /></>; }
    else if (item.module === 'listening') { const u = LISTENING.find((x) => x.id === id)!; body = <><p className="font-semibold">{u.scene}</p><Qs qs={u.questions} key_={key} />{key && <section className="space-y-1 break-before-page"><h2 className="text-xl">Transcript (teacher)</h2>{u.lines.map((l, i) => <p key={i} className="font-semibold"><b>{l.speaker}:</b> {l.text}</p>)}</section>}</>; }
    else if (item.module === 'speaking1' || item.module === 'speaking3') { const set = item.module === 'speaking1' ? SPEAKING.part1.find((x) => p1id(x.name) === id) : SPEAKING.part3.find((x) => p3id(x.topic) === id); body = <ol className="space-y-3">{(set?.questions ?? []).map((q, i) => <li key={i} className="break-inside-avoid"><p className="font-bold">{i + 1}. {q.text}</p><p className="text-sm text-mute">{t('Notes: answer, reason, example', 'নোট: উত্তর, কারণ, উদাহরণ')}</p><Lines n={2} />{key && q.sample && <p className="font-semibold text-good">{q.sample}</p>}</li>)}</ol>; }
    else if (item.module === 'speaking2') { const c = SPEAKING.cards.find((x) => x.id === id)!; body = <><div className="rounded-2xl border-2 border-ink p-3"><p className="text-xl font-extrabold">{c.prompt}</p><p className="font-bold">You should say:</p><ul className="list-disc pl-6 text-lg font-semibold">{c.points.map((p) => <li key={p}>{p}</li>)}</ul></div><p className="font-bold">{t('Preparation notes (1 minute)', 'প্রস্তুতির নোট (১ মিনিট)')}</p><Lines n={6} />{key && <div className="space-y-1 font-semibold text-good">{c.sample.map((p, i) => <p key={i}>{p}</p>)}</div>}</>; }
    else if (item.module === 'task1') { const x = WRITING.task1.find((y) => y.id === id)!; body = <><p className="text-lg font-bold">{x.prompt}</p><ChartView task={x} /><p className="font-bold">{t('Write at least 150 words.', 'অন্তত ১৫০ শব্দ লেখো।')}</p><Lines n={16} />{key && <div className="space-y-1 font-semibold text-good">{x.model.map((m, i) => <p key={i}>{m}</p>)}</div>}</>; }
    else if (item.module === 'task2') { const x = WRITING.task2.find((y) => y.id === id)!; body = <><p className="text-xl font-bold">{x.question}</p><p className="font-bold">{t('Plan (outline)', 'পরিকল্পনা (রূপরেখা)')}</p>{key ? <ol className="list-decimal pl-6 font-semibold text-good">{x.outline.map((o) => <li key={o}>{o}</li>)}</ol> : <Lines n={4} />}<p className="font-bold">{t('Write at least 250 words.', 'অন্তত ২৫০ শব্দ লেখো।')}</p><Lines n={22} />{key && <div className="space-y-1 font-semibold text-good">{x.model.map((m, i) => <p key={i}>{m}</p>)}</div>}</>; }
    return (
      <div className="space-y-4"><div className="no-print flex flex-wrap items-center gap-2"><BackLink to="/worksheets" label={t('All worksheets', 'সব ওয়ার্কশিট')} /><label className="flex items-center gap-2 font-bold"><input type="checkbox" className="h-5 w-5" checked={key} onChange={(e) => setKey(e.target.checked)} />{t('Show answer key', 'উত্তরমালা দেখাও')}</label><button type="button" className="btn btn-primary min-h-11" onClick={() => window.print()}><Printer className="h-5 w-5" aria-hidden />{t('Print', 'প্রিন্ট')}</button><Link to={`/teacher/${item.module}/${item.id}`} className="btn btn-soft min-h-11 text-sm">{t('Lesson plan', 'পাঠ-পরিকল্পনা')}</Link></div>
        <article className="card space-y-3 print:border-0 print:shadow-none"><header className="flex flex-wrap items-end justify-between gap-2 border-b-2 border-ink pb-2"><div><p className="text-sm font-bold">SkillDev IELTS &amp; Spoken English · {t(MODULES.find((m) => m.id === item.module)!.en, MODULES.find((m) => m.id === item.module)!.bn)}</p><h1 className="text-2xl">{item.title}</h1></div><p className="text-sm font-bold">{t('Name', 'নাম')}: ____________ {t('Date', 'তারিখ')}: ______</p></header>{body}<p className="text-xs font-semibold text-mute">SkillDev Academy · {t('Original practice material.', 'মৌলিক অনুশীলন সামগ্রী।')}</p></article></div>
    );
  }
  return (
    <div className="space-y-6">
      <PageTitle title={t('Printable worksheets', 'প্রিন্ট করার ওয়ার্কশিট')} sub={t('Every lesson has a worksheet you can print for the classroom or for students without devices. The answer key is a separate toggle. Vocabulary sheets can be made by level and topic.', 'প্রতিটি পাঠের একটি ওয়ার্কশিট আছে, ক্লাসরুমে বা ডিভাইসবিহীন শিক্ষার্থীদের জন্য প্রিন্ট করা যায়। উত্তরমালা আলাদা বোতামে। স্তর ও বিষয় অনুযায়ী শব্দভান্ডারের শিটও বানানো যায়।')} />
      <Link to="/worksheets/vocabulary/sheet" className="btn btn-orange">{t('Vocabulary sheet maker', 'শব্দভান্ডার শিট বানাও')}</Link>
      {MODULES.map((m) => <section key={m.id} className="space-y-2"><h2 className="text-xl">{t(m.en, m.bn)}</h2><ul className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">{CATALOG.filter((i) => i.module === m.id).map((i) => <li key={i.key}><Link to={`/worksheets/${i.module}/${i.id}`} className="flex items-center gap-2 rounded-2xl border-2 border-line bg-white p-3 text-sm font-bold hover:bg-indigo-soft"><span className="min-w-0 flex-1">{i.title}</span>{i.level && <LevelBadge level={i.level} />}</Link></li>)}</ul></section>)}
    </div>
  );
}
