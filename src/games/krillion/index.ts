import { ParseError, type GamePlugin } from '../types';
import { addDays, graphemes, parseNumber } from '../utils';

/** A known puzzle number and its date; other puzzles are counted from it. */
const REFERENCE = { puzzle: 166, date: '2026-12-28' };

export type KrillionTier =
  | 'krillion'
  | 'deep_cut'
  | 'rare'
  | 'schooler'
  | 'too_clever'
  | 'plankton'
  | 'miss';

const TIERS: Record<string, { tier: KrillionTier; points: number }> = {
  '🦐': { tier: 'krillion', points: 100 },
  '🏮': { tier: 'deep_cut', points: 85 },
  '🦑': { tier: 'rare', points: 60 },
  '🐟': { tier: 'schooler', points: 30 },
  '🪝': { tier: 'too_clever', points: 15 },
  '🤡': { tier: 'too_clever', points: 15 }, // older shares
  '🫧': { tier: 'plankton', points: 10 },
  '⬛': { tier: 'miss', points: 0 },
  '❌': { tier: 'miss', points: 0 }, // older shares
};

const QUESTIONS = 7;
const MAX_SCORE = QUESTIONS * 100;

export const krillion: GamePlugin = {
  id: 'krillion',
  name: 'Krillion',
  url: 'https://krillion.io/',
  icon: '🦐',
  lowerIsBetter: false,
  headerPattern: /^Krillion\s+#[\d,.]+/im,

  parse(text) {
    const lines = text.split('\n').map((l) => l.trim());
    const headerIdx = lines.findIndex((l) => /^Krillion\s+#[\d,.]+/i.test(l));
    if (headerIdx === -1) throw new ParseError('Could not find "Krillion #<number>".');
    const puzzle = parseNumber(/#([\d,.]+)/.exec(lines[headerIdx]!)![1]!);

    const rest = lines.slice(headerIdx + 1);
    const totalLine = rest.find((l) => /^[\d,]+$/.test(l));
    if (!totalLine) throw new ParseError('Could not find the total score line.');
    const total = parseNumber(totalLine);

    const gridLine = rest.find((l) => {
      const g = graphemes(l);
      return g.length > 0 && g.every((c) => c in TIERS);
    });
    if (!gridLine) throw new ParseError('Could not find the tier emoji grid.');
    const tiles = graphemes(gridLine).map((c) => TIERS[c]!);
    const tileSum = tiles.reduce((sum, t) => sum + t.points, 0);

    const details: Record<string, unknown> = { tiers: tiles.map((t) => t.tier) };
    if (tileSum !== total) details.mismatch = { tileSum, reported: total };
    if (tiles.length !== QUESTIONS) details.unexpectedLength = tiles.length;

    return {
      gameId: 'krillion',
      puzzleKey: String(puzzle),
      puzzleDate: addDays(REFERENCE.date, puzzle - REFERENCE.puzzle),
      rawScore: total,
      solved: true,
      details,
    };
  },

  normalize(r) {
    return Math.min(100, (r.rawScore / MAX_SCORE) * 100);
  },
};
