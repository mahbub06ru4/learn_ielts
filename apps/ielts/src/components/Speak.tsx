import { useState } from 'react';
import { Turtle, Volume2 } from 'lucide-react';
import { sourceOf, speak, useVoices } from '@/engines/speech';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';

/** Listen / Slow buttons. Always honest: it says when the voice is synthetic or missing. */
export function Speak({ text, label, compact, className, slot = 0 }: { text: string; label?: string; compact?: boolean; className?: string; slot?: number }) {
  const { prefs, t } = useStore(); const v = useVoices(prefs.accent); const [note, setNote] = useState('');
  const go = (slow: boolean) => { const src = sourceOf(text, slot, prefs.accent); const ok = speak(text, { accent: prefs.accent, slot, rate: slow ? Math.max(0.5, prefs.rate - 0.35) : prefs.rate }); setNote(ok ? (src === 'clip' || v.gb || prefs.accent === 'american' ? '' : t('Using another English voice (no British voice on this device).', 'এই ডিভাইসে British voice নেই; অন্য ইংরেজি voice ব্যবহার হচ্ছে।')) : t('No English voice found on this device, so nothing can be played.', 'এই ডিভাইসে ইংরেজি voice পাওয়া যায়নি, তাই বাজানো যাচ্ছে না।')); };
  return (
    <span className={cn('inline-flex flex-wrap items-center gap-2', className)}>
      <button type="button" className="btn btn-primary min-h-11 px-3" onClick={() => go(false)} aria-label={`${t('Listen', 'শোনো')}${label ? `: ${label}` : ''}`}><Volume2 className="h-5 w-5" aria-hidden />{!compact && t('Listen', 'শোনো')}</button>
      <button type="button" className="btn btn-soft min-h-11 px-3" onClick={() => go(true)} aria-label={`${t('Slow', 'ধীরে')}${label ? `: ${label}` : ''}`}><Turtle className="h-5 w-5" aria-hidden />{!compact && t('Slow', 'ধীরে')}</button>
      {note && <span role="status" className="text-sm font-bold text-orange">{note}</span>}
    </span>
  );
}
export const SyntheticNote = () => { const { t } = useStore(); return <p className="text-xs font-semibold text-mute">🔊 {t('Audio is a synthetic British English voice (pre-rendered files, or your device\'s voice where a file is missing), not a recording of a native speaker. Use it as a guide, and practise with real recordings too.', 'Audio হলো synthetic British ইংরেজি voice (তৈরি করা ফাইল, ফাইল না থাকলে তোমার ডিভাইসের voice), native speaker-এর রেকর্ডিং নয়। এটাকে নির্দেশনা হিসেবে ব্যবহার করো এবং আসল রেকর্ডিংয়েও অনুশীলন করো।')}</p>; };
