import { Link } from 'react-router-dom';
import { useDeleteScore, useMyScores } from '../features/scores/hooks';
import { GAMES_BY_ID } from '../games/registry';

export function HistoryPage() {
  const { data: scores, isPending, isError, error } = useMyScores();
  const remove = useDeleteScore();

  if (isPending) return <p className="text-zinc-500">Loading…</p>;
  if (isError) return <p className="text-red-600">Couldn't load scores: {error.message}</p>;

  if (scores.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">My scores</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          No scores yet.{' '}
          <Link to="/submit" className="underline">
            Paste your first one
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My scores</h1>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800">
            <tr>
              <th className="py-2 pr-4 font-medium">Date</th>
              <th className="py-2 pr-4 font-medium">Game</th>
              <th className="py-2 pr-4 font-medium">Puzzle</th>
              <th className="py-2 pr-4 font-medium">Raw</th>
              <th className="py-2 pr-4 text-right font-medium">Score</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody>
            {scores.map((s) => {
              const game = GAMES_BY_ID[s.game_id];
              return (
                <tr key={s.id} className="border-b border-zinc-100 dark:border-zinc-900">
                  <td className="py-2 pr-4 tabular-nums">{s.puzzle_date}</td>
                  <td className="py-2 pr-4">
                    {game?.icon} {game?.name ?? s.game_id}
                  </td>
                  <td className="py-2 pr-4 tabular-nums">#{s.puzzle_key}</td>
                  <td className="py-2 pr-4 tabular-nums">{s.solved ? s.raw_score : '✗'}</td>
                  <td className="py-2 pr-4 text-right font-semibold tabular-nums">
                    {Math.round(s.normalized_score)}
                  </td>
                  <td className="py-2 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Delete ${game?.name ?? s.game_id} #${s.puzzle_key}?`)) remove.mutate(s.id);
                      }}
                      className="text-zinc-400 hover:text-red-600"
                      aria-label={`Delete ${game?.name ?? s.game_id} #${s.puzzle_key}`}
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
