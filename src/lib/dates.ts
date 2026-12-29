/** Today's date in the browser's local timezone, as YYYY-MM-DD. */
export function todayLocal(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export type Period = 'today' | 'week' | 'month' | 'all';

export const PERIODS: { id: Period; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: '7 days' },
  { id: 'month', label: '30 days' },
  { id: 'all', label: 'All time' },
];

/** First puzzle date (inclusive) for a period, or null for all time. */
export function periodStart(period: Period, today: string = todayLocal()): string | null {
  const back = { today: 0, week: 6, month: 29, all: null }[period];
  if (back === null) return null;
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - back);
  return d.toISOString().slice(0, 10);
}

/** "Dec 29", or "Dec 29, 2025" when it isn't this year. */
export function formatDay(iso: string, today: string = todayLocal()): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
    year: iso.slice(0, 4) === today.slice(0, 4) ? undefined : 'numeric',
  });
}
