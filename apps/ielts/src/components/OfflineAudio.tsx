import { useState } from 'react';
import manifest from '@/content/audio-manifest.json';
import { useStore } from '@/lib/store';

/** Saves every audio clip into the browser cache so listening works without internet. */
export function OfflineAudio() {
  const { t } = useStore(); const ids = manifest as string[]; const [n, setN] = useState(0); const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  if (!ids.length || typeof caches === 'undefined') return <p className="text-sm font-semibold text-mute">{t('Offline audio is not available in this browser.', 'এই browser-এ offline audio নেই।')}</p>;
  const go = async () => {
    setState('busy'); setN(0);
    try { const c = await caches.open('audio-v1'); let done = 0; const queue = [...ids];
      const worker = async () => { for (let id = queue.shift(); id; id = queue.shift()) { const url = `${import.meta.env.BASE_URL}audio/${id}.m4a`; if (!(await c.match(url))) { const r = await fetch(url); if (r.ok) await c.put(url, r); } done++; if (done % 20 === 0 || done === ids.length) setN(done); } };
      await Promise.all([worker(), worker(), worker()]); setN(ids.length); setState('done');
    } catch { setState('error'); }
  };
  return (<div className="space-y-2"><p className="font-semibold text-mute">{t(`Save all ${ids.length} audio clips (about ${Math.round(ids.length * 0.012)} MB) on this device so Listening, dialogues and Speaking questions work without internet.`, `সব ${ids.length}টি audio (প্রায় ${Math.round(ids.length * 0.012)} MB) এই ডিভাইসে রাখো, যাতে ইন্টারনেট ছাড়াই Listening, dialogue ও Speaking প্রশ্ন শোনা যায়।`)}</p>
    <button type="button" className="btn btn-primary" disabled={state === 'busy'} onClick={go}>{state === 'busy' ? `${n} / ${ids.length}…` : t('Save audio for offline use', 'Offline-এর জন্য audio রাখো')}</button>
    {state === 'done' && <p role="status" className="font-bold text-good">{t('Done. Audio works offline now.', 'হয়েছে। এখন audio offline-এ চলবে।')}</p>}{state === 'error' && <p role="alert" className="font-bold text-bad">{t('Could not save everything. Check your connection and try again.', 'সব রাখা যায়নি। সংযোগ দেখে আবার চেষ্টা করো।')}</p>}</div>);
}
