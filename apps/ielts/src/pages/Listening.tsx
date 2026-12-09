import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { LISTENING, LEVEL_INFO, type Level } from '@/content';
import { Quiz } from '@/components/Quiz';
import { SyntheticNote } from '@/components/Speak';
import { DictationMode, ShadowMode, StudyMode } from '@/components/ListeningStudy';
import { BackLink, Done, LevelBadge, LevelFilter, PageTitle } from '@/components/ui';
import { speakSequence, stop, useVoices } from '@/engines/speech';
import { bandFromRaw, LISTENING_BANDS } from '@/engines/bands';
import { useStore } from '@/lib/store';
import NotFound from './NotFound';

export function usePlayer(unit: { lines: { speaker: string; text: string }[] } | undefined) {
  const { prefs } = useStore(); const cancel = useRef<() => void>(() => {}); const [playing, setPlaying] = useState(false); const [at, setAt] = useState(-1); const [plays, setPlays] = useState(0);
  const speakers = unit ? [...new Set(unit.lines.map((l) => l.speaker))] : [];
  const play = (rate?: number) => { if (!unit) return; cancel.current(); setPlaying(true); setPlays((p) => p + 1); cancel.current = speakSequence(unit.lines.map((l) => ({ text: l.text, slot: speakers.indexOf(l.speaker) % 2 })), { accent: prefs.accent, rate: rate ?? prefs.rate, onItem: setAt, onDone: () => { setPlaying(false); setAt(-1); } }); };
  const halt = () => { cancel.current(); stop(); setPlaying(false); setAt(-1); };
  useEffect(() => () => { cancel.current(); stop(); }, []);
  return { play, halt, playing, at, plays };
}

