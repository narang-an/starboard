import { connections } from './connections';
import { krillion } from './krillion';
import type { GamePlugin } from './types';
import { wordle } from './wordle';

// TimeGuesser will be added once we have real share-text samples.
export const GAMES: GamePlugin[] = [wordle, connections, krillion];

export const GAMES_BY_ID: Record<string, GamePlugin> = Object.fromEntries(
  GAMES.map((g) => [g.id, g]),
);
