import type * as T from './types';
import { LEVELS } from './types';

interface Line { no: number; text: string }
const lines = (raw: string): Line[] => raw.split('\n').flatMap((l, i) => { const t = l.trim(); return !t || t.startsWith('#') ? [] : [{ no: i + 1, text: t }]; });
const fail = (no: number | string, msg: string, text = ''): never => { throw new Error(`line ${no}: ${msg}${text ? ` -> ${text.slice(0, 80)}` : ''}`); };
const fields = (s: string, min: number, no: number): string[] => { const f = s.split('|').map((x) => x.trim()); if (f.length < min) fail(no, `expected at least ${min} fields`, s); return f; };
const list = (s: string) => s.split(';').map((x) => x.trim()).filter(Boolean);
const kv = (l: string): { key: string; value: string } | null => { const i = l.indexOf(':'); if (i <= 0 || i > 12) return null; const k = l.slice(0, i); return k.includes(' ') ? null : { key: k, value: l.slice(i + 1).trim() }; };
export const level = (s: string): T.Level => { const t = s.trim().toUpperCase() as T.Level; if (!LEVELS.includes(t)) throw new Error(`Unknown level "${s}"`); return t; };

function hash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0; return h >>> 0; }
function rng(seed: string) { let a = hash(seed) || 1; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Deterministic shuffle so a question always shows the same order. */
export function shuffleOptions(options: string[], answer: number, seed: string) {
  const r = rng(seed); const idx = options.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return { options: idx.map((i) => options[i]), answer: idx.indexOf(answer) };
}
const base = (id: string, skill: T.Skill): Pick<T.Question, 'id' | 'skill' | 'options' | 'answer' | 'accepted' | 'explanation' | 'tag'> => ({ id, skill, options: [], answer: 0, accepted: [], explanation: '', tag: '' });

export function mcq(id: string, skill: T.Skill, prompt: string, options: string[], answer: number, explanation: string, tag: string, no: number, shuffle = true): T.Question {
  if (options.length < 2) fail(no, 'a question needs 2+ options', prompt);
  if (answer < 0 || answer >= options.length) fail(no, 'answer index out of range', prompt);
  if (new Set(options).size !== options.length) fail(no, 'duplicate options', prompt);
  const s = shuffle ? shuffleOptions(options, answer, id) : { options, answer };
  return { ...base(id, skill), kind: 'mcq', prompt, options: s.options, answer: s.answer, explanation, tag };
}
const TFNG = ['True', 'False', 'Not Given']; const YNNG = ['Yes', 'No', 'Not Given'];

export function parseQ(body: string, id: string, skill: T.Skill, no: number): T.Question {
  const f = fields(body, 4, no);
  switch (f[0]) {
    case 'tfng': case 'ynng': {
      const isT = f[0] === 'tfng'; const code = f[2].toUpperCase();
      const idx = (isT ? { T: 0, F: 1, NG: 2 } : { Y: 0, N: 1, NG: 2 })[code as 'T'];
      if (idx === undefined) fail(no, `bad answer "${code}"`, body);
      return { ...base(id, skill), kind: isT ? 'tfng' : 'ynng', prompt: f[1], options: isT ? TFNG : YNNG, answer: idx as number, explanation: f[3], tag: f[0] };
    }
    case 'mcq': case 'head':
      if (f.length < 5) fail(no, 'mcq needs 5 fields', body);
      return mcq(id, skill, f[1], list(f[2]), Number.parseInt(f[3], 10), f[4], f[0], no, f[0] === 'mcq');
    case 'fill': {
      const ans = list(f[2]);
      if (!ans.length || !f[1].includes('___')) fail(no, 'fill needs ___ and answers', body);
      return { ...base(id, skill), kind: 'type', prompt: f[1], accepted: ans, explanation: f[3], tag: 'fill' };
    }
  }
  return fail(no, `unknown question type "${f[0]}"`, body);
}

export function parseVocab(raw: string): T.Word[] {
  const out: T.Word[] = []; const seen = new Set<string>();
  for (const l of lines(raw)) {
    const f = fields(l.text, 7, l.no);
    const id = `v_${f[0].toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${f[1].toLowerCase()}`;
    if (seen.has(id)) fail(l.no, `duplicate word "${f[0]}"`);
    seen.add(id);
    out.push({ id, word: f[0], pos: f[1], level: level(f[2]), topic: f[3], meaning: f[4], bangla: f[5], example: f[6], synonyms: f.length > 7 ? list(f[7]) : [] });
  }
  return out;
}

export function parseGrammar(raw: string): T.GrammarUnit[] {
  const units: T.GrammarUnit[] = []; let id: string | null = null; let title = ''; let lv: T.Level = 'A1'; let intro: string[] = []; let rules: T.GrammarRule[] = []; let qs: T.Question[] = [];
  const close = () => { if (id === null) return; if (qs.length < 6) throw new Error(`unit ${id} has only ${qs.length} questions`); units.push({ id, title, level: lv, intro, rules, questions: qs }); intro = []; rules = []; qs = []; };
  for (const l of lines(raw)) {
    if (l.text.startsWith('@unit')) { close(); const f = fields(l.text.slice(5), 3, l.no); id = f[0]; title = f[1]; lv = level(f[2]); continue; }
    if (id === null) fail(l.no, 'text before the first @unit');
    const p = kv(l.text); if (!p) fail(l.no, 'expected "key: value"', l.text);
    const qid = `${id}_${qs.length + 1}`;
    switch (p!.key) {
      case 't': intro.push(p!.value); break;
      case 'r': { const [a, ...b] = p!.value.split('||'); rules.push({ text: a.trim(), example: b.join('||').trim() }); break; }
      case 'x': { const f = fields(p!.value, 4, l.no); qs.push(mcq(qid, 'grammar', f[0], list(f[1]), Number.parseInt(f[2], 10), f[3], id!, l.no)); break; }
      case 'f': { const f = fields(p!.value, 3, l.no); qs.push(mcq(qid, 'grammar', 'Which sentence is correct?', [f[1], f[0]], 0, f[2], id!, l.no)); break; }
      case 'o': { const w = p!.value.split(/\s+/); if (w.length < 4) fail(l.no, 'sentence too short', l.text); qs.push({ ...base(qid, 'grammar'), kind: 'order', prompt: 'Put the words in the right order.', options: w, accepted: [p!.value], explanation: p!.value, tag: id! }); break; }
      default: fail(l.no, `unknown key "${p!.key}"`, l.text);
    }
  }
  close(); return units;
}

export function parsePhrases(raw: string): T.Situation[] {
  const out: T.Situation[] = []; let cur: T.Situation | null = null;
  const close = () => { if (!cur) return; if (cur.phrases.length < 5) throw new Error(`situation ${cur.id} has fewer than 5 phrases`); out.push(cur); };
  for (const l of lines(raw)) {
    if (l.text.startsWith('@sit')) { close(); const f = fields(l.text.slice(4), 4, l.no); cur = { id: f[0], title: f[1], icon: f[2], level: level(f[3]), phrases: [] }; continue; }
    const p = kv(l.text); if (!p || p.key !== 'p' || !cur) fail(l.no, 'expected "p: ..."', l.text);
    const f = fields(p!.value, 2, l.no); cur!.phrases.push({ en: f[0], bn: f[1], tip: f[2] ?? '' });
  }
  close(); return out;
}

export function parseDialogues(raw: string): T.Dialogue[] {
  const out: T.Dialogue[] = []; let cur: T.Dialogue | null = null;
  const close = () => { if (!cur) return; if (cur.lines.filter((x) => x.learner).length < 2 || cur.lines.length < 4) throw new Error(`dialogue ${cur.id} is too short`); out.push(cur); };
  for (const l of lines(raw)) {
    if (l.text.startsWith('@dlg')) { close(); const f = fields(l.text.slice(4), 4, l.no); cur = { id: f[0], title: f[1], topic: f[2], level: level(f[3]), lines: [] }; continue; }
    const m = /^([A-Za-z]+)(\?)?:\s*(.*)$/.exec(l.text); if (!m || !cur) fail(l.no, 'bad dialogue line', l.text);
    if (m![2] === '?') { const f = fields(m![3], 2, l.no); const wrongs = list(f[1]); if (!wrongs.length) fail(l.no, 'needs wrong replies', l.text); cur!.lines.push({ speaker: m![1], text: f[0], learner: true, wrongs }); }
    else cur!.lines.push({ speaker: m![1], text: m![3], learner: false, wrongs: [] });
  }
  close(); return out;
}

export function parsePronunciation(raw: string) {
  const pairs: T.MinimalPair[] = []; const stress: T.StressWord[] = []; const tips: T.SoundTip[] = []; let mode = '';
  for (const l of lines(raw)) {
    if (l.text.startsWith('@')) { mode = l.text.slice(1).trim(); if (!['pairs', 'stress', 'tips'].includes(mode)) fail(l.no, `unknown section "${mode}"`); continue; }
    const f = fields(l.text, 2, l.no);
    if (mode === 'pairs') pairs.push({ a: f[0], b: f[1], note: f[2] ?? '' });
    else if (mode === 'stress') { const syl = f[1].split('-'); const at = Number.parseInt(f[2], 10); if (!(at >= 0 && at < syl.length)) fail(l.no, 'stress index', l.text); stress.push({ word: f[0], syllables: syl, stressed: at, note: f[3] ?? '' }); }
    else if (mode === 'tips') { if (f.length < 3) fail(l.no, 'tip needs 3 fields', l.text); tips.push({ title: f[0], body: f[1], words: list(f[2]) }); }
    else fail(l.no, 'line before a section', l.text);
  }
  return { pairs, stress, tips };
}

export function parseSpeaking(raw: string) {
  const part1: T.Part1Topic[] = []; const cards: T.CueCard[] = []; const part3: T.Part3Set[] = []; const banks: T.PhraseBank[] = [];
  let mode = ''; let name = ''; let qs: T.SpeakingQ[] = []; let cid = ''; let ccat = ''; let ctitle = ''; let cprompt = ''; let cfollow = ''; let cpoints: string[] = []; let csample: string[] = [];
  const close = () => {
    if (mode === 'p1') { if (qs.length < 3) throw new Error(`p1 "${name}": < 3 questions`); part1.push({ name, questions: qs }); }
    else if (mode === 'p3') { if (qs.length < 3) throw new Error(`p3 "${name}": < 3 questions`); part3.push({ topic: name, questions: qs }); }
    else if (mode === 'p2') { if (cpoints.length < 3 || !cprompt || !csample.length) throw new Error(`cue card ${cid} is incomplete`); cards.push({ id: cid, category: ccat, title: ctitle, prompt: cprompt, points: cpoints, sample: csample, followUp: cfollow }); }
    qs = []; cpoints = []; csample = []; cprompt = ''; cfollow = ''; mode = '';
  };
  for (const l of lines(raw)) {
    if (l.text.startsWith('@')) {
      close(); const sp = l.text.indexOf(' '); const kind = sp < 0 ? l.text.slice(1) : l.text.slice(1, sp); const rest = sp < 0 ? '' : l.text.slice(sp + 1).trim(); mode = kind;
      if (kind === 'p1' || kind === 'p3') name = rest;
      else if (kind === 'p2') { const f = fields(rest, 3, l.no); cid = f[0]; ccat = f[1]; ctitle = f[2]; }
      else if (kind !== 'bank') fail(l.no, `unknown block "${kind}"`, l.text);
      continue;
    }
    if (mode === 'bank') { const f = fields(l.text, 2, l.no); banks.push({ category: f[0], phrases: list(f[1]) }); continue; }
    const p = kv(l.text); if (!p) fail(l.no, 'expected "key: value"', l.text);
    if (mode === 'p1' || mode === 'p3') { if (p!.key !== 'q') fail(l.no, 'expected q:', l.text); const f = fields(p!.value, 1, l.no); qs.push({ text: f[0], sample: f[1] ?? '' }); }
    else if (mode === 'p2') { if (p!.key === 'c') cprompt = p!.value; else if (p!.key === 's') cpoints.push(p!.value); else if (p!.key === 'a') csample.push(p!.value); else if (p!.key === 'f') cfollow = p!.value; else fail(l.no, 'unknown key', l.text); }
    else fail(l.no, 'line outside a block', l.text);
  }
  close(); return { part1, cards, part3, banks };
}

export function parseReading(raw: string): T.Passage[] {
  const out: T.Passage[] = []; let cur: T.Passage | null = null;
  const close = () => { if (!cur) return; if (cur.paragraphs.length < 3 || cur.questions.length < 5) throw new Error(`passage ${cur.id} needs 3+ paragraphs, 5+ questions`); out.push(cur); };
  for (const l of lines(raw)) {
    if (l.text.startsWith('@passage')) { close(); const f = fields(l.text.slice(8), 5, l.no); cur = { id: f[0], title: f[1], level: level(f[2]), minutes: Number.parseInt(f[3], 10), topic: f[4], paragraphs: [], questions: [] }; continue; }
    const p = kv(l.text); if (!p || !cur) fail(l.no, 'expected p: or q:', l.text);
    if (p!.key === 'p') cur!.paragraphs.push(p!.value); else if (p!.key === 'q') cur!.questions.push(parseQ(p!.value, `${cur!.id}_q${cur!.questions.length + 1}`, 'reading', l.no)); else fail(l.no, 'unknown key', l.text);
  }
  close(); return out;
}

export function parseListening(raw: string): T.ListeningUnit[] {
  const out: T.ListeningUnit[] = []; let cur: T.ListeningUnit | null = null;
  const close = () => { if (!cur) return; if (cur.lines.length < 4 || cur.questions.length < 4) throw new Error(`listening ${cur.id} needs 4+ lines, 4+ questions`); out.push(cur); };
  for (const l of lines(raw)) {
    if (l.text.startsWith('@listen')) { close(); const f = fields(l.text.slice(7), 5, l.no); cur = { id: f[0], title: f[1], level: level(f[2]), part: Number.parseInt(f[3], 10), scene: f[4], lines: [], questions: [] }; continue; }
    const p = kv(l.text); if (!p || !cur) fail(l.no, 'bad line', l.text);
    if (p!.key === 'q') cur!.questions.push(parseQ(p!.value, `${cur!.id}_q${cur!.questions.length + 1}`, 'listening', l.no)); else cur!.lines.push({ speaker: p!.key, text: p!.value });
  }
  close(); return out;
}

export function parseWriting(raw: string) {
  const t1: T.Task1[] = []; const t2: T.Task2[] = []; const links: T.LinkGroup[] = []; const upgrades: T.Question[] = [];
  let mode = ''; let id = ''; let type = ''; let title = ''; let prompt = ''; let unit = ''; let question = ''; let cats: string[] = []; let series: T.Series[] = []; let key: string[] = []; let model: string[] = []; let outline: string[] = [];
  const close = () => {
    if (mode === 'task1') {
      if (!cats.length || !series.length || key.length < 3 || !model.length) throw new Error(`task1 ${id} is incomplete`);
      for (const s of series) if (s.values.length !== cats.length) throw new Error(`task1 ${id}: series "${s.name}" length`);
      t1.push({ id, type: type as T.ChartType, title, prompt, unit, categories: cats, series, keyFeatures: key, model });
    } else if (mode === 'task2') {
      if (!question || outline.length < 3 || model.length < 3) throw new Error(`task2 ${id} is incomplete`);
      t2.push({ id, type, title, question, outline, model });
    }
    cats = []; series = []; key = []; model = []; outline = []; prompt = ''; unit = ''; question = ''; mode = '';
  };
  for (const l of lines(raw)) {
    if (l.text.startsWith('@')) {
      close(); const sp = l.text.indexOf(' '); const kind = sp < 0 ? l.text.slice(1) : l.text.slice(1, sp); const rest = sp < 0 ? '' : l.text.slice(sp + 1).trim(); mode = kind;
      if (kind === 'task1' || kind === 'task2') { const f = fields(rest, 3, l.no); id = f[0]; type = f[1]; title = f[2]; if (kind === 'task1' && !['bar', 'line', 'pie', 'table'].includes(type)) fail(l.no, `unknown chart "${type}"`); }
      else if (kind === 'links') { const f = fields(rest, 2, l.no); links.push({ category: f[0], words: list(f[1]) }); }
      else if (kind === 'upgrade') { const f = fields(rest, 3, l.no); upgrades.push(mcq(`upg_${upgrades.length + 1}`, 'writing', 'Which sentence sounds better in an IELTS essay?', [f[1], f[0]], 0, f[2], 'upgrade', l.no)); }
      else fail(l.no, `unknown block "${kind}"`, l.text);
      continue;
    }
    const p = kv(l.text); if (!p) fail(l.no, 'expected "key: value"', l.text);
    switch (p!.key) {
      case 'prompt': prompt = p!.value; break; case 'unit': unit = p!.value; break; case 'cats': cats = list(p!.value); break;
      case 'series': { const f = fields(p!.value, 2, l.no); series.push({ name: f[0], values: list(f[1]).map(Number) }); break; }
      case 'key': key.push(p!.value); break; case 'model': case 'm': model.push(p!.value); break; case 'q': question = p!.value; break; case 'o': outline.push(p!.value); break;
      default: fail(l.no, `unknown key "${p!.key}"`, l.text);
    }
  }
  close(); return { task1: t1, task2: t2, links, upgrades };
}
