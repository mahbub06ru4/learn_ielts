import { DIALOGUES, GRAMMAR, LISTENING, PASSAGES, SITUATIONS, SPEAKING, WRITING } from './index';
import type { Level, Skill } from './types';

export type Module = 'grammar' | 'phrases' | 'dialogues' | 'speaking1' | 'speaking2' | 'speaking3' | 'listening' | 'reading' | 'task1' | 'task2';
export interface Item { key: string; module: Module; id: string; title: string; level?: Level; skill: Skill; to: string; minutes: number }
export const MODULES: { id: Module; en: string; bn: string }[] = [
  { id: 'grammar', en: 'Grammar unit', bn: 'ব্যাকরণ ইউনিট' }, { id: 'phrases', en: 'Phrase Lab situation', bn: 'Phrase Lab' }, { id: 'dialogues', en: 'Dialogue role-play', bn: 'সংলাপ অভিনয়' },
  { id: 'speaking1', en: 'IELTS Speaking Part 1', bn: 'IELTS Speaking Part 1' }, { id: 'speaking2', en: 'IELTS Speaking Part 2 cue card', bn: 'IELTS Speaking Part 2' }, { id: 'speaking3', en: 'IELTS Speaking Part 3', bn: 'IELTS Speaking Part 3' },
  { id: 'listening', en: 'IELTS Listening', bn: 'IELTS Listening' }, { id: 'reading', en: 'IELTS Reading', bn: 'IELTS Reading' }, { id: 'task1', en: 'IELTS Writing Task 1', bn: 'IELTS Writing Task 1' }, { id: 'task2', en: 'IELTS Writing Task 2', bn: 'IELTS Writing Task 2' },
];
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const p1id = (name: string) => slug(name); export const p3id = (topic: string) => slug(topic);

export const CATALOG: Item[] = [
  ...GRAMMAR.map((g): Item => ({ key: `grammar:${g.id}`, module: 'grammar', id: g.id, title: g.title, level: g.level, skill: 'grammar', to: `/grammar/${g.id}`, minutes: 20 })),
  ...SITUATIONS.map((s): Item => ({ key: `phrases:${s.id}`, module: 'phrases', id: s.id, title: s.title, level: s.level, skill: 'speaking', to: `/phrases/${s.id}`, minutes: 15 })),
  ...DIALOGUES.map((d): Item => ({ key: `dialogues:${d.id}`, module: 'dialogues', id: d.id, title: d.title, level: d.level, skill: 'speaking', to: `/dialogues/${d.id}`, minutes: 10 })),
  ...SPEAKING.part1.map((p): Item => ({ key: `speaking1:${p1id(p.name)}`, module: 'speaking1', id: p1id(p.name), title: `Part 1: ${p.name}`, skill: 'speaking', to: `/speaking/part1/${p1id(p.name)}`, minutes: 10 })),
  ...SPEAKING.cards.map((c): Item => ({ key: `speaking2:${c.id}`, module: 'speaking2', id: c.id, title: `Part 2: ${c.title}`, skill: 'speaking', to: `/speaking/part2/${c.id}`, minutes: 10 })),
  ...SPEAKING.part3.map((p): Item => ({ key: `speaking3:${p3id(p.topic)}`, module: 'speaking3', id: p3id(p.topic), title: `Part 3: ${p.topic}`, skill: 'speaking', to: `/speaking/part3/${p3id(p.topic)}`, minutes: 10 })),
  ...LISTENING.map((l): Item => ({ key: `listening:${l.id}`, module: 'listening', id: l.id, title: l.title, level: l.level, skill: 'listening', to: `/listening/${l.id}`, minutes: 12 })),
  ...PASSAGES.map((p): Item => ({ key: `reading:${p.id}`, module: 'reading', id: p.id, title: p.title, level: p.level, skill: 'reading', to: `/reading/${p.id}`, minutes: p.minutes })),
  ...WRITING.task1.map((t): Item => ({ key: `task1:${t.id}`, module: 'task1', id: t.id, title: t.title, skill: 'writing', to: `/writing/task1/${t.id}`, minutes: 20 })),
  ...WRITING.task2.map((t): Item => ({ key: `task2:${t.id}`, module: 'task2', id: t.id, title: t.title, skill: 'writing', to: `/writing/task2/${t.id}`, minutes: 40 })),
];
export const ITEM_MAP = new Map(CATALOG.map((i) => [i.key, i]));
