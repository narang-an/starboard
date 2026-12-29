import type { RankMode, Standing } from '../../lib/ranking';

interface Props {
  standings: Standing[];
  names: Map<string, string>;
  mode: RankMode;
  currentUserId?: string;
}

const MEDALS: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' };

export function LeaderboardTable({ standings, names, mode, currentUserId }: Props) {
  return (
    <table className="w-full text-left text-sm">
      <thead className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800">
        <tr>
          <th className="w-12 py-2 pr-2 font-medium">#</th>
          <th className="py-2 pr-4 font-medium">Player</th>
          <th className="py-2 pr-4 text-right font-medium">Played</th>
          <th className="py-2 text-right font-medium">{mode === 'points' ? 'Points' : 'Avg score'}</th>
        </tr>
      </thead>
      <tbody>
        {standings.map((s) => (
          <tr
            key={s.userId}
            className={`border-b border-zinc-100 dark:border-zinc-900 ${
              s.userId === currentUserId ? 'bg-amber-50 dark:bg-amber-950/30' : ''
            } ${s.rank === null ? 'text-zinc-400' : ''}`}
          >
            <td className="py-2 pr-2 tabular-nums">{s.rank === null ? '–' : (MEDALS[s.rank] ?? s.rank)}</td>
            <td className="py-2 pr-4">
              {names.get(s.userId) ?? 'Unknown'}
              {s.userId === currentUserId && <span className="ml-1 text-zinc-500">(you)</span>}
            </td>
            <td className="py-2 pr-4 text-right tabular-nums">{s.played}</td>
            <td className="py-2 text-right font-semibold tabular-nums">
              {s.score === null ? '–' : mode === 'points' ? s.score : s.score.toFixed(1)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
