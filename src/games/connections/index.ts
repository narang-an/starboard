import { ParseError, type GamePlugin } from '../types';
import { addDays, graphemes, parseNumber } from '../utils';

/** Connections puzzle #1 was published on this date. */
const EPOCH = '2023-06-12';

const COLORS: Record<string, string> = {
  '🟨': 'yellow',
  '🟩': 'green',
  '🟦': 'blue',
  '🟪': 'purple',
};

const MAX_MISTAKES = 4;

export const connections: GamePlugin = {
  id: 'connections',
  name: 'Connections',
  url: 'https://www.nytimes.com/games/connections',
  icon: '🟪',
  lowerIsBetter: true,
  headerPattern: /^Connections\s*\n\s*Puzzle\s+#[\d,.]+/im,

  parse(text) {
    const m = /Puzzle\s+#([\d,.]+)/i.exec(text);
    if (!m?.[1]) throw new ParseError('Could not find "Puzzle #<number>".');
    const puzzle = parseNumber(m[1]);

    const rows = text
      .split('\n')
      .map(graphemes)
      .filter((g) => g.length === 4 && g.every((c) => c in COLORS));
    if (rows.length === 0) throw new ParseError('Could not find the color grid.');

    const groups: string[] = [];
    let mistakes = 0;
    for (const row of rows) {
      if (row.every((c) => c === row[0])) groups.push(COLORS[row[0]!]!);
      else mistakes++;
    }
    const solved = groups.length === 4;

    return {
      gameId: 'connections',
      puzzleKey: String(puzzle),
      puzzleDate: addDays(EPOCH, puzzle - 1),
      rawScore: mistakes,
      solved,
      details: { groupOrder: groups, groupsSolved: groups.length, purpleFirst: groups[0] === 'purple' },
    };
  },

  normalize(r) {
    if (!r.solved) return 0;
    return Math.max(0, 100 - (100 / MAX_MISTAKES) * r.rawScore);
  },
};
