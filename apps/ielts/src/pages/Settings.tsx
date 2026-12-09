import { useRef, useState } from 'react';
import { useStore } from '@/lib/store';
import { exportJson, parseImport, today } from '@/engines/progress';
import { useVoices } from '@/engines/speech';
import { OfflineAudio } from '@/components/OfflineAudio';

export default function Settings() {
  const { t, prefs, setPrefs, state, replaceState, resetAll } = useStore(); const file = useRef<HTMLInputElement>(null); const [msg, setMsg] = useState(''); const v = useVoices(prefs.accent);
  const Row = ({ children }: { children: React.ReactNode }) => <div className="card space-y-2 !p-4">{children}</div>;
  const dl = () => { const b = new Blob([exportJson(state)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `skilldev-ielts-progress-${today()}.json`; a.click(); URL.revokeObjectURL(a.href); };
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-3xl">{t('Settings', 'সেটিংস')}</h1>
      <Row><h2 className="text-xl">{t('Offline use', 'Offline ব্যবহার')}</h2><OfflineAudio /></Row>
      <Row><label className="block font-extrabold">{t('Interface language', 'ইন্টারফেসের ভাষা')}<select className="mt-1 block w-full rounded-2xl border-2 border-line bg-white px-3 py-2" value={prefs.lang} onChange={(e) => setPrefs({ lang: e.target.value as 'bn' | 'en' })}><option value="bn">বাংলা + English</option><option value="en">English</option></select></label></Row>
      <Row><label className="block font-extrabold">{t('English accent', 'ইংরেজি accent')}<select className="mt-1 block w-full rounded-2xl border-2 border-line bg-white px-3 py-2" value={prefs.accent} onChange={(e) => setPrefs({ accent: e.target.value as 'british' | 'american' })}><option value="british">British English (default)</option><option value="american">American English</option></select></label>
        <p className="text-sm font-semibold text-mute">{v.ok ? (v.gb || prefs.accent === 'american' ? t('A matching synthetic voice was found on this device.', 'এই ডিভাইসে মিলে যাওয়া synthetic voice পাওয়া গেছে।') : t('No British voice found; another English synthetic voice will be used.', 'British voice নেই; অন্য ইংরেজি synthetic voice ব্যবহার হবে।')) : t('No English voice was found on this device. Listen buttons will say so.', 'এই ডিভাইসে কোনো ইংরেজি voice পাওয়া যায়নি। Listen বোতাম তা জানিয়ে দেবে।')}</p></Row>
      <Row><label className="block font-extrabold">{t('Speaking speed', 'বলার গতি')}: {prefs.rate.toFixed(2)}<input type="range" min="0.5" max="1.2" step="0.05" value={prefs.rate} onChange={(e) => setPrefs({ rate: Number(e.target.value) })} className="mt-1 block w-full" /></label></Row>
      {([['largeText', 'Large text', 'বড় লেখা'], ['reduceMotion', 'Reduce motion', 'কম অ্যানিমেশন']] as const).map(([k, en, bn]) => <Row key={k}><label className="flex min-h-11 cursor-pointer items-center gap-3 font-extrabold"><input type="checkbox" className="h-6 w-6" checked={prefs[k]} onChange={(e) => setPrefs({ [k]: e.target.checked })} />{t(en, bn)}</label></Row>)}
      <Row><h2 className="text-xl">{t('Your progress and writing drafts', 'তোমার অগ্রগতি ও লেখার খসড়া')}</h2><p className="font-semibold text-mute">{t('Saved only in this browser. Export to keep a copy or move to another device.', 'শুধু এই browser-এ জমা। কপি রাখতে বা অন্য ডিভাইসে নিতে export করো।')}</p>
        <div className="flex flex-wrap gap-2"><button type="button" className="btn btn-soft" onClick={dl}>{t('Export JSON', 'JSON export')}</button><button type="button" className="btn btn-soft" onClick={() => file.current?.click()}>{t('Import JSON', 'JSON import')}</button><button type="button" className="btn btn-soft text-bad" onClick={() => { if (window.confirm(t('Delete all progress and drafts on this device? This cannot be undone.', 'এই ডিভাইসের সব অগ্রগতি ও খসড়া মুছবে? আর ফেরানো যাবে না।'))) { resetAll(); setMsg(t('All progress deleted.', 'সব অগ্রগতি মুছে গেছে।')); } }}>{t('Delete all progress', 'সব অগ্রগতি মুছো')}</button></div>
        <input ref={file} type="file" accept="application/json,.json" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; const r = parseImport(await f.text()); if (r.error) setMsg(r.error); else { replaceState(r.state!); setMsg(t('Progress imported.', 'অগ্রগতি import হয়েছে।')); } }} />{msg && <p role="status" className="font-bold text-sky">{msg}</p>}</Row>
      <Row><h2 className="text-xl">{t('Privacy', 'গোপনীয়তা')}</h2><p className="font-semibold text-mute">{t('No accounts, no tracking. Voice recordings stay in the page and are never uploaded or saved.', 'কোনো অ্যাকাউন্ট নেই, ট্র্যাকিং নেই। কণ্ঠ রেকর্ডিং পাতাতেই থাকে, কখনো আপলোড বা সংরক্ষণ হয় না।')}</p></Row>
    </div>
  );
}
