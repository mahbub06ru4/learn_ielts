const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9'\s-]/g, ' ').split(/\s+/).filter(Boolean);
export interface DictationResult { tokens: { word: string; ok: boolean }[]; extra: string[]; score: number }
/** Compares what the learner typed with the target sentence word by word (longest common subsequence). Score is the share of target words found in order. */
export function checkDictation(target: string, typed: string): DictationResult {
  const t = target.split(/\s+/).filter(Boolean); const tn = t.map((w) => words(w).join('')); const u = words(typed);
  const n = tn.length; const m = u.length; const L: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = tn[i] === u[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const ok = new Array(n).fill(false); const usedU = new Array(m).fill(false); let i = 0; let j = 0;
  while (i < n && j < m) { if (tn[i] === u[j]) { ok[i] = true; usedU[j] = true; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
  return { tokens: t.map((w, k) => ({ word: w, ok: ok[k] })), extra: u.filter((_, k) => !usedU[k]), score: n ? ok.filter(Boolean).length / n : 0 };
}
