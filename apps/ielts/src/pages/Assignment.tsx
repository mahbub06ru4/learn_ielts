import { Link, useSearchParams } from 'react-router-dom';
import { ITEM_MAP } from '@/content/catalog';
import { Done, LevelBadge, PageTitle } from '@/components/ui';
import { useStore } from '@/lib/store';

function decode(d: string | null): { t: string; k: string[]; n: string } | null {
  try { if (!d) return null; const j = JSON.parse(decodeURIComponent(escape(atob(d)))); return Array.isArray(j.k) ? { t: String(j.t ?? ''), k: j.k.map(String), n: String(j.n ?? '') } : null; } catch { return null; }
}
export default function Assignment() {
  const [sp] = useSearchParams(); const { t, state } = useStore(); const a = decode(sp.get('d'));
  if (!a) return <div className="card mx-auto max-w-lg space-y-3 text-center"><h1 className="text-2xl">{t('This assignment link is not valid.', 'এই assignment link সঠিক নয়।')}</h1><p className="font-semibold text-mute">{t('Ask your teacher to send the link again. Teachers create links in Teacher Mode.', 'শিক্ষককে আবার লিংক পাঠাতে বলো। শিক্ষকরা Teacher Mode-এ লিংক বানান।')}</p><Link to="/" className="btn btn-primary">{t('Home', 'হোম')}</Link></div>;
  const items = a.k.map((k) => ITEM_MAP.get(k)).filter((x): x is NonNullable<typeof x> => !!x);
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageTitle title={a.t || t('Assignment', 'Assignment')} sub={a.n || undefined} />
      <p className="font-semibold text-mute">{t('Your teacher chose these tasks. Do them in order. Your results stay on this device.', 'তোমার শিক্ষক এই কাজগুলো বেছেছেন। ক্রমানুসারে করো। তোমার ফল এই ডিভাইসেই থাকে।')}</p>
      <ol className="space-y-2">{items.map((i, n) => <li key={i.key}><Link to={i.to} className="flex items-center gap-3 rounded-2xl border-2 border-line bg-white p-3 hover:bg-indigo-soft"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-soft font-extrabold text-indigo">{n + 1}</span><span className="min-w-0 flex-1 font-extrabold">{i.title}<span className="block text-xs font-semibold text-mute">~{i.minutes} {t('min', 'মিনিট')}</span></span>{i.level && <LevelBadge level={i.level} />}<Done pct={state.best[i.key]} /></Link></li>)}</ol>
      {items.length < a.k.length && <p className="text-sm font-semibold text-mute">{a.k.length - items.length} {t('tasks in this link are not available in this version.', 'টি কাজ এই সংস্করণে নেই।')}</p>}
    </div>
  );
}
