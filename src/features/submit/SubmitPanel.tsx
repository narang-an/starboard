import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GameIcon } from '../../components/GameIcon';
import { Hud } from '../../components/Hud';
import { Sprite } from '../../components/Sprite';
import { buttonClass, headlineClass, panelClass } from '../../components/ui';
import { GAMES, GAMES_BY_ID } from '../../games/registry';
import { parsePaste } from '../../games/parsePaste';
import { todayLocal } from '../../lib/dates';
import { gameColor } from '../../lib/gameColor';
import { getLastGroupId } from '../../lib/lastGroup';
import { useMyGroups } from '../groups/hooks';
import { useMyScores, useSubmitScores, type SubmitResult } from '../scores/hooks';
import { toScoreInserts } from '../scores/toScoreInserts';
import { ParsedResultCard } from './ParsedResultCard';

export interface SubmitNotice {
  notice: string;
}

/** How long the explosions stay up before moving on to the leaderboard. */
const EXPLOSION_MS = 900;

function summarize(result: SubmitResult): string {
  const parts: string[] = [];
  if (result.saved > 0) parts.push(`saved ${result.saved} score${result.saved === 1 ? '' : 's'}`);
  if (result.duplicates.length > 0) {
    const names = result.duplicates.map((d) => `${GAMES_BY_ID[d.game_id]?.name ?? d.game_id} #${d.puzzle_key}`);
    parts.push(`already submitted: ${names.join(', ')}`);
  }
  return parts.join(' · ');
}

export function SubmitPanel() {
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const submit = useSubmitScores();
  const { data: groups } = useMyGroups();
  const { data: myScores } = useMyScores();

  const entries = useMemo(() => parsePaste(text), [text]);
  const rows = useMemo(() => toScoreInserts(entries), [entries]);

  const today = todayLocal();
  const todayScores = new Map(
    myScores?.filter((s) => s.puzzle_date === today).map((s) => [s.game_id, Number(s.normalized_score)]),
  );

  // Games in the paste box right now, and whether they've just been fired.
  const locked = new Map(entries.flatMap((e) => (e.ok ? [[e.game.id, e.normalized] as const] : [])));
  const [fired, setFired] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const busy = submit.isPending || fired;
  const left = GAMES.filter((g) => !todayScores.has(g.id)).length;
  const average = todayScores.size
    ? String(Math.round([...todayScores.values()].reduce((a, b) => a + b, 0) / todayScores.size))
    : '--';

  function onSubmit() {
    if (busy || rows.length === 0) return;
    submit.mutate(rows, {
      onSuccess: (result) => {
        const state: SubmitNotice = { notice: summarize(result) };
        const last = getLastGroupId();
        const target = groups?.find((g) => g.id === last) ?? groups?.[0];
        const go = () =>
          target ? navigate(`/groups/${target.id}?period=today`, { state }) : navigate('/groups', { state });
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return go();
        setFired(true);
        timer.current = window.setTimeout(go, EXPLOSION_MS);
      },
    });
  }

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <Hud
        items={[
          { label: 'today', value: average },
          { label: 'loaded', value: String(rows.length) },
          { label: 'cleared', value: `${GAMES.length - left}/${GAMES.length}` },
        ]}
      />
      <h1 className={`${headlineClass} text-center text-green max-md:text-base md:text-[26px]`}>
        {left === 0 ? 'ALL TARGETS DESTROYED' : `${left} TARGET${left === 1 ? '' : 'S'} LEFT TODAY`}
      </h1>

      <ul className="flex justify-around gap-2 md:gap-4" aria-label="Today's games">
        {GAMES.map((g) => {
          const loaded = locked.get(g.id);
          const score = (fired ? loaded : undefined) ?? todayScores.get(g.id);
          const destroyed = score !== undefined;
          const aiming = loaded !== undefined && !destroyed;
          return (
            <li key={g.id} className="flex min-w-0 flex-1 flex-col items-center text-center">
              <div className="flex h-24 items-center md:h-29">
                {destroyed ? (
                  <Sprite name="explosion" className={`text-[10px] md:text-[13px] ${gameColor(g.id)}`} />
                ) : (
                  <GameIcon gameId={g.id} />
                )}
              </div>
              <div className="mt-2 leading-tight md:text-[28px]">{g.name}</div>
              <div className={`text-lg md:text-2xl ${destroyed ? 'text-green' : 'text-fg'}`}>
                {destroyed ? `destroyed, +${Math.round(score)}` : aiming ? 'locked on' : 'in range'}
              </div>
              <div
                aria-hidden
                className={`-mb-5 h-10 w-1 md:-mb-6 md:h-14 ${
                  aiming ? (submit.isPending ? 'animate-laser' : 'border-l-4 border-dashed border-coral') : ''
                }`}
              />
            </li>
          );
        })}
      </ul>

      <div className={`${panelClass} focus-within:[--box:var(--color-green)]`}>
        <label htmlFor="paste" className="block px-4 pt-3 text-muted md:px-6 md:pt-5">
          paste your share text<span className="hidden md:inline"> to load your shots, one game or several</span>
        </label>
        <textarea
          id="paste"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) onSubmit();
          }}
          rows={7}
          spellCheck={false}
          className="block w-full resize-none bg-transparent max-md:h-30 outline-none px-4 pt-2 pb-3 text-fg md:px-6 md:pb-5"
        />
        {entries.length > 0 && (
          <ul
            className="flex flex-col gap-1 border-t-2 border-dotted border-line px-4 py-3 md:gap-2 md:px-6 md:py-5"
            aria-label="Parsed results"
          >
            {entries.map((entry, i) => (
              <ParsedResultCard key={i} entry={entry} />
            ))}
          </ul>
        )}
      </div>

      {submit.isError && (
        <p role="alert" className="text-center text-coral">
          couldn't save: {submit.error.message}
        </p>
      )}

      <div className="flex flex-col items-center gap-5">
        <Sprite name="ship" className="hidden text-[12px] text-fg md:block" />
        <button
          type="button"
          onClick={onSubmit}
          disabled={rows.length === 0 || busy}
          title="⌘↵ or Ctrl+Enter"
          className={`${buttonClass} w-full md:w-auto`}
        >
          {submit.isPending
            ? 'firing...'
            : fired
              ? 'direct hit!'
              : rows.length > 0
                ? `fire ${rows.length} score${rows.length === 1 ? '' : 's'}`
                : 'fire'}
        </button>
      </div>
    </div>
  );
}
