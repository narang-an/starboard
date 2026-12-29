import { describe, expect, it } from 'vitest';
import { parsePaste } from './parsePaste';

describe('parsePaste', () => {
  it('splits a paste containing several games', () => {
    const text = `Wordle 1,284 3/6

⬛🟨⬛⬛⬛
🟩🟩🟩🟩🟩

Connections
Puzzle #512
🟨🟨🟨🟨
🟩🟩🟩🟩
🟦🟦🟦🟦
🟪🟪🟪🟪

Krillion #166 🦐
360

🏮🏮⬛🦑🦑🦑🫧`;

    const entries = parsePaste(text);
    expect(entries.map((e) => e.ok && e.game.id)).toEqual(['wordle', 'connections', 'krillion']);
  });

  it('reports leading text it does not recognize', () => {
    const entries = parsePaste('my score today!\nWordle 1,284 3/6');
    expect(entries[0]).toMatchObject({ ok: false, game: null });
    expect(entries[1]).toMatchObject({ ok: true });
  });

  it('reports a parse error for a recognized but broken block', () => {
    const [entry] = parsePaste('Krillion #166 🦐\n\nno grid here');
    expect(entry).toMatchObject({ ok: false });
    expect(entry?.game?.id).toBe('krillion');
  });

  it('returns nothing for blank input', () => {
    expect(parsePaste('   \n ')).toEqual([]);
  });
});
