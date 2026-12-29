import { describe, expect, it } from 'vitest';
import { wordle } from '.';

describe('wordle', () => {
  it('parses a win', () => {
    const r = wordle.parse('Wordle 1,284 3/6\n\n⬛🟨⬛⬛⬛\n🟩🟩⬛🟨⬛\n🟩🟩🟩🟩🟩');
    expect(r).toMatchObject({
      puzzleKey: '1284',
      puzzleDate: '2024-12-24',
      rawScore: 3,
      solved: true,
      details: { hardMode: false },
    });
    expect(wordle.normalize(r)).toBe(75);
  });

  it('parses a loss', () => {
    const r = wordle.parse('Wordle 1,284 X/6');
    expect(r.solved).toBe(false);
    expect(wordle.normalize(r)).toBe(0);
  });

  it('detects hard mode', () => {
    expect(wordle.parse('Wordle 1,284 4/6*').details.hardMode).toBe(true);
  });

  it('accepts numbers without separators', () => {
    expect(wordle.parse('Wordle 999 2/6').puzzleKey).toBe('999');
  });

  it('rejects text that is not Wordle', () => {
    expect(() => wordle.parse('hello')).toThrow();
  });
});
