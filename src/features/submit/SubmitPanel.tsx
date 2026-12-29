import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GameIcon } from '../../components/GameIcon';
import { buttonClass, panelClass } from '../../components/ui';
import { GAMES, GAMES_BY_ID } from '../../games/registry';
import { parsePaste } from '../../games/parsePaste';
import { todayLocal } from '../../lib/dates';
import { getLastGroupId } from '../../lib/lastGroup';
import { useMyGroups } from '../groups/hooks';
import { useMyScores, useSubmitScores, type SubmitResult } from '../scores/hooks';
import { toScoreInserts } from '../scores/toScoreInserts';
import { ParsedResultCard } from './ParsedResultCard';

export interface SubmitNotice {
  notice: string;
}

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

  function onSubmit() {
    submit.mutate(rows, {
      onSuccess: (result) => {
        const state: SubmitNotice = { notice: summarize(result) };
        const last = getLastGroupId();
        const target = groups?.find((g) => g.id === last) ?? groups?.[0];
        if (target) navigate(`/groups/${target.id}?period=today`, { state });
        else navigate('/groups', { state });
      },
    });
  }

  return (
    <div className="flex flex-col gap-6 md:gap-9">
      <ul className="flex justify-around gap-2 md:gap-6" aria-label="Today's games">
        {GAMES.map((g) => {
          const score = todayScores.get(g.id);
          return (
            <li key={g.id} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2.5 text-center md:gap-3.5">
              <GameIcon gameId={g.id} />
              <div>
                <div className="md:text-[28px]">{g.name}</div>
                <div className={`text-xl md:text-2xl ${score === undefined ? 'text-fg' : 'text-green'}`}>
                  {score === undefined ? 'ready' : `cleared, ${Math.round(score)}`}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className={`${panelClass} focus-within:[--box:var(--color-green)]`}>
        <label htmlFor="paste" className="block px-4 pt-3 text-muted md:px-6 md:pt-5">
          paste your share text<span className="hidden md:inline">, one game or several</span>
        </label>
        <textarea
          id="paste"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && rows.length > 0) onSubmit();
          }}
          rows={7}
          spellCheck={false}
          className="block w-full resize-none bg-transparent outline-none px-4 pt-2 pb-3 text-fg md:px-6 md:pb-5"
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

      <button
        type="button"
        onClick={onSubmit}
        disabled={rows.length === 0 || submit.isPending}
        title="⌘↵ or Ctrl+Enter"
        className={`${buttonClass} w-full md:w-auto md:self-center`}
      >
        {submit.isPending
          ? 'saving...'
          : rows.length > 0
            ? `submit ${rows.length} score${rows.length === 1 ? '' : 's'}`
            : 'submit'}
      </button>
    </div>
  );
}
