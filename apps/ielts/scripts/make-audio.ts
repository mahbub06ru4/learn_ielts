// Pre-renders the site's English audio with the British synthetic voices that ship with macOS (`say`), then converts to small AAC files.
// Usage:  npx tsx scripts/make-audio.ts            (render everything that is missing)
//         npx tsx scripts/make-audio.ts --dry      (only count)
// Output: public/audio/<id>.m4a  and  src/content/audio-manifest.json (list of ids). Voices: slot 0 Daniel (male), slot 1 Shelley (female).
// The clips are SYNTHETIC speech, not recordings of a person. Replace any clip with a human recording of the same name to upgrade it.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import * as P from '../src/content/parse';
import { clipId, norm } from '../src/engines/clips';
import { LAB } from '../src/engines/pools';

const root = resolve(import.meta.dirname, '..');
const read = (n: string) => readFileSync(join(root, 'content', `${n}.txt`), 'utf8');
const VOICES = ['Daniel', 'Shelley (English (UK))'];
const RATE = '160'; const BITRATE = '32000';

const items = new Map<string, { text: string; slot: number }>();
const add = (text: string | undefined, slot = 0) => { if (!text) return; const t = norm(text); if (t.length < 1) return; items.set(clipId(t, slot), { text: t, slot }); };

const vocab = P.parseVocab(read('vocab')); const phrases = P.parsePhrases(read('phrases')); const dialogues = P.parseDialogues(read('dialogues'));
const pron = P.parsePronunciation(read('pronunciation')); const sp = P.parseSpeaking(read('ielts_speaking')); const listen = P.parseListening(read('listening'));
for (const w of vocab) { add(w.word); add(`${w.word}. ${w.example}`); }
for (const s of phrases) for (const p of s.phrases) add(p.en);
for (const d of dialogues) for (const l of d.lines) add(l.text, l.learner ? 0 : 1);
for (const u of listen) { const sps = [...new Set(u.lines.map((l) => l.speaker))]; for (const l of u.lines) add(l.text, sps.indexOf(l.speaker) % 2); }
for (const p of pron.pairs) { add(p.a); add(p.b); } for (const w of pron.stress) add(w.word); for (const t of pron.tips) for (const w of t.words) add(w);
for (const t of sp.part1) for (const q of t.questions) { add(q.text, 1); add(q.sample, 0); }
for (const t of sp.part3) for (const q of t.questions) add(q.text, 1);
for (const c of sp.cards) { add(`${c.prompt}. You should say: ${c.points.join('. ')}`, 1); add(`Now, I'm going to give you a topic. ${c.prompt}. You have one minute to prepare.`, 1); add(c.prompt, 1); add(c.sample.join(' '), 0); if (c.followUp) add(c.followUp, 1); }
for (const x of LAB) add(x.speak);
for (const b of sp.banks) for (const ph of b.phrases) add(ph);

const outDir = join(root, 'public', 'audio'); mkdirSync(outDir, { recursive: true });
const chars = [...items.values()].reduce((a, i) => a + i.text.length, 0);
console.log(`${items.size} clips, ${chars} characters (~${Math.round(chars / 15 / 60)} min of speech)`);
if (process.argv.includes('--dry')) process.exit(0);

const tmp = join(tmpdir(), 'ielts-audio'); mkdirSync(tmp, { recursive: true });
let made = 0; let skipped = 0; let failed = 0;
const run = promisify(execFile);
const queue = [...items.entries()];
async function worker() {
  for (let job = queue.shift(); job; job = queue.shift()) {
    const [id, it] = job; const out = join(outDir, `${id}.m4a`); if (existsSync(out)) { skipped++; continue; }
    const aiff = join(tmp, `${id}.aiff`); const part = `${out}.part`;
    try { await run('say', ['-v', VOICES[it.slot], '-r', RATE, '-o', aiff, it.text]); await run('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', BITRATE, '-c', '1', aiff, part]); renameSync(part, out); made++; }
    catch (e) { failed++; console.error('failed:', it.text.slice(0, 50), (e as Error).message.slice(0, 80)); }
    finally { rmSync(aiff, { force: true }); rmSync(part, { force: true }); }
    if ((made + failed) % 100 === 0) console.log(`  ${made} made…`);
  }
}
await Promise.all(Array.from({ length: 5 }, worker));
const ids = readdirSync(outDir).filter((f) => f.endsWith('.m4a')).map((f) => f.slice(0, -4)).filter((id) => items.has(id)).sort();
writeFileSync(join(root, 'src/content/audio-manifest.json'), JSON.stringify(ids));
console.log(`done: ${made} new, ${skipped} existing, ${failed} failed, manifest ${ids.length}`);
