import { useEffect, useRef, useState } from 'react';
import { Mic, Square } from 'lucide-react';
import { useStore } from '@/lib/store';

/** Records the learner with MediaRecorder for self-listening. The clip stays in this page's memory only: never uploaded or saved. */
export function RecordPanel() {
  const { t } = useStore(); const [state, setState] = useState<'idle' | 'rec' | 'done'>('idle'); const [url, setUrl] = useState<string | null>(null); const [err, setErr] = useState(''); const rec = useRef<MediaRecorder | null>(null); const chunks = useRef<Blob[]>([]);
  const supported = typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); rec.current?.stream.getTracks().forEach((x) => x.stop()); }, [url]);
  if (!supported) return <p className="rounded-2xl bg-sun-soft p-3 text-sm font-bold text-sun">{t('Recording is not available in this browser. Say your answer aloud and compare it with the model answer.', 'এই browser-এ রেকর্ডিং চলে না। উত্তরটা জোরে বলো এবং নমুনা উত্তরের সাথে মিলিয়ে দেখো।')}</p>;
  const start = async () => {
    setErr('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true }); const r = new MediaRecorder(stream); chunks.current = [];
      r.ondataavailable = (e) => chunks.current.push(e.data);
      r.onstop = () => { stream.getTracks().forEach((x) => x.stop()); if (url) URL.revokeObjectURL(url); setUrl(URL.createObjectURL(new Blob(chunks.current, { type: r.mimeType }))); setState('done'); };
      r.start(); rec.current = r; setState('rec');
    } catch { setErr(t('The microphone was blocked or not found. Allow it in the browser, or skip recording.', 'Microphone বন্ধ বা পাওয়া যায়নি। browser-এ অনুমতি দাও, নইলে রেকর্ডিং বাদ দাও।')); }
  };
  return (
    <div className="space-y-2 rounded-2xl border-2 border-line bg-white p-3">
      <p className="text-xs font-semibold text-mute">🔒 {t('Your voice is recorded only in this page so you can listen back. It is not saved or uploaded, and disappears when you leave.', 'তোমার কণ্ঠ শুধু এই পাতায় রেকর্ড হয় যাতে নিজে শুনতে পারো। এটা সংরক্ষণ বা আপলোড হয় না, পাতা ছাড়লেই মুছে যায়।')}</p>
      <div className="flex flex-wrap items-center gap-2">
        {state !== 'rec' ? <button type="button" className="btn btn-orange min-h-11" onClick={start}><Mic className="h-5 w-5" aria-hidden />{state === 'done' ? t('Record again', 'আবার রেকর্ড') : t('Record myself', 'নিজেকে রেকর্ড করো')}</button> : <button type="button" className="btn btn-primary min-h-11" onClick={() => rec.current?.stop()}><Square className="h-5 w-5" aria-hidden />{t('Stop', 'থামাও')}</button>}
        {state === 'rec' && <span role="status" className="font-extrabold text-bad">● {t('Recording…', 'রেকর্ড হচ্ছে…')}</span>}
        {url && state === 'done' && <audio controls src={url} className="h-11" />}
      </div>
      {err && <p role="alert" className="text-sm font-bold text-bad">{err}</p>}
    </div>
  );
}
