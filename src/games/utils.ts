const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

/**
 * Split a string into user-visible characters, dropping whitespace and emoji
 * variation selectors (U+FE0F) so "⬛️" and "⬛" compare equal.
 */
export function graphemes(text: string): string[] {
  const out: string[] = [];
  for (const { segment } of segmenter.segment(text)) {
    const clean = segment.replace(/️/g, '');
    if (clean.trim() !== '') out.push(clean);
  }
  return out;
}

/** Add `days` to an ISO date (YYYY-MM-DD) and return an ISO date. */
export function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Parse "1,284" or "1.284" into 1284. */
export function parseNumber(text: string): number {
  return Number(text.replace(/[,.\s]/g, ''));
}
