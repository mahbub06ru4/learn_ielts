import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Eye, EyeOff, Link2, Printer } from 'lucide-react';
import { CATALOG, MODULES, ITEM_MAP, type Module } from '@/content/catalog';
import { itemGuide } from '@/content/guides';
import { BackLink, LevelBadge, PageTitle } from '@/components/ui';
import { useStore } from '@/lib/store';
import NotFound from './NotFound';

const HK = 'skilldev-ielts:hide-key';
const useHide = (): [boolean, (v: boolean) => void] => { const [h, setH] = useState(() => { try { return sessionStorage.getItem(HK) === '1'; } catch { return false; } }); return [h, (v) => { setH(v); try { sessionStorage.setItem(HK, v ? '1' : '0'); } catch { /* ignore */ } }]; };
const encode = (title: string, keys: string[], note: string) => btoa(unescape(encodeURIComponent(JSON.stringify({ t: title, k: keys, n: note }))));

function Builder() {
  const { t } = useStore(); const [mod, setMod] = useState<Module>('grammar'); const [sel, setSel] = useState<string[]>([]); const [title, setTitle] = useState(''); const [note, setNote] = useState(''); const [copied, setCopied] = useState(false);
  const link = sel.length ? `${location.origin}${location.pathname}#/assignment?d=${encodeURIComponent(encode(title || 'Assignment', sel, note))}` : '';
  return (
    <section className="card space-y-3" aria-labelledby="asg"><h2 id="asg" className="text-2xl"><Link2 className="mr-2 inline h-6 w-6" aria-hidden />{t('Assignment link for your class', 'ক্লাসের জন্য assignment link')}</h2>
      <p className="font-semibold text-mute">{t('Pick lessons, add a note, and copy the link. Students open it and see exactly these tasks with buttons to start. The task list is inside the link itself: nothing is stored on any server.', 'পাঠ বাছো, একটি নোট যোগ করো, লিংক কপি করো। শিক্ষার্থীরা খুলে ঠিক এই কাজগুলো ও শুরু করার বোতাম দেখবে। কাজের তালিকা লিংকের ভেতরেই আছে: কোনো server-এ কিছু জমা হয় না।')}</p>
      <div className="grid gap-3 md:grid-cols-2"><label className="block font-extrabold">{t('Title', 'শিরোনাম')}<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Week 3 homework" className="mt-1 w-full rounded-2xl border-2 border-line bg-white px-3 py-2 text-lg" /></label><label className="block font-extrabold">{t('Note for students', 'শিক্ষার্থীদের জন্য নোট')}<input value={note} onChange={(e) => setNote(e.target.value)} className="mt-1 w-full rounded-2xl border-2 border-line bg-white px-3 py-2 text-lg" /></label></div>
      <label className="block font-extrabold">{t('Type', 'ধরন')}<select value={mod} onChange={(e) => setMod(e.target.value as Module)} className="mt-1 w-full rounded-2xl border-2 border-line bg-white px-3 py-2 text-lg">{MODULES.map((m) => <option key={m.id} value={m.id}>{t(m.en, m.bn)}</option>)}</select></label>
      <ul className="grid max-h-64 gap-1 overflow-y-auto sm:grid-cols-2">{CATALOG.filter((i) => i.module === mod).map((i) => <li key={i.key}><label className="flex min-h-11 items-center gap-2 font-semibold"><input type="checkbox" className="h-5 w-5" checked={sel.includes(i.key)} onChange={(e) => setSel(e.target.checked ? [...sel, i.key] : sel.filter((x) => x !== i.key))} />{i.title}{i.level && <LevelBadge level={i.level} />}</label></li>)}</ul>
      <p className="font-bold">{sel.length} {t('selected', 'টি বাছা হয়েছে')}</p>
      {link && <div className="space-y-2"><textarea readOnly value={link} rows={3} className="w-full rounded-2xl border-2 border-line bg-paper p-2 font-mono text-xs" aria-label="Assignment link" onFocus={(e) => e.currentTarget.select()} /><div className="flex gap-2"><button type="button" className="btn btn-primary" onClick={async () => { try { await navigator.clipboard.writeText(link); setCopied(true); } catch { setCopied(false); } }}>{copied ? `✓ ${t('Copied', 'কপি হয়েছে')}` : t('Copy link', 'লিংক কপি')}</button><a className="btn btn-soft" href={link}>{t('Preview', 'প্রিভিউ')}</a></div></div>}
    </section>
  );
}

