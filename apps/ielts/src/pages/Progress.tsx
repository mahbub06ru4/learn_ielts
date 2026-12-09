import { useRef, useState } from 'react';
import { Download, Printer, Upload } from 'lucide-react';
import { useStore } from '@/lib/store';
import { SKILLS } from '@/content/types';
import { accuracy, bandEstimate, exportJson, overallBand, parseImport, streak, today } from '@/engines/progress';
import { CATALOG } from '@/content/catalog';
import { cn } from '@/lib/utils';

export default function Progress() {
  const { t, state, replaceState } = useStore(); const file = useRef<HTMLInputElement>(null); const [msg, setMsg] = useState('');
  const dl = () => { const b = new Blob([exportJson(state)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `skilldev-ielts-progress-${today()}.json`; a.click(); URL.revokeObjectURL(a.href); };
  const imp = async (f: File) => { const r = parseImport(await f.text()); if (r.error) setMsg(r.error); else { replaceState(r.state!); setMsg(t('Progress imported.', 'অগ্রগতি import হয়েছে।')); } };
  const done = CATALOG.filter((i) => i.key in state.best); const ob = overallBand(state);
  const last30 = Array.from({ length: 30 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (29 - i)); return today(d); });
  const rat = (k: 'speaking' | 'writing') => { const r = state.ratings.filter((x) => x.kind === k).slice(-5); return r.length ? (r.reduce((a, x) => a + x.avg, 0) / r.length) : null; };
  return (
    <div className="space-y-5">
      <div className="no-print flex flex-wrap items-center gap-3"><h1 className="mr-auto text-3xl">{t('Progress report', 'অগ্রগতির রিপোর্ট')}</h1><button type="button" className="btn btn-primary" onClick={() => window.print()}><Printer className="h-5 w-5" aria-hidden />{t('Print', 'প্রিন্ট')}</button><button type="button" className="btn btn-soft" onClick={dl}><Download className="h-5 w-5" aria-hidden />{t('Export JSON', 'JSON export')}</button><button type="button" className="btn btn-soft" onClick={() => file.current?.click()}><Upload className="h-5 w-5" aria-hidden />{t('Import', 'Import')}</button><input ref={file} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void imp(f); e.target.value = ''; }} /></div>
      {msg && <p role="status" className="rounded-2xl bg-sky-soft p-3 font-bold text-sky">{msg}</p>}
      <p className="hidden print:block">SkillDev IELTS &amp; Spoken English — {t('Progress report', 'অগ্রগতির রিপোর্ট')} — {today()}</p>
      <section className="grid gap-3 sm:grid-cols-4">{[[`${done.length} / ${CATALOG.length}`, t('Lessons done', 'পাঠ শেষ')], [String(streak(state)), t('Day streak', 'দিনের ধারা')], [ob ? ob.toFixed(1) : '—', t('Practice band', 'Practice band')], [String(state.mocks.length), t('Mock tests', 'Mock টেস্ট')]].map(([n, l]) => <div key={l} className="card !p-4 text-center"><p className="text-3xl font-extrabold text-indigo">{n}</p><p className="text-sm font-bold text-mute">{l}</p></div>)}</section>
      <section className="card space-y-2"><h2 className="text-xl">{t('Skills', 'দক্ষতা')}</h2><div className="overflow-x-auto"><table className="w-full text-left text-sm font-semibold"><thead><tr className="border-b-2 border-line"><th className="py-2">Skill</th><th>{t('Recent accuracy', 'সাম্প্রতিক সঠিকতা')}</th><th>{t('Practice band', 'Practice band')}</th><th>{t('Self-rating (last 5)', 'নিজের রেটিং (শেষ ৫টি)')}</th></tr></thead><tbody>{SKILLS.map((s) => { const a = accuracy(state, s.id); const r = s.id === 'speaking' || s.id === 'writing' ? rat(s.id) : null; return <tr key={s.id} className="border-b border-line"><td className="py-2 font-extrabold">{s.emoji} {t(s.en, s.bn)}</td><td className={cn(a !== null && a < 0.6 && 'text-orange')}>{a === null ? t('need 10 answers', '১০টি উত্তর লাগবে') : `${Math.round(a * 100)}%`}</td><td>{bandEstimate(state, s.id)?.toFixed(1) ?? '—'}</td><td>{r ? r.toFixed(1) : '—'}</td></tr>; })}</tbody></table></div>
        <p className="text-xs font-semibold text-mute">{t('All bands are practice estimates. Accuracy is over your last 30 answers per skill; self-ratings are your own. Neither is an official IELTS band.', 'সব band practice অনুমান। সঠিকতা প্রতি দক্ষতায় শেষ ৩০টি উত্তরের; নিজের রেটিং তোমার নিজের। কোনোটিই অফিসিয়াল IELTS band নয়।')}</p></section>
      <section className="card space-y-2"><h2 className="text-xl">{t('Completed lessons', 'শেষ করা পাঠ')}</h2>{done.length ? <ul className="grid gap-1 text-sm font-semibold sm:grid-cols-2">{done.map((i) => <li key={i.key}>{i.title} — {state.best[i.key]}%</li>)}</ul> : <p className="font-semibold text-mute">{t('None yet.', 'এখনো নেই।')}</p>}</section>
      <section className="card space-y-2"><h2 className="text-xl">{t('Mock tests', 'Mock টেস্ট')}</h2>{state.mocks.length ? <ul className="font-semibold">{state.mocks.slice().reverse().map((m) => <li key={m.at}>{new Date(m.at).toLocaleDateString()} — {m.band.toFixed(1)} ({m.detail})</li>)}</ul> : <p className="font-semibold text-mute">{t('No mock tests yet.', 'এখনো কোনো mock টেস্ট নেই।')}</p>}</section>
      <section className="card space-y-2"><h2 className="text-xl">{t('Practice in the last 30 days', 'গত ৩০ দিনের অনুশীলন')}</h2><div className="flex flex-wrap gap-1" role="img" aria-label={`${last30.filter((d) => state.dates.includes(d)).length} / 30`}>{last30.map((d) => <span key={d} title={d} className={cn('h-5 w-5 rounded', state.dates.includes(d) ? 'bg-good' : 'bg-line')} />)}</div></section>
    </div>
  );
}
