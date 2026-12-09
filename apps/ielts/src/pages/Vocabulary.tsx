import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { VOCAB, type Level, type Question, type Word } from '@/content';
import { mcq } from '@/content/parse';
import { Speak, SyntheticNote } from '@/components/Speak';
import { Quiz } from '@/components/Quiz';
import { LevelBadge, LevelFilter, PageTitle } from '@/components/ui';
import { useStore } from '@/lib/store';
import { isDue } from '@/engines/progress';
import { cn } from '@/lib/utils';

const TOPICS = ['all', ...[...new Set(VOCAB.map((w) => w.topic))].sort()];
function rand(seed: number) { let a = seed || 1; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }
function pick<T>(arr: T[], n: number, r: () => number): T[] { const c = [...arr]; const o: T[] = []; while (o.length < n && c.length) o.push(c.splice(Math.floor(r() * c.length), 1)[0]); return o; }

function makeQuiz(words: Word[], kind: 'meaning' | 'bangla' | 'gap' | 'synonym', seed: number): Question[] {
  const r = rand(seed); const base = kind === 'synonym' ? words.filter((w) => w.synonyms.length) : words;
  return pick(base, 10, r).map((w, i): Question => {
    const others = pick(VOCAB.filter((x) => x.id !== w.id && x.pos === w.pos), 3, r); const id = `vq_${kind}_${seed}_${i}`;
    if (kind === 'meaning') return mcq(id, 'vocabulary', `"${w.word}" (${w.pos}) means…`, [w.meaning, ...others.map((o) => o.meaning)], 0, `${w.word} = ${w.meaning} (${w.bangla}). Example: ${w.example}`, 'vq', 0);
    if (kind === 'bangla') return mcq(id, 'vocabulary', `${w.bangla} — which English word?`, [w.word, ...others.map((o) => o.word)], 0, `${w.word}: ${w.meaning}. Example: ${w.example}`, 'vq', 0);
    if (kind === 'synonym') return mcq(id, 'vocabulary', `Which word is closest in meaning to "${w.word}"?`, [w.synonyms[0], ...others.map((o) => o.word).filter((x) => x !== w.synonyms[0])].slice(0, 4), 0, `${w.word} ≈ ${w.synonyms.join(', ')}`, 'vq', 0);
    const gap = w.example.replace(new RegExp(w.word, 'i'), '___');
    return gap === w.example ? mcq(id, 'vocabulary', `"${w.word}" means…`, [w.meaning, ...others.map((o) => o.meaning)], 0, w.example, 'vq', 0)
      : { id, skill: 'vocabulary', kind: 'type', prompt: gap, options: [], answer: 0, accepted: [w.word], explanation: `${w.word}: ${w.meaning} (${w.bangla})`, tag: 'vq', context: `${w.bangla} · ${w.meaning}` };
  });
}

function Flashcards({ words }: { words: Word[] }) {
  const { t, state, review } = useStore(); const [flip, setFlip] = useState(false); const [onlyDue, setOnlyDue] = useState(true); const [n, setN] = useState(0);
  const deck = useMemo(() => words.filter((w) => !onlyDue || isDue(state, w.id)).slice(0, 20), [words, onlyDue]); // eslint-disable-line react-hooks/exhaustive-deps
  const w = deck[n];
  return (
    <div className="space-y-3">
      <label className="flex items-center gap-2 font-bold"><input type="checkbox" className="h-5 w-5" checked={onlyDue} onChange={(e) => { setOnlyDue(e.target.checked); setN(0); setFlip(false); }} />{t('Only cards due today', 'শুধু আজকের কার্ড')}</label>
      {!w ? <div className="card text-center"><p className="text-4xl">🎉</p><p className="font-extrabold">{t('No more cards for now. Come back tomorrow, or untick the box to practise more.', 'আপাতত আর কার্ড নেই। কাল আসো, বা আরও অনুশীলনে টিক সরাও।')}</p></div> : (
        <div className="card mx-auto max-w-xl space-y-3 text-center">
          <p className="text-sm font-bold text-mute">{n + 1} / {deck.length} · {t('box', 'বাক্স')} {state.srs[w.id]?.box ?? 0}</p>
          <p className="text-4xl font-extrabold">{w.word} <span className="text-lg text-mute">({w.pos})</span></p><Speak text={w.word} compact label={w.word} />
          {flip ? <div className="space-y-1 rounded-2xl bg-indigo-soft p-3 text-left"><p className="font-bold">{w.meaning}</p><p lang="bn" className="text-xl font-extrabold">{w.bangla}</p><p className="font-semibold italic">“{w.example}”</p>{w.synonyms.length > 0 && <p className="text-sm font-bold text-mute">≈ {w.synonyms.join(', ')}</p>}</div> : <button type="button" className="btn btn-soft" onClick={() => setFlip(true)}>{t('Show meaning', 'অর্থ দেখাও')}</button>}
          {flip && <div className="flex justify-center gap-3"><button type="button" className="btn btn-soft" onClick={() => { review(w.id, false); setFlip(false); setN(n + 1); }}>😕 {t('Not yet', 'এখনো না')}</button><button type="button" className="btn btn-primary" onClick={() => { review(w.id, true); setFlip(false); setN(n + 1); }}>😀 {t('I knew it', 'জানতাম')}</button></div>}
        </div>)}
    </div>
  );
}

