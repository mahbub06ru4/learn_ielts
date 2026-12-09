import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Quiz } from '@/components/Quiz';
import { PageTitle } from '@/components/ui';
import { labQuestions, spellingDictation } from '@/engines/lab';
import type { LabItem } from '@/engines/pools';
import { useStore } from '@/lib/store';

const MODES: { k: LabItem['kind'] | 'spelling'; en: string; bn: string; icon: string; tip: string; tipBn: string }[] = [
  { k: 'number', en: 'Numbers', bn: 'সংখ্যা', icon: '🔢', tip: 'Watch -teen and -ty: 13 / 30, 15 / 50. In IELTS, write digits.', tipBn: '-teen আর -ty-তে সাবধান: 13 / 30, 15 / 50। IELTS-এ অঙ্কে লেখো।' },
  { k: 'phone', en: 'Phone numbers', bn: 'ফোন নম্বর', icon: '📞', tip: 'Digits come one by one. "Double five" means 55.', tipBn: 'অঙ্ক একটা একটা করে বলে। "Double five" মানে 55।' },
  { k: 'name', en: 'Spelling names', bn: 'নামের বানান', icon: '🔤', tip: 'Learn the English letter names: A (ay), E (ee), G (jee), I (eye), J (jay).', tipBn: 'ইংরেজি অক্ষরের নাম শেখো: A (এই), E (ঈ), G (জি), I (আই), J (জেই)।' },
  { k: 'date', en: 'Dates', bn: 'তারিখ', icon: '📅', tip: 'Ordinals: first, second, third… Write 5 May or 5th May.', tipBn: 'Ordinal: first, second, third… 5 May বা 5th May লেখো।' },
  { k: 'price', en: 'Prices', bn: 'দাম', icon: '💵', tip: 'Listen for the unit as well as the amount.', tipBn: 'পরিমাণের সাথে এককও শোনো।' },
  { k: 'time', en: 'Times', bn: 'সময়', icon: '🕘', tip: 'Quarter past = :15, half past = :30, quarter to = :45 of the previous hour.', tipBn: 'Quarter past = :15, half past = :30, quarter to = আগের ঘণ্টার :45।' },
  { k: 'spelling', en: 'Word spelling', bn: 'শব্দের বানান', icon: '✏️', tip: 'A wrong spelling loses the mark in Listening and Reading answers.', tipBn: 'Listening ও Reading-এ বানান ভুল হলে নম্বর কাটা যায়।' },
];

export default function Lab() {
  const { t } = useStore(); const [m, setM] = useState<string | null>(null); const [round, setRound] = useState(0); const mode = MODES.find((x) => x.k === m);
  const qs = useMemo(() => (!mode ? [] : mode.k === 'spelling' ? spellingDictation(round * 31 + 5, 10) : labQuestions(mode.k, round * 17 + 3, 10)), [mode, round]);
  if (mode) return (<div className="space-y-4"><button type="button" className="btn btn-soft min-h-11" onClick={() => setM(null)}>← {t('Listening lab', 'Listening ল্যাব')}</button><PageTitle title={`${mode.icon} ${t(mode.en, mode.bn)}`} sub={t(mode.tip, mode.tipBn)} /><Quiz key={`${mode.k}${round}`} questions={qs} actions={() => <button type="button" className="btn btn-orange" onClick={() => setRound(round + 1)}>{t('Another 10', 'আরও ১০টি')}</button>} /></div>);
  return (
    <div className="space-y-5"><PageTitle title={t('Listening lab', 'Listening ল্যাব')} sub={t('Short drills for the small things that cost marks: numbers, spelling, dates. Press play, type, check. You can replay as often as you like.', 'যে ছোট জিনিসগুলোতে নম্বর কাটা যায় তার ড্রিল: সংখ্যা, বানান, তারিখ। Play চাপো, লেখো, যাচাই করো। যতবার খুশি আবার শুনতে পারবে।')} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{MODES.map((x) => <button key={x.k} type="button" onClick={() => { setM(x.k); setRound(0); }} className="card space-y-1 text-left hover:bg-indigo-soft"><p className="text-3xl" aria-hidden>{x.icon}</p><h2 className="text-xl">{t(x.en, x.bn)}</h2><p className="text-sm font-semibold text-mute">{t(x.tip, x.tipBn)}</p></button>)}</div>
      <p className="text-sm font-semibold text-mute">{t('Also try: ', 'আরও দেখো: ')}<Link className="font-bold text-indigo underline" to="/listening">{t('Listening practice with Dictation and Shadowing', 'Dictation ও Shadowing সহ Listening অনুশীলন')}</Link></p>
    </div>
  );
}
