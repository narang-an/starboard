const COLORS: Record<string, string> = {
  wordle: 'text-cyan',
  connections: 'text-coral',
  krillion: 'text-green',
};

/** Text color class for a game's name and scores. */
export const gameColor = (gameId: string): string => COLORS[gameId] ?? 'text-fg';
