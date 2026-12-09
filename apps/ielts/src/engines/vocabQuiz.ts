import { VOCAB, type Question, type Word } from '@/content';
import { mcq } from '@/content/parse';

export function rand(seed: number) { let a = seed || 1; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }
export function pick<T>(arr: T[], n: number, r: () => number): T[] { const c = [...arr]; const o: T[] = []; while (o.length < n && c.length) o.push(c.splice(Math.floor(r() * c.length), 1)[0]); return o; }

export function makeQuiz(words: Word[], kind: 'meaning' | 'bangla' | 'gap' | 'synonym', seed: number): Question[] {
  const r = rand(seed); const base = kind === 'synonym' ? words.filter((w) => w.synonyms.length) : words;
  return pick(base, 10, r).map((w, i): Question => {
    const others = pick(VOCAB.filter((x) => x.id !== w.id && x.pos === w.pos), 3, r); const id = `vq_${kind}_${seed}_${i}`;
    if (kind === 'meaning') return mcq(id, 'vocabulary', `"${w.word}" (${w.pos}) means…`, [w.meaning, ...others.map((o) => o.meaning)], 0, `${w.word} = ${w.meaning} (${w.bangla}). Example: ${w.example}`, 'vq', 0);
    if (kind === 'bangla') return mcq(id, 'vocabulary', `${w.bangla} — which English word?`, [w.word, ...others.map((o) => o.word)], 0, `${w.word}: ${w.meaning}. Example: ${w.example}`, 'vq', 0);
    if (kind === 'synonym') return mcq(id, 'vocabulary', `Which word is closest in meaning to "${w.word}"?`, [w.synonyms[0], ...others.map((o) => o.word).filter((x) => x !== w.synonyms[0])].slice(0, 4), 0, `${w.word} ≈ ${w.synonyms.join(', ')}`, 'vq', 0);
    const gap = w.example.replace(new RegExp(w.word, 'i'), '___');
    return gap === w.example ? mcq(id, 'vocabulary', `"${w.word}" means…`, [w.meaning, ...others.map((o) => o.meaning)], 0, w.example, 'vq', 0)
      : { id, skill: 'vocabulary', kind: 'type', prompt: gap, options: [], answer: 0, accepted: [w.word], explanation: `${w.word}: ${w.meaning} (${w.bangla})`, tag: 'vq', context: `${w.bangla} · ${w.meaning}` };
  });
}

