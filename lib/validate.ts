/**
 * Shared date/month validators. These used to live in
 * app/api/bills/route.ts, but Next.js rejects non-handler exports from a
 * route file ("isValidDateString is not a valid Route export field"), so
 * they moved here. Behaviour is unchanged.
 */

export function isValidDateString(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/**
 * A commission-period start date (v15): a real date on the 20th,
 * "yyyy-MM-20". See lib/period.ts for the period system.
 */
export function isValidPeriodStart(value: string | null): value is string {
  return value !== null && value.endsWith('-20') && isValidDateString(value);
}
