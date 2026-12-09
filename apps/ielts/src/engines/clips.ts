import manifest from '@/content/audio-manifest.json';

/** Pre-rendered synthetic British voice clips (see scripts/make-audio.ts). Slot 0 = male voice, slot 1 = female voice. */
export const norm = (t: string) => t.replace(/\s+/g, ' ').trim();
export function cyrb53(str: string, seed = 0): number {
  let h1 = 0xdeadbeef ^ seed; let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) { const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}
export const clipId = (text: string, slot: number) => `c${cyrb53(`${slot}|${norm(text)}`).toString(36)}`;
const HAVE = new Set<string>(manifest as string[]);
export const clipCount = () => HAVE.size;
export function clipUrl(text: string, slot = 0): string | null { const id = clipId(text, slot); return HAVE.has(id) ? `${import.meta.env.BASE_URL}audio/${id}.m4a` : null; }
