/** Today's date in the browser's local timezone, as YYYY-MM-DD. */
export function todayLocal(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export type Period = 'today' | 'month' | 'all';

export const PERIODS: { id: Period; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'month', label: 'This month' },
  { id: 'all', label: 'All time' },
];

/** First puzzle date (inclusive) for a period, or null for all time. "month" is the calendar month. */
export function periodStart(period: Period, today: string = todayLocal()): string | null {
  switch (period) {
    case 'today':
      return today;
    case 'month':
      return `${today.slice(0, 7)}-01`;
    case 'all':
      return null;
  }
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
