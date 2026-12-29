export interface RankableScore {
  user_id: string;
  game_id: string;
  puzzle_date: string;
  normalized_score: number;
}

/**
 * average: mean normalized score (for "overall", the mean of each game's average).
 * points:  each game and day, members are ranked and 1st place gets N points,
 *          2nd N−1, ... where N is the group size. Points are summed.
 */
export type RankMode = 'average' | 'points';

export interface Standing {
  userId: string;
  /** Null for members with no scores in the window. */
  rank: number | null;
  score: number | null;
  /** Number of scores counted. */
  played: number;
}

export interface RankOptions {
  /** A game id, or null for all games. */
  gameId: string | null;
  mode: RankMode;
}

const round2 = (n: number) => Math.round(n * 100) / 100;
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export function rankGroup(
  scores: RankableScore[],
  memberIds: string[],
  { gameId, mode }: RankOptions,
): Standing[] {
  const members = new Set(memberIds);
  const relevant = scores.filter(
    (s) => members.has(s.user_id) && (gameId === null || s.game_id === gameId),
  );

  const totals = mode === 'points' ? pointsByUser(relevant, memberIds.length) : averageByUser(relevant);
  const played = new Map<string, number>();
  for (const s of relevant) played.set(s.user_id, (played.get(s.user_id) ?? 0) + 1);

  const ranked = competitionRank(
    [...totals].map(([userId, score]) => ({ userId, score: round2(score) })),
  ).map((r) => ({ ...r, played: played.get(r.userId) ?? 0 }));

  const unranked: Standing[] = memberIds
    .filter((id) => !totals.has(id))
    .map((userId) => ({ userId, rank: null, score: null, played: 0 }));

  return [...ranked, ...unranked];
}

function averageByUser(scores: RankableScore[]): Map<string, number> {
  // user -> game -> scores
  const byUserGame = new Map<string, Map<string, number[]>>();
  for (const s of scores) {
    const games = byUserGame.get(s.user_id) ?? new Map<string, number[]>();
    games.set(s.game_id, [...(games.get(s.game_id) ?? []), s.normalized_score]);
    byUserGame.set(s.user_id, games);
  }
  const out = new Map<string, number>();
  for (const [user, games] of byUserGame) {
    out.set(user, mean([...games.values()].map(mean)));
  }
  return out;
}

function pointsByUser(scores: RankableScore[], groupSize: number): Map<string, number> {
  const byGameDay = new Map<string, RankableScore[]>();
  for (const s of scores) {
    const key = `${s.game_id}|${s.puzzle_date}`;
    byGameDay.set(key, [...(byGameDay.get(key) ?? []), s]);
  }
  const out = new Map<string, number>();
  for (const day of byGameDay.values()) {
    const ranked = competitionRank(day.map((s) => ({ userId: s.user_id, score: s.normalized_score })));
    for (const r of ranked) {
      out.set(r.userId, (out.get(r.userId) ?? 0) + (groupSize - r.rank + 1));
    }
  }
  return out;
}

/** Sort by score descending; ties share a rank and the next rank is skipped (1, 1, 3). */
function competitionRank<T extends { userId: string; score: number }>(
  rows: T[],
): (T & { rank: number })[] {
  const sorted = [...rows].sort((a, b) => b.score - a.score || a.userId.localeCompare(b.userId));
  let rank = 0;
  return sorted.map((row, i) => {
    if (i === 0 || round2(row.score) !== round2(sorted[i - 1]!.score)) rank = i + 1;
    return { ...row, rank };
  });
}
