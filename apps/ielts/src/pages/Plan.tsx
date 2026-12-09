import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LEVELS, type Level } from '@/content/types';
import { buildPlan, type Track } from '@/content/plan';
import { useStore } from '@/lib/store';
import { PageTitle } from '@/components/ui';
import { cn } from '@/lib/utils';

export default function Plan() {
  const { t, state, plan, setLevel } = useStore(); const [sp, setSp] = useSearchParams();
  const track: Track = sp.get('track') === 'spoken' ? 'spoken' : 'ielts'; const [lv, setLv] = useState<Level>(state.level ?? 'B1'); const [open, setOpen] = useState(1);
  const weeks = useMemo(() => buildPlan(track, lv), [track, lv]);
  const all = weeks.flatMap((w) => w.days.flatMap((d) => d.tasks)); const done = all.filter((x) => state.plan[`${track}:${lv}:${x.id}`]).length;
  return (
    <div className="space-y-5">
      <PageTitle title={t('Study plan', 'স্টাডি প্ল্যান')} sub={t('A week-by-week plan built from the lessons on this site. Tick tasks as you finish them. Your ticks are saved in this browser.', 'এই সাইটের পাঠ থেকে তৈরি সপ্তাহভিত্তিক প্ল্যান। কাজ শেষ হলে টিক দাও। টিক শুধু এই browser-এ জমা থাকে।')} />
      <div className="flex flex-wrap gap-3">
        <div className="flex gap-2" role="group" aria-label="Track">{(['spoken', 'ielts'] as const).map((k) => <button key={k} type="button" aria-pressed={track === k} onClick={() => { setSp({ track: k }); setOpen(1); }} className={cn('btn min-h-11', track === k ? 'btn-primary' : 'btn-soft')}>{k === 'spoken' ? t('Spoken English (8 weeks)', 'স্পোকেন ইংলিশ (৮ সপ্তাহ)') : t('IELTS (12 weeks)', 'IELTS (১২ সপ্তাহ)')}</button>)}</div>
        <label className="flex items-center gap-2 font-bold">{t('My level', 'আমার স্তর')}<select value={lv} onChange={(e) => { setLv(e.target.value as Level); setLevel(e.target.value as Level); }} className="rounded-2xl border-2 border-line bg-white px-3 py-2">{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></label>
        <Link to="/start" className="btn btn-soft">{t('Not sure? Placement check', 'নিশ্চিত নও? স্তর যাচাই')}</Link>
      </div>
      <p className="font-extrabold" aria-live="polite">{done} / {all.length} {t('tasks done', 'কাজ শেষ')} · <span className="inline-block h-2 w-40 overflow-hidden rounded-full bg-line align-middle"><span className="block h-full bg-good" style={{ width: `${(done / Math.max(1, all.length)) * 100}%` }} /></span></p>
      <div className="space-y-3">{weeks.map((w) => (
        <section key={w.week} className="card !p-0">
          <h2><button type="button" className="flex w-full items-center justify-between p-4 text-left text-xl font-extrabold" aria-expanded={open === w.week} onClick={() => setOpen(open === w.week ? 0 : w.week)}><span>{t('Week', 'সপ্তাহ')} {w.week}: {w.theme}</span><span className="chip">{w.days.flatMap((d) => d.tasks).filter((x) => state.plan[`${track}:${lv}:${x.id}`]).length}/{w.days.flatMap((d) => d.tasks).length}</span></button></h2>
          {open === w.week && <div className="grid gap-3 border-t-2 border-line p-4 md:grid-cols-2">{w.days.map((d) => (
            <div key={d.day} className="space-y-1"><h3 className="font-extrabold text-indigo">{t('Day', 'দিন')} {d.day}: {d.title}</h3>
              <ul className="space-y-1">{d.tasks.map((x) => { const k = `${track}:${lv}:${x.id}`; return <li key={x.id} className="flex items-start gap-2"><input type="checkbox" id={k} className="mt-1 h-6 w-6 shrink-0" checked={!!state.plan[k]} onChange={(e) => plan(k, e.target.checked)} /><label htmlFor={k} className="min-w-0 flex-1 font-semibold"><Link to={x.to} className="text-indigo underline">{x.label}</Link>{x.item && <span className="ml-1 text-xs text-mute">~{x.item.minutes} {t('min', 'মিনিট')}</span>}</label></li>; })}</ul></div>))}</div>}
        </section>))}</div>
    </div>
  );
}
