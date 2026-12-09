import { CATALOG, type Item, type Module } from './catalog';
import { LEVELS, type Level } from './types';

export type Track = 'spoken' | 'ielts';
export interface PlanTask { id: string; label: string; to: string; item?: Item }
export interface PlanDay { day: number; title: string; tasks: PlanTask[] }
export interface PlanWeek { week: number; theme: string; days: PlanDay[] }

const idx = (l: Level) => LEVELS.indexOf(l);
const take = (mods: Module[], level: Level, used: Set<string>, band = 1): Item | undefined => {
  const pool = CATALOG.filter((i) => mods.includes(i.module));
  const ok = pool.filter((i) => !used.has(i.key) && (!i.level || Math.abs(idx(i.level) - idx(level)) <= band));
  const pick = ok.find((i) => !i.level || idx(i.level) >= idx(level) - 1) ?? pool.find((i) => !used.has(i.key));
  if (pick) used.add(pick.key); else { const again = pool[used.size % Math.max(1, pool.length)]; return again; }
  return pick;
};
const task = (i: Item | undefined, fallbackTo: string, label: string): PlanTask => (i ? { id: i.key, label: i.title, to: i.to, item: i } : { id: `x:${label}`, label, to: fallbackTo });

/** Builds a self-study plan from the available content. Spoken: 8 weeks x 5 days. IELTS: 12 weeks x 6 days. */
export function buildPlan(track: Track, level: Level): PlanWeek[] {
  const used = new Set<string>(); const weeks: PlanWeek[] = [];
  if (track === 'spoken') {
    const themes = ['Everyday basics', 'Talking about yourself', 'Getting things done', 'Past and future', 'Opinions and reasons', 'Telephone and work', 'Travel and problems', 'Fluency and review'];
    themes.forEach((theme, w) => {
      const days: PlanDay[] = [];
      for (let d = 1; d <= 5; d++) {
        const tasks: PlanTask[] = [];
        if (d % 2 === 1) tasks.push(task(take(['grammar'], level, used), '/grammar', 'Grammar'));
        tasks.push(task(take(['phrases'], level, used), '/phrases', 'Phrase Lab'));
        tasks.push(task(take(['dialogues'], level, used), '/dialogues', 'Dialogue'));
        tasks.push({ id: `x:vocab-w${w}d${d}`, label: 'Vocabulary: 10 new words (Flashcards)', to: '/vocabulary' });
        if (d === 5) tasks.push({ id: `x:pron-w${w}`, label: 'Pronunciation: minimal pairs', to: '/pronunciation' });
        days.push({ day: d, title: d === 5 ? 'Review and speak' : `Day ${d}`, tasks });
      }
      weeks.push({ week: w + 1, theme, days });
    });
    return weeks;
  }
  const themes = ['Know the test', 'Familiar topics', 'Describing and comparing', 'Opinions and arguments', 'Charts and data', 'Academic reading', 'Longer speaking', 'Essay structure', 'Listening accuracy', 'Fluency and range', 'Timed practice', 'Final review'];
  themes.forEach((theme, w) => {
    const days: PlanDay[] = [];
    const plan: [string, Module[], string][] = [
      ['Reading', ['reading'], '/reading'], ['Listening', ['listening'], '/listening'], ['Speaking', ['speaking1', 'speaking2'], '/speaking'], ['Writing', w % 2 ? ['task2'] : ['task1', 'task2'], '/writing'], ['Grammar and vocabulary', ['grammar'], '/grammar'],
    ];
    plan.forEach(([name, mods, to], d) => {
      const tasks: PlanTask[] = [task(take(mods, level, used, 2), to, name)];
      if (name === 'Speaking' && w % 2 === 1) tasks.push(task(take(['speaking3'], level, used), '/speaking', 'Part 3'));
      tasks.push({ id: `x:vocab-w${w}d${d}`, label: 'Academic vocabulary: 10 words', to: '/vocabulary' });
      days.push({ day: d + 1, title: name, tasks });
    });
    days.push({ day: 6, title: w >= 10 || w % 4 === 3 ? 'Mock test' : 'Review mistakes', tasks: [{ id: `x:mock-w${w}`, label: w >= 10 || w % 4 === 3 ? 'Take a mock test (reading + listening)' : 'Redo the questions you got wrong', to: w >= 10 || w % 4 === 3 ? '/mock' : '/progress' }] });
    weeks.push({ week: w + 1, theme, days });
  });
  return weeks;
}
