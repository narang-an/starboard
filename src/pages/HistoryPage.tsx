import { Link } from 'react-router-dom';
import { Sprite } from '../components/Sprite';
import { buttonClass, headlineClass, linkClass, pageClass, panelClass } from '../components/ui';
import { useDeleteScore, useMyScores } from '../features/scores/hooks';
import { GAMES_BY_ID } from '../games/registry';
import { bar } from '../lib/ascii';
import type { ScoreRow } from '../lib/database.types';
import { formatDay } from '../lib/dates';
import { gameColor } from '../lib/gameColor';

function describe(s: ScoreRow): string {
  const raw = Number(s.raw_score);
  switch (s.game_id) {
    case 'wordle':
      return `${s.solved ? raw : 'X'}/6`;
    case 'connections':
      if (!s.solved) return 'failed';
      return raw === 0 ? 'no mistakes' : `${raw} mistake${raw === 1 ? '' : 's'}`;
    case 'krillion':
      return `${raw} pts`;
    default:
      return s.solved ? String(raw) : 'X';
  }
}

export function HistoryPage() {
  const { data: scores, isPending, isError, error } = useMyScores();
  const remove = useDeleteScore();

  if (isPending) return <p className="text-muted">loading...</p>;
  if (isError) return <p className="text-coral">couldn't load scores: {error.message}</p>;

  const head = 'px-1.5 pb-2 font-normal md:px-3 md:pb-3';
  const cell = 'border-t-2 border-dotted border-line px-1.5 py-2 md:px-3 md:py-2.5';

  return (
    <div className={`${pageClass} max-w-[992px]`}>
      <div className="flex items-end justify-between gap-6">
        <div>
          <h1 className={`${headlineClass} text-cyan`}>GAME LOG</h1>
          <p className="hidden text-[28px] md:block">Every score you've submitted.</p>
        </div>
        <Sprite name="ship" className="hidden text-[11px] text-cyan md:block" />
      </div>
      {scores.length === 0 ? (
        <p className="text-muted">
          No scores yet.{' '}
          <Link to="/" className={linkClass}>
            Add your first one
          </Link>
        </p>
      ) : (
        <div className={`${panelClass} px-1.5 py-2.5 md:px-4 md:py-6`}>
          <table className="w-full table-fixed border-separate border-spacing-0">
            <thead className="text-xl text-muted md:text-2xl">
              <tr>
                <th scope="col" className={`hidden w-[21%] text-left md:table-cell lg:w-[15%] ${head}`}>
                  date
                </th>
                <th scope="col" className={`text-left ${head}`}>
                  game
                </th>
                <th scope="col" className={`hidden w-[20%] text-left md:table-cell lg:w-[15%] ${head}`}>
                  result
                </th>
                <th scope="col" className={`hidden w-[21%] text-left lg:table-cell ${head}`}>
                  power
                </th>
                <th scope="col" className={`w-[21%] text-right md:w-[12%] ${head}`}>
                  score
                </th>
                <th scope="col" className={`w-[19%] text-right md:w-[11%] ${head}`}>
                  delete
                </th>
              </tr>
            </thead>
            <tbody>
              {scores.map((s) => {
                const game = GAMES_BY_ID[s.game_id]?.name ?? s.game_id;
                const label = `${game} #${s.puzzle_key}`;
                const color = gameColor(s.game_id);
                const score = Number(s.normalized_score);
                return (
                  <tr key={s.id}>
                    <td className={`hidden text-muted md:table-cell ${cell}`}>{formatDay(s.puzzle_date)}</td>
                    <th scope="row" className={`text-left font-normal ${cell}`}>
                      <div className={`text-[26px] leading-tight md:text-[28px] ${color}`}>
                        {game} <span className="text-xl text-muted md:text-2xl">#{s.puzzle_key}</span>
                      </div>
                      <div className="leading-tight md:hidden">
                        {formatDay(s.puzzle_date)}, {describe(s)}
                      </div>
                    </th>
                    <td className={`hidden md:table-cell ${cell}`}>{describe(s)}</td>
                    <td aria-hidden className={`hidden whitespace-pre lg:table-cell ${color} ${cell}`}>
                      {bar(score, 100, 16)}
                    </td>
                    <td className={`text-right font-pixel text-base ${color} ${cell}`}>{Math.round(score)}</td>
                    <td className={`text-right ${cell}`}>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Delete ${label}?`)) remove.mutate(s.id);
                        }}
                        className="min-h-11 min-w-11 text-muted hover:text-coral"
                        aria-label={`Delete ${label}`}
                      >
                        [x]
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <Link to="/" className={`${buttonClass} self-start max-md:hidden`}>
        add scores
      </Link>
    </div>
  );
}
