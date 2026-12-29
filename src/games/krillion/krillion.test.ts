import { describe, expect, it } from 'vitest';
import { krillion } from '.';

const SAMPLE = 'Krillion #166 🦐\n360\n\n🏮🏮⬛🦑🦑🦑🫧';

describe('krillion', () => {
  it('parses the sample share text', () => {
    const r = krillion.parse(SAMPLE);
    expect(r).toMatchObject({
      puzzleKey: '166',
      puzzleDate: '2026-12-28',
      rawScore: 360,
      details: {
        tiers: ['deep_cut', 'deep_cut', 'miss', 'rare', 'rare', 'rare', 'plankton'],
      },
    });
    expect(r.details.mismatch).toBeUndefined();
    expect(r.details.unexpectedLength).toBeUndefined();
    expect(krillion.normalize(r)).toBeCloseTo(51.43, 2);
  });

  it('counts puzzle dates from the reference puzzle', () => {
    expect(krillion.parse('Krillion #165\n0\n\n⬛⬛⬛⬛⬛⬛⬛').puzzleDate).toBe('2026-12-27');
    expect(krillion.parse('Krillion #200\n0\n\n⬛⬛⬛⬛⬛⬛⬛').puzzleDate).toBe('2027-01-31');
  });

  it('ignores the decorative shrimp in the header', () => {
    // The header emoji must not be mistaken for the grid.
    const r = krillion.parse('Krillion #200 🦐\n700\n\n🦐🦐🦐🦐🦐🦐🦐');
    expect(r.details.tiers).toHaveLength(7);
    expect(krillion.normalize(r)).toBe(100);
  });

  it('accepts the older emoji and variation selectors', () => {
    const r = krillion.parse('Krillion #50 🦐\n15\n\n🤡❌️⬛️❌⬛⬛⬛');
    expect(r.details.tiers).toEqual(['too_clever', 'miss', 'miss', 'miss', 'miss', 'miss', 'miss']);
    expect(r.details.mismatch).toBeUndefined();
  });

  it('trusts the reported total but flags a mismatch', () => {
    const r = krillion.parse('Krillion #166 🦐\n400\n\n🏮🏮⬛🦑🦑🦑🫧');
    expect(r.rawScore).toBe(400);
    expect(r.details.mismatch).toEqual({ tileSum: 360, reported: 400 });
  });

  it('flags an unexpected number of tiles', () => {
    expect(krillion.parse('Krillion #1\n170\n\n🦐🦑🫧').details.unexpectedLength).toBe(3);
  });

  it('rejects text without a total', () => {
    expect(() => krillion.parse('Krillion #166 🦐\n\n🏮🏮⬛🦑🦑🦑🫧')).toThrow();
  });
});
