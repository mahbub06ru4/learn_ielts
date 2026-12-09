import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GRAMMAR, VOCAB, LEVELS, LEVEL_INFO, type Level, type Question } from '@/content';
import { mcq } from '@/content/parse';
import { Quiz, type QuizResult } from '@/components/Quiz';
import { useStore } from '@/lib/store';
import { PageTitle } from '@/components/ui';

function buildPlacement(): { q: Question; level: Level }[] {
  const out: { q: Question; level: Level }[] = [];
  for (const lv of LEVELS) {
    const qs = GRAMMAR.filter((g) => g.level === lv).flatMap((g) => g.questions.filter((q) => q.kind === 'mcq'));
    for (let i = 0; i < 3 && qs.length; i++) out.push({ q: qs[(i * 7 + lv.length) % qs.length], level: lv });
    const words = VOCAB.filter((w) => w.level === lv); const others = VOCAB.filter((w) => w.level !== lv);
    for (let i = 0; i < 2 && words.length > 3; i++) {
      const w = words[(i * 5 + 1) % words.length]; const wrong = [others[(i * 11 + 3) % others.length], others[(i * 13 + 7) % others.length], others[(i * 17 + 2) % others.length]].map((x) => x.meaning);
      out.push({ q: mcq(`pl_${lv}_${i}`, 'vocabulary', `What does "${w.word}" mean?`, [w.meaning, ...new Set(wrong.filter((x) => x !== w.meaning))].slice(0, 4), 0, `${w.word}: ${w.meaning} (${w.bangla})`, 'placement', 0), level: lv });
    }
  }
  return out;
}
/** The highest level where the learner got at least 60% of that level's questions, provided lower levels were also passed. */
export function placeLevel(items: { level: Level }[], ok: boolean[]): Level {
  let best: Level = 'A1';
  for (const lv of LEVELS) { const idx = items.map((x, i) => (x.level === lv ? i : -1)).filter((i) => i >= 0); const right = idx.filter((i) => ok[i]).length; if (idx.length && right / idx.length >= 0.6) best = lv; else break; }
  return best;
}

export default function Start() {
  const { t, setLevel } = useStore(); const nav = useNavigate();
  const items = useMemo(buildPlacement, []); const [res, setRes] = useState<{ level: Level } | null>(null);
  const finish = (r: QuizResult) => { const wrongIds = new Set(r.wrong.map((w) => w.id)); setRes({ level: placeLevel(items, items.map((x) => !wrongIds.has(x.q.id))) }); };
  return (
    <div className="space-y-5">
      <PageTitle title={t('Find my level', 'আমার স্তর জানো')} sub={t(`${items.length} questions from A1 to C1. There is no pass or fail and no time limit. If you do not know an answer, choose your best guess.`, `A1 থেকে C1 পর্যন্ত ${items.length}টি প্রশ্ন। পাস-ফেল নেই, সময়সীমা নেই। উত্তর না জানলে সবচেয়ে ভালো অনুমানটি বাছো।`)} />
      <Quiz questions={items.map((x) => x.q)} onFinish={finish} actions={() => res && (
        <div className="w-full space-y-3"><div className="card bg-good-soft/50"><h3 className="text-xl">{t('Suggested level', 'পরামর্শ করা স্তর')}: {res.level} — {t(LEVEL_INFO[res.level].title, LEVEL_INFO[res.level].bn)}</h3><p className="font-semibold">{t(`Roughly ${LEVEL_INFO[res.level].band} for IELTS. This is a short check, not a test result.`, `IELTS-এ প্রায় ${LEVEL_INFO[res.level].band}। এটা ছোট একটা যাচাই, পরীক্ষার ফল নয়।`)}</p></div>
          <div className="flex flex-wrap justify-center gap-3"><button type="button" className="btn btn-orange" onClick={() => { setLevel(res.level); nav('/plan'); }}>{t('Use this level and get a plan', 'এই স্তর নিয়ে প্ল্যান নাও')}</button><Link to="/dashboard" className="btn btn-soft" onClick={() => setLevel(res.level)}>{t('Save level only', 'শুধু স্তর সংরক্ষণ করো')}</Link></div></div>)} />
    </div>
  );
}
