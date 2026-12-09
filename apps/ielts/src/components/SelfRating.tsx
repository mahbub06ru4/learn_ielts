import { useState } from 'react';
import { useStore } from '@/lib/store';
import type { Criterion } from '@/engines/bands';

export function SelfRating({ kind, refId, criteria }: { kind: 'speaking' | 'writing'; refId: string; criteria: Criterion[] }) {
  const { t, rate } = useStore(); const [v, setV] = useState<Record<string, number>>(() => Object.fromEntries(criteria.map((c) => [c.key, 6]))); const [saved, setSaved] = useState(false);
  const avg = Object.values(v).reduce((a, b) => a + b, 0) / criteria.length;
  return (
    <section className="card space-y-3" aria-labelledby={`sr-${refId}`}>
      <h3 id={`sr-${refId}`} className="text-xl">{t('Rate yourself honestly', 'নিজেকে সৎভাবে মূল্যায়ন করো')}</h3>
      <p className="text-sm font-semibold text-mute">{t('Compare with the model answer and the descriptors. This is only for tracking. It is not an official score.', 'নমুনা উত্তর ও descriptor-এর সাথে মিলিয়ে দেখো। এটা শুধু নিজের হিসাবের জন্য, অফিসিয়াল স্কোর নয়।')}</p>
      {criteria.map((c) => (
        <div key={c.key}>
          <label className="flex items-center justify-between font-extrabold" htmlFor={`${refId}-${c.key}`}><span>{t(c.en, c.bn)}</span><span className="chip">{v[c.key].toFixed(1)}</span></label>
          <input id={`${refId}-${c.key}`} type="range" min={4} max={9} step={0.5} value={v[c.key]} onChange={(e) => { setSaved(false); setV({ ...v, [c.key]: Number(e.target.value) }); }} className="mt-1 w-full" />
          <p className="text-sm font-semibold text-mute">{c.bands[Math.min(8, Math.max(5, Math.floor(v[c.key])))]}</p>
        </div>))}
      <button type="button" className="btn btn-primary" disabled={saved} onClick={() => { rate({ kind, ref: refId, scores: v, avg: Math.round(avg * 2) / 2 }); setSaved(true); }}>{saved ? `✓ ${t('Saved', 'সংরক্ষিত')}` : `${t('Save rating', 'রেটিং সংরক্ষণ')} (${(Math.round(avg * 2) / 2).toFixed(1)})`}</button>
    </section>
  );
}
