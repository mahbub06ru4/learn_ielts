import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { correctText, isCorrect, SKILLS, type Question } from '@/content/types';
import { Speak } from '@/components/Speak';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';

export interface QuizResult { correct: number; total: number; wrong: Question[]; percent: number }
interface Props { questions: Question[]; title?: string; onFinish?: (r: QuizResult) => void; showExplain?: boolean; exam?: boolean; actions?: (r: QuizResult) => React.ReactNode }

/** One question at a time with instant feedback and explanations. exam=true hides feedback until the end. */
export function Quiz({ questions, onFinish, exam, actions }: Props) {
  const { t, answer } = useStore();
  const [i, setI] = useState(0); const [picked, setPicked] = useState<number | string | null>(null); const [built, setBuilt] = useState<string[]>([]); const [typed, setTyped] = useState('');
  const [log, setLog] = useState<(boolean | null)[]>(() => questions.map(() => null)); const [given, setGiven] = useState<(number | string | null)[]>(() => questions.map(() => null));
  const done = i >= questions.length; const q = questions[i]; const finished = useRef(false);
  const result = useMemo<QuizResult>(() => { const wrong = questions.filter((_, k) => log[k] === false); const correct = log.filter((x) => x === true).length; return { correct, total: questions.length, wrong, percent: questions.length ? Math.round((correct / questions.length) * 100) : 0 }; }, [log, questions]);
  useEffect(() => { if (done && !finished.current) { finished.current = true; onFinish?.(result); } }, [done, result, onFinish]);
  if (!questions.length) return <p className="font-semibold text-mute">{t('No questions here yet.', 'এখানে এখনো প্রশ্ন নেই।')}</p>;
  if (done) {
    return (
      <section className="card space-y-4 text-center" aria-live="polite">
        <p className="text-5xl" aria-hidden>{result.percent >= 80 ? '🏆' : result.percent >= 50 ? '👍' : '💪'}</p>
        <h2 className="text-3xl">{result.correct} / {result.total} ({result.percent}%)</h2>
        <p className="font-semibold text-mute">{result.percent >= 80 ? t('Excellent work.', 'চমৎকার!') : result.percent >= 50 ? t('Good. Review the ones you missed.', 'ভালো। যেগুলো ভুল হয়েছে সেগুলো আবার দেখো।') : t('Keep practising. Read the explanations and try again.', 'অনুশীলন চালিয়ে যাও। ব্যাখ্যাগুলো পড়ে আবার চেষ্টা করো।')}</p>
        {result.wrong.length > 0 && <div className="mx-auto max-w-2xl space-y-2 text-left"><h3 className="text-lg">{t('Review your mistakes', 'ভুলগুলো দেখো')}</h3>{result.wrong.map((w) => <div key={w.id} className="rounded-2xl border-2 border-line bg-white p-3"><p className="font-bold">{w.prompt}</p><p className="text-good font-bold">✓ {correctText(w)}</p>{w.explanation && <p className="text-sm font-semibold text-mute">{w.explanation}</p>}</div>)}</div>}
        <div className="flex flex-wrap justify-center gap-3">{actions?.(result)}</div>
      </section>
    );
  }
  const answered = log[i] !== null; const showFb = answered && !exam;
  const submit = (g: number | string) => {
    if (answered) return; const ok = isCorrect(q, g); setGiven((a) => a.map((x, k) => (k === i ? g : x))); setLog((l) => l.map((x, k) => (k === i ? ok : x))); setPicked(g); answer(q.skill, ok, q);
  };
  const next = () => { setI(i + 1); setPicked(null); setBuilt([]); setTyped(''); };
  const sk = SKILLS.find((s) => s.id === q.skill);
  return (
    <section className="card space-y-4" aria-live="polite">
      <div className="flex items-center justify-between text-sm font-bold text-mute"><span>{sk?.emoji} {i + 1} / {questions.length}</span><span className="h-2 w-40 overflow-hidden rounded-full bg-line" aria-hidden><span className="block h-full bg-indigo" style={{ width: `${(i / questions.length) * 100}%` }} /></span></div>
      {q.context && <p className="rounded-2xl bg-sun-soft p-3 font-semibold">{q.context}</p>}
      <h2 className="text-xl leading-snug">{q.prompt}</h2>
      {q.speak && <Speak text={q.speak} />}
      {(q.kind === 'mcq' || q.kind === 'tfng' || q.kind === 'ynng') && (
        <div className={cn('grid gap-2', q.kind === 'mcq' ? 'sm:grid-cols-2' : 'sm:grid-cols-3')}>
          {q.options.map((o, k) => { const chosen = picked === k; const right = showFb && k === q.answer; const wrong = showFb && chosen && k !== q.answer;
            return <button key={k} type="button" disabled={answered} onClick={() => submit(k)} aria-pressed={chosen} className={cn('min-h-12 rounded-2xl border-2 px-4 py-3 text-left text-lg font-bold transition', right ? 'border-good bg-good-soft' : wrong ? 'border-bad bg-bad-soft' : chosen ? 'border-indigo bg-indigo-soft' : 'border-line bg-white hover:bg-indigo-soft')}>{o}{right && <Check className="ml-2 inline h-5 w-5 text-good" aria-label={t('correct', 'সঠিক')} />}{wrong && <X className="ml-2 inline h-5 w-5 text-bad" aria-label={t('wrong', 'ভুল')} />}</button>; })}
        </div>)}
      {q.kind === 'type' && (
        <form onSubmit={(e) => { e.preventDefault(); if (typed.trim()) submit(typed); }} className="flex flex-wrap gap-2">
          <input value={typed} onChange={(e) => setTyped(e.target.value)} disabled={answered} autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-label={t('Your answer', 'তোমার উত্তর')} className="min-h-12 flex-1 rounded-2xl border-2 border-line bg-white px-4 text-lg font-bold" />
          <button type="submit" className="btn btn-primary" disabled={answered || !typed.trim()}>{t('Check', 'যাচাই')}</button>
        </form>)}
      {q.kind === 'order' && (
        <div className="space-y-3">
          <p className="min-h-14 rounded-2xl border-2 border-dashed border-line bg-paper p-2 text-lg font-bold" aria-label={t('Your sentence', 'তোমার বাক্য')}>{built.map((k) => <button key={k} type="button" disabled={answered} onClick={() => setBuilt(built.filter((x) => x !== k))} className="m-1 rounded-xl bg-indigo-soft px-3 py-1">{q.options[Number(k)]}</button>)}</p>
          <p>{q.options.map((w, k) => (built.includes(String(k)) ? null : <button key={k} type="button" disabled={answered} onClick={() => setBuilt([...built, String(k)])} className="m-1 rounded-xl border-2 border-line bg-white px-3 py-2 text-lg font-bold hover:bg-indigo-soft">{w}</button>))}</p>
          <button type="button" className="btn btn-primary" disabled={answered || built.length !== q.options.length} onClick={() => submit(built.map((k) => q.options[Number(k)]).join(' '))}>{t('Check', 'যাচাই')}</button>
        </div>)}
      {showFb && <div role="status" className={cn('rounded-2xl p-3 font-bold', log[i] ? 'bg-good-soft text-good' : 'bg-bad-soft text-bad')}>{log[i] ? t('Correct!', 'সঠিক!') : `${t('Answer', 'উত্তর')}: ${correctText(q)}`}{q.explanation && <p className="mt-1 text-sm font-semibold text-ink">{q.explanation}</p>}</div>}
      {answered && <button type="button" className="btn btn-orange" onClick={next} autoFocus>{i + 1 === questions.length ? t('See result', 'ফল দেখো') : t('Next', 'পরেরটা')} →</button>}
      <span className="sr-only">{String(given[i])}</span>
    </section>
  );
}
