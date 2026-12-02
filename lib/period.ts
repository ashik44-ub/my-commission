/**
 * Commission periods (v15 — the user's confirmed system, 2026-12-02).
 *
 * A commission period runs from the 20th of a month to the 19th of the
 * next month, inclusive both ends — e.g. 20 Nov 2026 – 19 Dec 2026.
 * A date belongs to the period that starts on the most recent 20th on or
 * before it: day >= 20 → the period starting this month's 20th;
 * day < 20 → the period starting last month's 20th. So a collection dated
 * the 19th counts in the period ending that day, and one dated the 20th
 * counts in the new period.
 *
 * A period is identified by its start date ("yyyy-MM-20"). All dates here
 * are plain yyyy-MM-dd strings (as stored on bills/postings/entries), so
 * string comparison is chronological comparison.
 */

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function toIsoDate(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

function partsOf(dateStr: string): { y: number; m: number; d: number } {
  return {
    y: Number(dateStr.slice(0, 4)),
    m: Number(dateStr.slice(5, 7)),
    d: Number(dateStr.slice(8, 10)),
  };
}

/** Start date ("yyyy-MM-20") of the period containing the given date. */
export function periodStartOf(dateStr: string): string {
  const { y, m, d } = partsOf(dateStr);
  if (d >= 20) return `${y}-${pad(m)}-20`;
  // Previous month's 20th (Date.UTC handles the January year wrap).
  return toIsoDate(new Date(Date.UTC(y, m - 2, 20)));
}

/** End date ("yyyy-MM-19", next month) of the period starting at `start`. */
export function periodEndOf(start: string): string {
  const { y, m } = partsOf(start);
  // Month index m (0-based) is the month after the start month.
  return toIsoDate(new Date(Date.UTC(y, m, 19)));
}

/** Move a period start by whole periods (months). */
export function shiftPeriod(start: string, offset: number): string {
  const { y, m } = partsOf(start);
  return toIsoDate(new Date(Date.UTC(y, m - 1 + offset, 20)));
}

/** Start date of the period containing today (local date). */
export function currentPeriodStart(now: Date = new Date()): string {
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  return periodStartOf(today);
}

/** True when the date falls inside the period starting at `start`. */
export function dateInPeriod(dateStr: string, start: string): boolean {
  return dateStr >= start && dateStr <= periodEndOf(start);
}

/** "20 Nov – 19 Dec 2026" (year on both ends when the period spans years). */
export function periodLabel(start: string): string {
  const end = periodEndOf(start);
  const s = partsOf(start);
  const e = partsOf(end);
  const startPart = `20 ${MONTH_NAMES[s.m - 1]}${s.y !== e.y ? ` ${s.y}` : ''}`;
  const endPart = `19 ${MONTH_NAMES[e.m - 1]} ${e.y}`;
  return `${startPart} – ${endPart}`;
}

/** Short label for chart axes, e.g. "20 Nov". */
export function periodShortLabel(start: string): string {
  const s = partsOf(start);
  return `20 ${MONTH_NAMES[s.m - 1]}`;
}

/**
 * Every period that has any of the given dates, plus the current period,
 * newest first — the options for the period pickers.
 */
export function periodsFromDates(dates: string[]): string[] {
  const starts = new Set<string>();
  for (const d of dates) {
    if (typeof d === 'string' && d.length === 10) starts.add(periodStartOf(d));
  }
  starts.add(currentPeriodStart());
  return Array.from(starts).sort().reverse();
}