export default function Teacher() {
  const { module, id } = useParams(); const { t, state } = useStore(); const [hide, setHide] = useHide(); const [mod, setMod] = useState<Module | 'all'>('all');
  const found = module && id ? itemGuide(`${module}:${id}`) : null;
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const list = useMemo(() => CATALOG.filter((i) => mod === 'all' || i.module === mod), [mod]);
  if (module && id) {
    if (!found || !ITEM_MAP.has(`${module}:${id}`)) return <NotFound />;
    const { item, guide: g } = found; const total = g.steps.reduce((a, s) => a + s.min, 0);
    const Sec = ({ k, title, children }: { k: string; title: string; children: React.ReactNode }) => <section className="card space-y-2 print:break-inside-avoid"><h2 className="text-xl"><span className="chip mr-2">{k}</span>{title}</h2>{children}</section>;
    return (
      <div className="space-y-5">
        <div className="no-print flex flex-wrap items-center gap-2"><BackLink to="/teacher" label={t('All lessons', 'সব পাঠ')} /><Link to={item.to} className="btn btn-soft min-h-11 text-sm">{t('Open the student lesson', 'শিক্ষার্থীর পাঠ খোলো')}</Link><Link to={`/worksheets/${item.module}/${item.id}`} className="btn btn-soft min-h-11 text-sm">{t('Worksheet', 'ওয়ার্কশিট')}</Link><button type="button" className="btn btn-soft min-h-11 text-sm" onClick={() => setHide(!hide)}>{hide ? <Eye className="h-5 w-5" aria-hidden /> : <EyeOff className="h-5 w-5" aria-hidden />}{hide ? t('Show answer key', 'উত্তরমালা দেখাও') : t('Hide answer key', 'উত্তরমালা লুকাও')}</button><button type="button" className="btn btn-primary min-h-11 text-sm" onClick={() => window.print()}><Printer className="h-5 w-5" aria-hidden />{t('Print lesson plan', 'পাঠ-পরিকল্পনা প্রিন্ট')}</button></div>
        <header><p className="chip">SkillDev IELTS &amp; Spoken English · {total} {t('min', 'মিনিট')}</p><h1 className="mt-1 text-3xl">{item.title}</h1>{item.level && <LevelBadge level={item.level} />}</header>
        <Sec k="A" title={t('Objective and materials', 'লক্ষ্য ও উপকরণ')}><div lang="bn" className="space-y-1 font-semibold"><p><b>লক্ষ্য:</b> {g.objective}</p><p><b>উপকরণ:</b></p><ul className="list-disc pl-5">{g.materials.map((x) => <li key={x}>{x}</li>)}</ul></div></Sec>
        <Sec k="B" title={t('Lesson steps', 'পাঠের ধাপ')}><ol lang="bn" className="list-decimal space-y-2 pl-5 font-semibold">{g.steps.map((s, i) => <li key={i}><span className="chip mr-2 bg-sun-soft text-sun">{s.min} মিনিট</span>{s.text}</li>)}</ol></Sec>
        <Sec k="C" title={t('Common mistakes to watch for', 'যে ভুলগুলোর দিকে নজর রাখবেন')}><ul lang="bn" className="list-disc space-y-1 pl-5 font-semibold">{g.mistakes.map((x) => <li key={x}>{x}</li>)}</ul></Sec>
        <Sec k="D" title={t('Homework', 'বাড়ির কাজ')}><ul lang="bn" className="list-disc space-y-1 pl-5 font-semibold">{g.homework.map((x) => <li key={x}>{x}</li>)}</ul></Sec>
        <Sec k="E" title={t('Lesson evaluation checklist', 'পাঠ মূল্যায়ন checklist')}><ul lang="bn" className="space-y-1">{g.checklist.map((c, i) => <li key={c}><label className="flex min-h-11 items-center gap-3 font-semibold"><input type="checkbox" className="h-6 w-6" checked={!!ticks[`${item.key}${i}`]} onChange={(e) => setTicks({ ...ticks, [`${item.key}${i}`]: e.target.checked })} />{c}</label></li>)}</ul></Sec>
        <Sec k="✓" title={t('Answer key', 'উত্তরমালা')}>{hide ? <p className="font-semibold text-mute">{t('Hidden while teaching. Use the button above to show it.', 'পড়ানোর সময় লুকানো। উপরের বোতামে দেখাও।')}</p> : <ol className="list-decimal space-y-1 pl-5 text-sm font-semibold">{g.key.map((k, i) => <li key={i}>{k.q} <span className="text-good">→ {k.a}</span></li>)}</ol>}</Sec>
        <span className="hidden" aria-hidden>{state.xp}</span>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      <PageTitle title={t('Teacher Mode', 'শিক্ষক মোড')} sub={t('For teachers, tutors and parents. Every lesson has a Bangla lesson plan with timings, common mistakes, homework, an evaluation checklist and an answer key you can hide. Print it, or send students an assignment link. No accounts.', 'শিক্ষক, টিউটর ও অভিভাবকদের জন্য। প্রতিটি পাঠে সময়সহ বাংলা পাঠ-পরিকল্পনা, সাধারণ ভুল, বাড়ির কাজ, মূল্যায়ন checklist ও লুকানো যায় এমন উত্তরমালা আছে। প্রিন্ট করো, বা শিক্ষার্থীদের assignment link পাঠাও। কোনো অ্যাকাউন্ট নেই।')} />
      <Builder />
      <label className="card flex cursor-pointer items-center gap-3"><input type="checkbox" className="h-6 w-6" checked={hide} onChange={(e) => setHide(e.target.checked)} /><span className="font-extrabold">{t('Hide answer keys while I am teaching', 'পড়ানোর সময় উত্তর লুকিয়ে রাখো')}</span></label>
      <section className="space-y-3"><h2 className="text-2xl">{t('Lesson plans', 'পাঠ-পরিকল্পনা')}</h2><div className="flex flex-wrap gap-2">{[{ id: 'all' as const, en: 'All', bn: 'সব' }, ...MODULES].map((m) => <button key={m.id} type="button" aria-pressed={mod === m.id} className={`btn min-h-11 px-3 text-sm ${mod === m.id ? 'btn-primary' : 'btn-soft'}`} onClick={() => setMod(m.id)}>{t(m.en, m.bn)}</button>)}</div>
        <ul className="grid gap-2 md:grid-cols-2">{list.map((i) => <li key={i.key}><Link to={`/teacher/${i.module}/${i.id}`} className="flex items-center gap-3 rounded-2xl border-2 border-line bg-white p-3 hover:bg-indigo-soft"><span className="min-w-0 flex-1 font-bold">{i.title}<span className="block text-xs text-mute">{t(MODULES.find((m) => m.id === i.module)!.en, MODULES.find((m) => m.id === i.module)!.bn)} · {i.minutes} {t('min', 'মিনিট')}</span></span>{i.level && <LevelBadge level={i.level} />}</Link></li>)}</ul></section>
    </div>
  );
}
