import { addDays, fromKey, toKey } from "./dates";

export function currentStreak(completions: string[]): number {
  const set = new Set(completions);
  let d = new Date();
  if (!set.has(toKey(d))) d = addDays(d, -1);
  let count = 0;
  while (set.has(toKey(d))) {
    count++;
    d = addDays(d, -1);
  }
  return count;
}

export function bestStreak(completions: string[]): number {
  const keys = Array.from(new Set(completions)).sort();
  let best = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const k of keys) {
    const d = fromKey(k);
    if (prev && Math.round((d.getTime() - prev.getTime()) / 86400000) === 1) {
      run++;
    } else {
      run = 1;
    }
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

export function completionRate(completions: string[], days: Date[]): number {
  if (days.length === 0) return 0;
  const set = new Set(completions);
  const done = days.filter((d) => set.has(toKey(d))).length;
  return done / days.length;
}
