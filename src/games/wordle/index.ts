import { ParseError, type GamePlugin } from '../types';
import { addDays, parseNumber } from '../utils';

/** Wordle #0 was published on this date. */
const EPOCH = '2021-06-19';

const LINE = /^Wordle\s+([\d,.]+)\s+([1-6X])\/6(\*?)/im;

const NORMALIZED: Record<string, number> = { 1: 100, 2: 90, 3: 75, 4: 60, 5: 40, 6: 20 };

export const wordle: GamePlugin = {
  id: 'wordle',
  name: 'Wordle',
  url: 'https://www.nytimes.com/games/wordle',
  icon: '🟩',
  lowerIsBetter: true,
  headerPattern: /^Wordle\s+[\d,.]+\s+[1-6X]\/6/im,

  parse(text) {
    const m = LINE.exec(text);
    if (!m) throw new ParseError('Could not find a line like "Wordle 1,284 3/6".');
    const [, num = '', guessText = '', star] = m;
    const puzzle = parseNumber(num);
    const solved = guessText.toUpperCase() !== 'X';
    const guesses = solved ? Number(guessText) : 7;

    return {
      gameId: 'wordle',
      puzzleKey: String(puzzle),
      puzzleDate: addDays(EPOCH, puzzle),
      rawScore: guesses,
      solved,
      details: { hardMode: star === '*' },
    };
  },

  normalize(r) {
    return r.solved ? (NORMALIZED[r.rawScore] ?? 0) : 0;
  },
};
