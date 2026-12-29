const COLORS: Record<string, string> = {
  wordle: 'text-green',
  connections: 'text-purple',
  krillion: 'text-orange',
};

/** Text color class for a game's name and scores. */
export const gameColor = (gameId: string): string => COLORS[gameId] ?? 'text-fg';
