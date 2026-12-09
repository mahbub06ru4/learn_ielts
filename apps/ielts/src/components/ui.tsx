import { Link } from 'react-router-dom';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import type { Level } from '@/content/types';
import { LEVELS } from '@/content/types';

export const BackLink = ({ to, label }: { to: string; label: string }) => <Link to={to} className="no-print btn btn-soft min-h-11 text-sm">← {label}</Link>;
export function LevelBadge({ level }: { level: Level }) { return <span className={cn('chip', level.startsWith('A') ? 'bg-good-soft text-good' : level.startsWith('B') ? 'bg-sky-soft text-sky' : 'bg-purple-soft text-purple')}>{level}</span>; }
export function LevelFilter({ value, onChange }: { value: Level | 'all'; onChange: (l: Level | 'all') => void }) {
  const { t } = useStore();
  return <div className="flex flex-wrap gap-2" role="group" aria-label={t('Level', 'স্তর')}>{(['all', ...LEVELS] as const).map((l) => <button key={l} type="button" aria-pressed={value === l} onClick={() => onChange(l)} className={cn('btn min-h-11 px-4', value === l ? 'btn-primary' : 'btn-soft')}>{l === 'all' ? t('All', 'সব') : l}</button>)}</div>;
}
export function PageTitle({ title, sub }: { title: string; sub?: string }) { return <header className="space-y-1"><h1 className="text-3xl">{title}</h1>{sub && <p className="max-w-3xl font-semibold text-mute">{sub}</p>}</header>; }
export function Done({ pct }: { pct?: number }) { const { t } = useStore(); return pct === undefined || pct < 0 ? null : <span className="chip bg-good-soft text-good">✓ {pct}%<span className="sr-only"> {t('best score', 'সেরা স্কোর')}</span></span>; }
