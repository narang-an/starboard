import { describe, expect, it } from 'vitest';
import { connections } from '.';

describe('connections', () => {
  it('parses a solve with one mistake', () => {
    const r = connections.parse(
      'Connections\nPuzzle #512\n🟨🟨🟨🟨\n🟩🟪🟩🟩\n🟩🟩🟩🟩\n🟦🟦🟦🟦\n🟪🟪🟪🟪',
    );
    expect(r).toMatchObject({
      puzzleKey: '512',
      puzzleDate: '2024-11-04',
      rawScore: 1,
      solved: true,
      details: { groupOrder: ['yellow', 'green', 'blue', 'purple'], purpleFirst: false },
    });
    expect(connections.normalize(r)).toBe(75);
  });

  it('parses a perfect game, purple first', () => {
    const r = connections.parse(
      'Connections\nPuzzle #512\n🟪🟪🟪🟪\n🟦🟦🟦🟦\n🟩🟩🟩🟩\n🟨🟨🟨🟨',
    );
    expect(r.rawScore).toBe(0);
    expect(r.details.purpleFirst).toBe(true);
    expect(connections.normalize(r)).toBe(100);
  });

  it('parses a loss', () => {
    const r = connections.parse(
      'Connections\nPuzzle #512\n🟨🟨🟨🟨\n🟩🟪🟩🟩\n🟩🟦🟩🟩\n🟦🟪🟦🟦\n🟪🟩🟪🟪',
    );
    expect(r.solved).toBe(false);
    expect(r.rawScore).toBe(4);
    expect(r.details.groupsSolved).toBe(1);
    expect(connections.normalize(r)).toBe(0);
  });

  it('rejects text without a grid', () => {
    expect(() => connections.parse('Connections\nPuzzle #512')).toThrow();
  });
});
