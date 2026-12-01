export const GRADES = ["5", "6", "7", "8", "9", "10", "11", "12", "13", "Ausbildung/Uni"] as const;
export const gradeLabel = (g: string) => (/^\d+$/.test(g) ? `Klasse ${g}` : g);

/** Gut bewertete Zettel bekommen eine Outline */
export const OUTLINE_MIN_AVG = 4;
export const OUTLINE_MIN_COUNT = 3;
export const isTopRated = (avg: number, count: number) => count >= OUTLINE_MIN_COUNT && avg >= OUTLINE_MIN_AVG;

export const QUEUE_INTERVAL_MIN = 10;
export const QUEUE_COOLDOWN_MIN = 60;

/** Level n braucht insgesamt 50·n·(n−1) XP */
export function levelInfo(xp: number) {
  let level = 1;
  while (50 * (level + 1) * level <= xp) level++;
  const start = 50 * level * (level - 1);
  const next = 50 * (level + 1) * level;
  return { level, progress: (xp - start) / (next - start), toNext: next - xp };
}

export const MAX_FILE_MB = 10;
