export interface ParsedResult {
  gameId: string;
  /** Puzzle number or ISO date, unique per game. */
  puzzleKey: string;
  /** ISO date (YYYY-MM-DD) the puzzle belongs to, or null if it can't be derived from the text. */
  puzzleDate: string | null;
  /** Score in the game's own units (guesses, mistakes, points, ...). */
  rawScore: number;
  solved: boolean;
  details: Record<string, unknown>;
}

export interface GamePlugin {
  id: string;
  name: string;
  url: string;
  icon: string;
  /** True if a smaller rawScore is better (e.g. Wordle guesses). Display only. */
  lowerIsBetter: boolean;
  /**
   * Matches the first line of this game's share text. Used both to detect the game
   * and to split a multi-game paste. Must not use the `g` flag; callers add it.
   */
  headerPattern: RegExp;
  /** Parse a single block of share text. Throws ParseError on bad input. */
  parse(text: string): ParsedResult;
  /** Map a parsed result onto 0–100, higher is better. */
  normalize(result: ParsedResult): number;
}

export class ParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ParseError';
  }
}
