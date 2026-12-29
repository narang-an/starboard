import { describe, expect, it } from 'vitest';
import { periodStart } from './dates';
import { rankGroup, type RankableScore } from './ranking';

const s = (user_id: string, game_id: string, puzzle_date: string, normalized_score: number): RankableScore => ({
  user_id,
  game_id,
  puzzle_date,
  normalized_score,
});

const D1 = '2026-12-27';
const D2 = '2026-12-28';

const scores = [
  s('ann', 'wordle', D1, 75),
  s('ann', 'wordle', D2, 60),
  s('ann', 'krillion', D2, 50),
  s('bob', 'wordle', D1, 90),
  s('bob', 'wordle', D2, 60),
  s('cat', 'krillion', D2, 80),
];
const members = ['ann', 'bob', 'cat', 'dan'];

describe('rankGroup', () => {
  it('ranks one game by average', () => {
    const table = rankGroup(scores, members, 'wordle');
    expect(table).toEqual([
      { userId: 'bob', rank: 1, score: 75, played: 2 },
      { userId: 'ann', rank: 2, score: 67.5, played: 2 },
      { userId: 'cat', rank: null, score: null, played: 0 },
      { userId: 'dan', rank: null, score: null, played: 0 },
    ]);
  });

  it('ranks overall by the mean of per-game averages', () => {
    const table = rankGroup(scores, members, null);
    // ann: mean(67.5, 50) = 58.75; bob: 75; cat: 80
    expect(table.map((r) => [r.userId, r.rank, r.score])).toEqual([
      ['cat', 1, 80],
      ['bob', 2, 75],
      ['ann', 3, 58.75],
      ['dan', null, null],
    ]);
  });

  it('gives tied players the same rank and skips the next', () => {
    const table = rankGroup(
      [s('a', 'wordle', D1, 60), s('b', 'wordle', D1, 60), s('c', 'wordle', D1, 40)],
      ['a', 'b', 'c'],
      'wordle',
    );
    expect(table.map((r) => r.rank)).toEqual([1, 1, 3]);
  });

  it('ignores scores from people outside the group', () => {
    const table = rankGroup([s('stranger', 'wordle', D1, 100)], ['ann'], null);
    expect(table).toEqual([{ userId: 'ann', rank: null, score: null, played: 0 }]);
  });
});

describe('periodStart', () => {
  it('computes the first day of each period', () => {
    expect(periodStart('today', D2)).toBe(D2);
    expect(periodStart('month', D2)).toBe('2026-12-01');
    expect(periodStart('month', '2027-01-01')).toBe('2027-01-01');
    expect(periodStart('all', D2)).toBeNull();
  });
});
