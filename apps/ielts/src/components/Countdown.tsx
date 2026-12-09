import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { useStore } from '@/lib/store';

export const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
export function Countdown({ seconds, label, onEnd, auto }: { seconds: number; label: string; onEnd?: () => void; auto?: boolean }) {
  const { t } = useStore(); const [left, setLeft] = useState(seconds); const [on, setOn] = useState(!!auto); const end = useRef(onEnd);
  useEffect(() => { end.current = onEnd; }, [onEnd]);
  useEffect(() => { if (!on) return; const id = setInterval(() => setLeft((l) => { if (l <= 1) { clearInterval(id); setOn(false); end.current?.(); return 0; } return l - 1; }), 1000); return () => clearInterval(id); }, [on]);
  useEffect(() => { setLeft(seconds); setOn(!!auto); }, [seconds, auto]);
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-line bg-white p-3">
      <span className="text-sm font-extrabold text-mute">{label}</span>
      <span className="font-mono text-3xl font-extrabold tabular-nums" role="timer" aria-live="off">{fmt(left)}</span>
      <button type="button" className="btn btn-soft min-h-11 px-3" onClick={() => setOn(!on)} disabled={left === 0}>{on ? <Pause className="h-5 w-5" aria-hidden /> : <Play className="h-5 w-5" aria-hidden />}{on ? t('Pause', 'থামাও') : t('Start', 'শুরু')}</button>
      <button type="button" className="btn btn-soft min-h-11 px-3" onClick={() => { setOn(false); setLeft(seconds); }}><RotateCcw className="h-5 w-5" aria-hidden />{t('Reset', 'আবার')}</button>
    </div>
  );
}
