import { describe, expect, it } from 'vitest';
import { parsePaste } from '../../games/parsePaste';
import { toScoreInserts } from './toScoreInserts';

describe('toScoreInserts', () => {
  it('maps parsed entries to rows and skips failures', () => {
    const entries = parsePaste('junk\nWordle 1,284 3/6\n\nKrillion #166 🦐\n360\n\n🏮🏮⬛🦑🦑🦑🫧');
    const rows = toScoreInserts(entries, '2026-12-28');

    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({
      game_id: 'wordle',
      puzzle_key: '1284',
      puzzle_date: '2024-12-24',
      raw_score: 3,
      normalized_score: 75,
      solved: true,
    });
    // Krillion has no puzzle date yet, so it falls back to today.
    expect(rows[1]).toMatchObject({
      game_id: 'krillion',
      puzzle_date: '2026-12-28',
      raw_score: 360,
      normalized_score: 51.43,
    });
  });

  it('drops a puzzle pasted twice', () => {
    const rows = toScoreInserts(parsePaste('Wordle 1,284 3/6\nWordle 1,284 4/6'));
    expect(rows).toHaveLength(1);
    expect(rows[0]?.raw_score).toBe(3);
  });
});