export default function Listening() {
  const { id } = useParams(); const { t, prefs, finishUnit, state } = useStore(); const [lv, setLv] = useState<Level | 'all'>('all'); const [exam, setExam] = useState(true); const [phase, setPhase] = useState<'listen' | 'answer'>('listen'); const [showT, setShowT] = useState(false); const [mode, setMode] = useState<'test' | 'dictation' | 'shadow' | 'study'>('test');
  const u = LISTENING.find((x) => x.id === id); const pl = usePlayer(u); const v = useVoices(prefs.accent);
  useEffect(() => { setPhase('listen'); setShowT(false); setMode('test'); pl.halt(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (id) {
    if (!u) return <NotFound />;
    return (
      <div className="space-y-5">
        <BackLink to="/listening" label={t('All recordings', 'সব recording')} />
        <header className="space-y-1"><div className="flex flex-wrap items-center gap-2"><LevelBadge level={u.level} /><span className="chip">Part {u.part}</span><Done pct={state.best[`listening:${u.id}`]} /></div><h1 className="text-3xl">{u.title}</h1><p className="font-semibold text-mute">{u.scene}</p></header>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('Practice mode', 'অনুশীলনের ধরন')}>{([['test', t('Exam practice', 'পরীক্ষার অনুশীলন')], ['dictation', t('Dictation', 'Dictation')], ['shadow', t('Shadowing', 'Shadowing')], ['study', t('Study transcript', 'Transcript পড়ো')]] as const).map(([k, l]) => <button key={k} role="tab" aria-selected={mode === k} type="button" className={`btn min-h-11 ${mode === k ? 'btn-primary' : 'btn-soft'}`} onClick={() => { pl.halt(); setMode(k); }}>{l}</button>)}</div>
        {mode === 'dictation' && <DictationMode unit={u} />}
        {mode === 'shadow' && <ShadowMode unit={u} />}
        {mode === 'study' && <StudyMode unit={u} />}
        {mode === 'test' && (phase === 'listen' ? (
          <div className="card space-y-3">
            <label className="flex items-center gap-2 font-bold"><input type="checkbox" className="h-5 w-5" checked={exam} onChange={(e) => setExam(e.target.checked)} />{t('Exam mode: play only once', 'পরীক্ষার মোড: শুধু একবার শোনা যাবে')}</label>
            {!v.ok && <p role="alert" className="rounded-2xl bg-sun-soft p-3 font-bold text-sun">{t('Audio cannot be played here. Try another browser or device.', 'এখানে audio বাজানো যাচ্ছে না। অন্য browser বা ডিভাইসে চেষ্টা করো।')}</p>}
            <div className="flex flex-wrap gap-3"><button type="button" className="btn btn-primary" disabled={!v.ok || (exam && pl.plays > 0)} onClick={() => pl.play()}>▶ {pl.plays ? t('Play again', 'আবার বাজাও') : t('Play the recording', 'Recording বাজাও')}</button>{pl.playing && <button type="button" className="btn btn-soft" onClick={pl.halt}>■ {t('Stop', 'থামাও')}</button>}{!exam && <button type="button" className="btn btn-soft" disabled={!v.ok} onClick={() => pl.play(Math.max(0.5, prefs.rate - 0.3))}>🐢 {t('Slow', 'ধীরে')}</button>}</div>
            {pl.playing && <p role="status" className="font-bold text-indigo">🎧 {t('Playing…', 'বাজছে…')}</p>}
            <p className="text-sm font-semibold text-mute">{t('Real IELTS plays each recording once. Read the questions first, listen, then answer. Two synthetic British voices read the speakers.', 'আসল IELTS-এ প্রতিটি recording একবার বাজে। আগে প্রশ্ন পড়ো, শোনো, তারপর উত্তর দাও। দুটি synthetic British voice speaker-দের পড়ে।')}</p>
            <button type="button" className="btn btn-orange" onClick={() => { pl.halt(); setPhase('answer'); }}>{t('Go to the questions', 'প্রশ্নে যাও')} →</button>
          </div>
        ) : (
          <>
            <Quiz questions={u.questions} onFinish={(r) => finishUnit(`listening:${u.id}`, r.percent)} actions={(r) => <div className="w-full space-y-3"><p className="font-extrabold">{t('Practice band estimate for this task', 'এই কাজের practice band অনুমান')}: {bandFromRaw(r.correct, r.total, LISTENING_BANDS).toFixed(1)} <span className="text-xs text-mute">({t('rough, not official', 'মোটামুটি, অফিসিয়াল নয়')})</span></p><div className="flex flex-wrap justify-center gap-3"><button type="button" className="btn btn-soft" onClick={() => setShowT(true)}>{t('Show transcript', 'Transcript দেখাও')}</button><button type="button" className="btn btn-soft" onClick={() => { setPhase('listen'); }}>{t('Listen again', 'আবার শোনো')}</button><Link to="/listening" className="btn btn-orange">{t('More recordings', 'আরও recording')}</Link></div></div>} />
            {showT && <section className="card space-y-1"><h2 className="text-xl">Transcript</h2>{u.lines.map((l, i) => <p key={i} className="font-semibold"><b>{l.speaker}:</b> {l.text}</p>)}</section>}
          </>))}
        <SyntheticNote />
      </div>
    );
  }
  return (
    <div className="space-y-5">
      <PageTitle title="IELTS Listening" sub={t('Four parts: everyday conversation, everyday monologue, academic discussion, academic lecture. You hear each once in exam mode.', 'চারটি অংশ: দৈনন্দিন কথোপকথন, দৈনন্দিন একক বক্তব্য, একাডেমিক আলোচনা, একাডেমিক লেকচার। পরীক্ষার মোডে প্রতিটি একবারই শোনা যায়।')} />
      <LevelFilter value={lv} onChange={setLv} />
      {[1, 2, 3, 4].map((p) => { const list = LISTENING.filter((x) => x.part === p && (lv === 'all' || x.level === lv)); return list.length ? <section key={p} className="space-y-2"><h2 className="text-xl">Part {p}</h2><ul className="grid gap-2 md:grid-cols-2">{list.map((x) => <li key={x.id}><Link to={`/listening/${x.id}`} className="flex items-center gap-2 rounded-2xl border-2 border-line bg-white p-3 hover:bg-indigo-soft"><span className="min-w-0 flex-1"><b>{x.title}</b><span className="block text-xs font-semibold text-mute">{x.scene}</span></span><LevelBadge level={x.level} /><Done pct={state.best[`listening:${x.id}`]} /></Link></li>)}</ul></section> : null; })}
      <p className="text-xs font-semibold text-mute">{t(`Levels: ${(['A1', 'B1', 'C1'] as Level[]).map((l) => `${l} ${LEVEL_INFO[l].band}`).join('; ')}`, `স্তর: ${(['A1', 'B1', 'C1'] as Level[]).map((l) => `${l} ${LEVEL_INFO[l].band}`).join('; ')}`)}</p>
    </div>
  );
}
