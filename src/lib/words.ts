import type { Word } from "@/content/types";

/** The Monday of a date's week, as YYYY-MM-DD in local time. */
export function mondayOf(date: Date): string {
  const d = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() - ((date.getDay() + 6) % 7),
  );
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-");
}

/** The word to show now: the latest scheduled one, or the first unscheduled one. */
export function currentWord(words: Word[], today = new Date()): Word | undefined {
  const now = mondayOf(today);
  const due = words
    .filter((w) => w.week && w.week <= now)
    .sort((a, b) => b.week.localeCompare(a.week));
  return due[0] ?? words.find((w) => !w.week) ?? words[0];
}

/** Words already used, or never scheduled. Future words stay a surprise. */
export function pastWords(words: Word[], today = new Date()): Word[] {
  const now = mondayOf(today);
  const current = currentWord(words, today);
  return words.filter((w) => w !== current && (!w.week || w.week <= now));
}
