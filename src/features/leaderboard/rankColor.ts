const COLORS: Record<number, string> = { 1: 'text-green', 2: 'text-cyan', 3: 'text-coral' };

/** Text color for a rank; muted when unranked. */
export const rankColor = (rank: number | null): string => (rank === null ? 'text-muted' : (COLORS[rank] ?? 'text-fg'));