export default function Vocabulary() {
  const { t } = useStore(); const [sp, setSp] = useSearchParams(); const tab = sp.get('tab') ?? 'list';
  const [lv, setLv] = useState<Level | 'all'>('all'); const [topic, setTopic] = useState('all'); const [q, setQ] = useState(''); const [more, setMore] = useState(1); const [qk, setQk] = useState<'meaning' | 'bangla' | 'gap' | 'synonym'>('meaning'); const [seed, setSeed] = useState(1);
  const list = useMemo(() => VOCAB.filter((w) => (lv === 'all' || w.level === lv) && (topic === 'all' || w.topic === topic) && (!q || w.word.includes(q.toLowerCase()) || w.bangla.includes(q))), [lv, topic, q]);
  const tabs = [['list', t('Word list', 'শব্দ তালিকা')], ['cards', t('Flashcards', 'ফ্ল্যাশকার্ড')], ['quiz', t('Quiz', 'কুইজ')]];
  return (
    <div className="space-y-5">
      <PageTitle title={t('Vocabulary', 'শব্দভান্ডার')} sub={t(`${VOCAB.length} words from A1 to C1 with Bangla meanings, examples and synonyms. Flashcards use spaced repetition: right answers come back later, wrong ones tomorrow.`, `A1 থেকে C1 পর্যন্ত ${VOCAB.length}টি শব্দ, বাংলা অর্থ, উদাহরণ ও সমার্থক শব্দসহ। ফ্ল্যাশকার্ডে spaced repetition: সঠিক উত্তরের কার্ড পরে আসে, ভুলগুলো কালই আসে।`)} />
      <div className="flex flex-wrap gap-2" role="tablist">{tabs.map(([id, l]) => <button key={id} role="tab" aria-selected={tab === id} type="button" className={cn('btn min-h-11', tab === id ? 'btn-primary' : 'btn-soft')} onClick={() => setSp({ tab: id })}>{l}</button>)}</div>
      <LevelFilter value={lv} onChange={(l) => { setLv(l); setMore(1); }} />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm font-extrabold">{t('Topic', 'বিষয়')}<select value={topic} onChange={(e) => { setTopic(e.target.value); setMore(1); }} className="mt-1 w-full rounded-2xl border-2 border-line bg-white px-3 py-2 text-lg">{TOPICS.map((x) => <option key={x}>{x}</option>)}</select></label>
        {tab === 'list' && <label className="block text-sm font-extrabold">{t('Search (English or Bangla)', 'খোঁজো (ইংরেজি বা বাংলা)')}<input value={q} onChange={(e) => { setQ(e.target.value); setMore(1); }} className="mt-1 w-full rounded-2xl border-2 border-line bg-white px-3 py-2 text-lg" /></label>}
      </div>
      <p aria-live="polite" className="font-bold">{list.length} {t('words', 'টি শব্দ')}</p>
      {tab === 'list' && <><div className="grid gap-3 md:grid-cols-2">{list.slice(0, 24 * more).map((w) => <article key={w.id} className="card space-y-1 !p-4"><div className="flex flex-wrap items-center gap-2"><h2 className="text-2xl">{w.word}</h2><span className="text-sm font-bold text-mute">{w.pos}</span><LevelBadge level={w.level} /><span className="chip">{w.topic}</span></div><p className="font-bold">{w.meaning}</p><p lang="bn" className="text-lg font-extrabold text-indigo">{w.bangla}</p><p className="font-semibold italic text-mute">“{w.example}”</p>{w.synonyms.length > 0 && <p className="text-sm font-bold">≈ {w.synonyms.join(', ')}</p>}<Speak text={`${w.word}. ${w.example}`} compact label={w.word} /></article>)}</div>{list.length > 24 * more && <button type="button" className="btn btn-primary" onClick={() => setMore(more + 1)}>{t('Show more', 'আরও দেখাও')}</button>}</>}
      {tab === 'cards' && <Flashcards key={`${lv}${topic}`} words={list} />}
      {tab === 'quiz' && (list.length < 8 ? <p className="font-semibold text-mute">{t('Choose a wider filter: a quiz needs at least 8 words.', 'ফিল্টার বড় করো: কুইজের জন্য অন্তত ৮টি শব্দ লাগে।')}</p> : <div className="space-y-3"><div className="flex flex-wrap gap-2">{([['meaning', 'Word → meaning', 'শব্দ → অর্থ'], ['bangla', 'Bangla → word', 'বাংলা → শব্দ'], ['gap', 'Fill the gap', 'ফাঁকা পূরণ'], ['synonym', 'Synonyms', 'সমার্থক']] as const).map(([k, en, bn]) => <button key={k} type="button" aria-pressed={qk === k} className={cn('btn min-h-11', qk === k ? 'btn-primary' : 'btn-soft')} onClick={() => { setQk(k); setSeed(seed + 1); }}>{t(en, bn)}</button>)}</div><Quiz key={`${qk}${seed}${lv}${topic}`} questions={makeQuiz(list, qk, seed)} actions={() => <button type="button" className="btn btn-orange" onClick={() => setSeed(seed + 1)}>{t('New quiz', 'নতুন কুইজ')}</button>} /></div>)}
      <SyntheticNote />
    </div>
  );
}
