import { Sprite } from '../../components/Sprite';
import { ordinal } from '../../lib/ascii';
import type { RankMode, Standing } from '../../lib/ranking';
import { rankColor } from './rankColor';

interface Props {
  standings: Standing[];
  names: Map<string, string>;
  mode: RankMode;
  currentUserId?: string;
}

const HEIGHT = 600;
/** Height of a zero score, leaving room for the ship and name above the ground. */
const FLOOR = 104;
const RANGE = 410;
/** From the middle of a ship up to the top of its rank label. */
const LABEL_ABOVE = 101;
const COLUMN = 130;

/** Leader in the middle, then alternating right and left. */
const centerOut = (i: number, n: number) => {
  const middle = Math.floor((n - 1) / 2);
  const offset = Math.ceil(i / 2) * (i % 2 ? 1 : -1);
  return middle + offset;
};

/** Everyone's ship at the height of their score. Scrolls sideways for big groups. */
export function BattleView({ standings, names, mode, currentUserId }: Props) {
  const max = mode === 'points' ? Math.max(1, ...standings.map((s) => s.score ?? 0)) : 100;
  const altitude = (score: number) => FLOOR + (score / max) * RANGE;
  const n = standings.length;

  return (
    <div className="overflow-x-auto overflow-y-hidden">
      <div
        className="relative border-b-4 border-green"
        style={{ height: HEIGHT, minWidth: n * COLUMN + 60, paddingLeft: 60 }}
      >
        {[1, 0.75, 0.5, 0.25].map((f) => (
          <div
            key={f}
            aria-hidden
            className="absolute inset-x-0 border-t-2 border-dotted border-line text-muted"
            style={{ bottom: altitude(f * max) }}
          >
            <span className="absolute bottom-0 left-0">{Math.round(f * max)}</span>
          </div>
        ))}
        <ol className="relative h-full">
          {standings.map((s, i) => {
            const isYou = s.userId === currentUserId;
            const color = rankColor(s.rank);
            return (
              <li
                key={s.userId}
                className={`absolute bottom-0 flex animate-launch flex-col items-center px-1 text-center ${color}`}
                style={{
                  left: `${(centerOut(i, n) / n) * 100}%`,
                  width: `${100 / n}%`,
                  height: s.score === null ? undefined : altitude(s.score) + LABEL_ABOVE,
                }}
              >
                {s.rank !== null && s.score !== null && (
                  <div className="mb-2 bg-ink px-1 font-pixel leading-normal">
                    <div className="text-[13px]">{ordinal(s.rank)}</div>
                    <div className="text-[22px]">{Math.round(s.score)}</div>
                  </div>
                )}
                <Sprite name="ship" className={`text-[10px] ${isYou ? 'text-fg' : ''}`} />
                <div className="max-w-full truncate bg-ink px-1 text-[26px] leading-tight">
                  {names.get(s.userId) ?? 'unknown'}
                  {isYou && <span className="text-fg"> (you)</span>}
                </div>
                {s.score === null ? (
                  <div className="pb-1 text-muted">not launched</div>
                ) : (
                  <div aria-hidden className="mt-1.5 w-0 flex-1 border-l-4 border-dotted" />
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
