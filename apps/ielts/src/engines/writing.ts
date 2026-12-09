export interface Finding { good: boolean; text: string }
export interface WritingReport { words: number; sentences: number; paragraphs: number; linkersUsed: string[]; findings: Finding[] }
export const countWords = (t: string) => (t.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) ?? []).length;
const STOP = new Set('the a an and or but of to in on at for with by from is are was were be been it its this that these those as than their there they have has had not can will would should may more people which who also so if i we you he she'.split(' '));
const INFORMAL = ['a lot of', 'lots of', 'kids', 'guys', 'stuff', 'things like that', 'very', 'really', 'good thing', 'bad thing', 'get ', 'gonna', 'wanna', 'okay'];
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** A simple offline rule-based checker. It measures length, structure, linking words, repetition and register. It never judges ideas or grammar and never gives a band. */
export function analyseWriting(text: string, o: { minWords: number; linkWords: string[]; task1: boolean }): WritingReport {
  const words = countWords(text); const trimmed = text.trim(); const lower = ` ${trimmed.toLowerCase()} `;
  const paras = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim()).length : 0;
  const sents = trimmed ? trimmed.split(/[.!?]+/).filter((s) => countWords(s) > 2).length : 0;
  const used = o.linkWords.filter((l) => { const w = l.toLowerCase(); return (w.includes(' ') || w.length > 3) && new RegExp(`[^a-z]${esc(w)}[^a-z]`).test(lower); });
  const f: Finding[] = [];
  if (!words) return { words: 0, sentences: 0, paragraphs: 0, linkersUsed: [], findings: [{ good: false, text: 'Write something first.' }] };
  f.push(words >= o.minWords ? { good: true, text: `${words} words: meets the minimum of ${o.minWords}.` } : { good: false, text: `${words} words: ${o.minWords - words} short of the minimum of ${o.minWords}. A short answer loses marks for task response.` });
  if (words > o.minWords * 1.6) f.push({ good: false, text: 'Quite long. Over-long answers waste time; focus on clear key points.' });
  const want = o.task1 ? 3 : 4;
  f.push(paras >= want ? { good: true, text: `${paras} paragraphs: clear structure.` } : { good: false, text: `Only ${paras} paragraph${paras === 1 ? '' : 's'}. Aim for at least ${want} (${o.task1 ? 'intro, overview, details' : 'introduction, two body paragraphs, conclusion'}). Leave a blank line between paragraphs.` });
  if (o.task1) {
    f.push(/overall|in general|it is clear|as can be seen/.test(lower) ? { good: true, text: 'Has an overview sentence.' } : { good: false, text: 'No overview found. Add one sentence such as "Overall, ..." that states the main trend or biggest difference.' });
    f.push((text.match(/\d/g) ?? []).length >= 4 ? { good: true, text: 'Uses figures from the chart to support points.' } : { good: false, text: 'Include more exact figures from the chart.' });
    if (/ i think | i believe /.test(lower)) f.push({ good: false, text: 'Task 1 is factual: avoid giving opinions.' });
  } else {
    f.push(/in conclusion|to sum up|to conclude|overall,|all things considered/.test(lower) ? { good: true, text: 'Has a conclusion.' } : { good: false, text: 'No clear conclusion. Finish with "In conclusion, ...".' });
    f.push(/in my opinion|i believe|i agree|i disagree|in my view|i think|this essay/.test(lower) ? { good: true, text: 'Your position is stated.' } : { good: false, text: 'State your position clearly in the introduction.' });
  }
  if (used.length >= 4) f.push({ good: true, text: `Good range of linking words: ${used.slice(0, 6).join(', ')}.` });
  else if (used.length) f.push({ good: false, text: `Linking words used: ${used.join(', ')}. Try to use at least 4 different ones.` });
  else f.push({ good: false, text: 'No linking words found. Add some from the Linking Words list.' });
  const counts = new Map<string, number>();
  for (const m of lower.match(/[a-z][a-z'-]{3,}/g) ?? []) if (!STOP.has(m)) counts.set(m, (counts.get(m) ?? 0) + 1);
  const rep = [...counts].filter(([, n]) => n >= 5).sort((a, b) => b[1] - a[1]);
  f.push(rep.length ? { good: false, text: `Repeated often: ${rep.slice(0, 4).map(([w, n]) => `"${w}" x${n}`).join(', ')}. Use synonyms or pronouns.` } : { good: true, text: 'No obviously over-used words.' });
  if (sents) { const avg = words / sents; f.push(avg < 10 ? { good: false, text: `Sentences are short (average ${avg.toFixed(1)} words). Combine ideas with "although", "which", "because".` } : avg > 32 ? { good: false, text: `Sentences are very long (average ${avg.toFixed(1)} words). Split some.` } : { good: true, text: `Sentence length is balanced (average ${avg.toFixed(1)} words).` }); }
  const contr = (lower.match(/\b\w+n't\b|\b\w+'(re|ve|ll|d|m)\b/g) ?? []).length;
  if (contr) f.push({ good: false, text: `Contractions found (${contr}). Write "do not", "it is" in formal writing.` });
  const inf = INFORMAL.filter((i) => lower.includes(` ${i}`)).map((i) => i.trim());
  if (inf.length) f.push({ good: false, text: `Informal words to replace: ${inf.slice(0, 5).join(', ')}.` });
  return { words, sentences: sents, paragraphs: paras, linkersUsed: used, findings: f };
}
