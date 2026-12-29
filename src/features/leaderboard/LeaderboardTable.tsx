import { bar, ordinal } from '../../lib/ascii';
import type { RankMode, Standing } from '../../lib/ranking';

interface Props {
  standings: Standing[];
  names: Map<string, string>;
  mode: RankMode;
  currentUserId?: string;
}

const RANK_COLOR: Record<number, string> = { 1: 'text-green', 2: 'text-cyan', 3: 'text-coral' };

const WAITING = 'waiting for player...';

export function LeaderboardTable({ standings, names, mode, currentUserId }: Props) {
  // Averages are out of 100; points have no ceiling, so scale to the leader.
  const max = mode === 'points' ? Math.max(1, ...standings.map((s) => s.score ?? 0)) : 100;
  const head = 'px-1.5 pb-2 font-normal md:px-3 md:pb-3';
  const cell = 'border-t-2 border-dotted border-line px-1.5 py-1.5 md:px-3 md:py-3.5';

  return (
    <table className="w-full table-fixed border-separate border-spacing-0">
      <thead>
        <tr className="text-xl text-muted md:text-2xl">
          <th scope="col" className={`w-[21%] text-left md:w-[13%] ${head}`}>
            rank
          </th>
          <th scope="col" className={`text-left ${head}`}>
            player
          </th>
          <th scope="col" className={`hidden w-[34%] text-left md:table-cell ${head}`}>
            power
          </th>
          <th scope="col" className={`hidden w-[11%] text-right md:table-cell ${head}`}>
            played
          </th>
          <th scope="col" className={`w-[26%] text-right md:w-[15%] ${head}`}>
            {mode === 'points' ? 'points' : 'score'}
          </th>
        </tr>
      </thead>
      <tbody>
        {standings.map((s) => {
          const isYou = s.userId === currentUserId;
          const color = s.rank === null ? 'text-muted' : (RANK_COLOR[s.rank] ?? 'text-fg');
          const power = (width: number) => (s.score === null ? WAITING : bar(s.score, max, width));
          return (
            <tr key={s.userId} className={`${color} ${isYou ? 'bg-raised' : ''}`}>
              <td className={`font-pixel text-[13px] md:text-[15px] ${cell}`}>
                {s.rank === null ? '--' : ordinal(s.rank)}
              </td>
              <th scope="row" className={`text-left font-normal ${cell}`}>
                <div className="flex gap-2 text-[26px] leading-tight md:text-[28px]">
                  <span className="truncate">{names.get(s.userId) ?? 'unknown'}</span>
                  {isYou && <span className="shrink-0 animate-blink text-fg">&lt; you</span>}
                </div>
                <div aria-hidden className="text-lg leading-tight whitespace-pre md:hidden">
                  {power(18)}
                </div>
              </th>
              <td aria-hidden className={`hidden whitespace-pre md:table-cell ${cell}`}>
                <span className="lg:hidden">{power(18)}</span>
                <span className="hidden lg:inline">{power(24)}</span>
              </td>
              <td className={`hidden text-right text-fg md:table-cell ${cell}`}>{s.played}</td>
              <td className={`text-right ${cell}`}>
                <div className="font-pixel text-base md:text-lg">{s.score === null ? '--' : Math.round(s.score)}</div>
                <div className="text-lg leading-tight text-muted md:hidden">{s.played} played</div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
