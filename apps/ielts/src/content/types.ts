export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'] as const;
export type Level = (typeof LEVELS)[number];
export const LEVEL_INFO: Record<Level, { title: string; bn: string; band: string }> = {
  A1: { title: 'Beginner', bn: 'শুরুর স্তর', band: 'below band 3' },
  A2: { title: 'Elementary', bn: 'প্রাথমিক', band: 'band 3 – 4' },
  B1: { title: 'Intermediate', bn: 'মাঝারি', band: 'band 4.5 – 5.5' },
  B2: { title: 'Upper-intermediate', bn: 'উচ্চ-মাঝারি', band: 'band 6 – 7' },
  C1: { title: 'Advanced', bn: 'উন্নত', band: 'band 7.5+' },
};

export type Skill = 'vocabulary' | 'grammar' | 'speaking' | 'listening' | 'reading' | 'writing';
export const SKILLS: { id: Skill; en: string; bn: string; emoji: string }[] = [
  { id: 'vocabulary', en: 'Vocabulary', bn: 'শব্দভান্ডার', emoji: '📚' },
  { id: 'grammar', en: 'Grammar', bn: 'ব্যাকরণ', emoji: '🧩' },
  { id: 'speaking', en: 'Speaking', bn: 'বলা', emoji: '🎤' },
  { id: 'listening', en: 'Listening', bn: 'শোনা', emoji: '🎧' },
  { id: 'reading', en: 'Reading', bn: 'পড়া', emoji: '📖' },
  { id: 'writing', en: 'Writing', bn: 'লেখা', emoji: '✍️' },
];

export type QKind = 'mcq' | 'tfng' | 'ynng' | 'order' | 'type';
export interface Question {
  id: string; skill: Skill; kind: QKind; prompt: string; options: string[]; answer: number; accepted: string[]; explanation: string; tag: string;
  speak?: string; context?: string;
}
export const isCorrect = (q: Question, given: number | string): boolean => {
  if (q.kind === 'mcq' || q.kind === 'tfng' || q.kind === 'ynng') return given === q.answer;
  const g = normalise(String(given));
  return q.accepted.some((a) => normalise(a) === g);
};
export const correctText = (q: Question) => (q.kind === 'mcq' || q.kind === 'tfng' || q.kind === 'ynng' ? q.options[q.answer] : q.accepted[0]);
export const normalise = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s']/g, ' ').replace(/\s+/g, ' ').trim();

export interface Word { id: string; word: string; pos: string; level: Level; topic: string; meaning: string; bangla: string; example: string; synonyms: string[] }
export interface GrammarRule { text: string; example: string }
export interface GrammarUnit { id: string; title: string; level: Level; intro: string[]; rules: GrammarRule[]; questions: Question[] }
export interface Phrase { en: string; bn: string; tip: string }
export interface Situation { id: string; title: string; icon: string; level: Level; phrases: Phrase[] }
export interface DialogueLine { speaker: string; text: string; learner: boolean; wrongs: string[] }
export interface Dialogue { id: string; title: string; topic: string; level: Level; lines: DialogueLine[] }
export interface MinimalPair { a: string; b: string; note: string }
export interface StressWord { word: string; syllables: string[]; stressed: number; note: string }
export interface SoundTip { title: string; body: string; words: string[] }
export interface SpeakingQ { text: string; sample: string }
export interface Part1Topic { name: string; questions: SpeakingQ[] }
export interface CueCard { id: string; category: string; title: string; prompt: string; points: string[]; sample: string[]; followUp: string }
export interface Part3Set { topic: string; questions: SpeakingQ[] }
export interface PhraseBank { category: string; phrases: string[] }
export interface Passage { id: string; title: string; level: Level; minutes: number; topic: string; paragraphs: string[]; questions: Question[] }
export interface ListeningUnit { id: string; title: string; level: Level; part: number; scene: string; lines: { speaker: string; text: string }[]; questions: Question[] }
export type ChartType = 'bar' | 'line' | 'pie' | 'table';
export interface Series { name: string; values: number[] }
export interface Task1 { id: string; type: ChartType; title: string; prompt: string; unit: string; categories: string[]; series: Series[]; keyFeatures: string[]; model: string[] }
export interface Task2 { id: string; type: string; title: string; question: string; outline: string[]; model: string[] }
export interface LinkGroup { category: string; words: string[] }
