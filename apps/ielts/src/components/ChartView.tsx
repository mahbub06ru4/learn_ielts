import type { Task1 } from '@/content/types';
const COLORS = ['#4338ca', '#c2410c', '#15803d', '#7e22ce', '#0369a1', '#a16207'];

/** Draws a Task 1 bar, line or pie chart, or a table, as accessible SVG/HTML. */
export function ChartView({ task }: { task: Task1 }) {
  const { categories: cats, series, unit, type } = task;
  const max = Math.max(...series.flatMap((s) => s.values), 1); const raw = max / 4; const mag = 10 ** Math.floor(Math.log10(raw)); const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((x) => x >= raw) ?? raw; const top = Math.ceil(max / step) * step || 10;
  const W = 640; const H = 300; const L = 48; const B = 40; const T = 16; const R = 12; const iw = W - L - R; const ih = H - T - B;
  const desc = `${task.title}. ${series.map((s) => `${s.name}: ${cats.map((c, i) => `${c} ${s.values[i]}`).join(', ')}`).join('. ')} (${unit}).`;
  if (type === 'table') {
    return <div className="overflow-x-auto"><table className="w-full border-collapse text-left font-semibold"><caption className="p-2 text-left text-sm text-mute">{task.title} ({unit})</caption><thead><tr><th className="border-2 border-line bg-indigo-soft p-2" /> {series.map((s) => <th key={s.name} scope="col" className="border-2 border-line bg-indigo-soft p-2">{s.name}</th>)}</tr></thead><tbody>{cats.map((c, i) => <tr key={c}><th scope="row" className="border-2 border-line p-2">{c}</th>{series.map((s) => <td key={s.name} className="border-2 border-line p-2">{s.values[i]}</td>)}</tr>)}</tbody></table></div>;
  }
  if (type === 'pie') {
    const s = series[0]; const sum = s.values.reduce((a, b) => a + b, 0) || 1; let a0 = -Math.PI / 2;
    return (
      <div className="flex flex-wrap items-center gap-4">
        <svg viewBox="0 0 220 220" className="h-56 w-56" role="img" aria-label={desc}>{s.values.map((v, i) => { const a1 = a0 + (v / sum) * Math.PI * 2; const large = a1 - a0 > Math.PI ? 1 : 0; const p = `M110 110 L${110 + 100 * Math.cos(a0)} ${110 + 100 * Math.sin(a0)} A100 100 0 ${large} 1 ${110 + 100 * Math.cos(a1)} ${110 + 100 * Math.sin(a1)} Z`; a0 = a1; return <path key={i} d={v / sum > 0.999 ? 'M10 110 a100 100 0 1 0 200 0 a100 100 0 1 0 -200 0' : p} fill={COLORS[i % COLORS.length]} stroke="#fff" strokeWidth="2" />; })}</svg>
        <ul className="space-y-1 font-bold">{cats.map((c, i) => <li key={c} className="flex items-center gap-2"><span className="h-4 w-4 rounded" style={{ background: COLORS[i % COLORS.length] }} aria-hidden />{c}: {s.values[i]}{unit.includes('%') ? '%' : ` ${unit}`}</li>)}</ul>
      </div>
    );
  }
  const x = (i: number) => L + (type === 'line' ? (i / Math.max(1, cats.length - 1)) * iw : ((i + 0.5) / cats.length) * iw); const y = (v: number) => T + ih - (v / top) * ih;
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={desc}>
        {[0, 0.25, 0.5, 0.75, 1].map((f) => <g key={f}><line x1={L} x2={W - R} y1={y(top * f)} y2={y(top * f)} stroke="#e3e0f0" /><text x={L - 6} y={y(top * f) + 4} textAnchor="end" fontSize="11" fill="#4b5563">{Number((top * f).toFixed(1))}</text></g>)}
        {cats.map((c, i) => <text key={c} x={x(i)} y={H - 18} textAnchor="middle" fontSize="11" fill="#1e1b4b">{c}</text>)}
        {type === 'bar' ? series.map((s, si) => { const bw = (iw / cats.length) * 0.8 / series.length; return s.values.map((v, i) => <rect key={`${si}-${i}`} x={x(i) - (bw * series.length) / 2 + si * bw} y={y(v)} width={bw - 2} height={T + ih - y(v)} fill={COLORS[si % COLORS.length]} />); })
          : series.map((s, si) => <g key={si}><polyline fill="none" stroke={COLORS[si % COLORS.length]} strokeWidth="3" points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} />{s.values.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="4" fill={COLORS[si % COLORS.length]} />)}</g>)}
        <text x="4" y="12" fontSize="11" fill="#4b5563">{unit}</text>
      </svg>
      <ul className="mt-1 flex flex-wrap gap-3 text-sm font-bold">{series.map((s, i) => <li key={s.name} className="flex items-center gap-1"><span className="h-3 w-3 rounded" style={{ background: COLORS[i % COLORS.length] }} aria-hidden />{s.name}</li>)}</ul>
    </div>
  );
}
