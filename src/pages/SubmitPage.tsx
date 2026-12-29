import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { useSubmitScores, type SubmitResult } from '../features/scores/hooks';
import { toScoreInserts } from '../features/scores/toScoreInserts';
import { ParsedResultCard } from '../features/submit/ParsedResultCard';
import { GAMES_BY_ID } from '../games/registry';
import { parsePaste } from '../games/parsePaste';

const buttonClass =
  'inline-block rounded-md bg-zinc-900 px-4 py-2 font-medium text-white disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900';

export function SubmitPage() {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [lastResult, setLastResult] = useState<SubmitResult | null>(null);
  const submit = useSubmitScores();

  const entries = useMemo(() => parsePaste(text), [text]);
  const rows = useMemo(() => toScoreInserts(entries), [entries]);

  function onSubmit() {
    setLastResult(null);
    submit.mutate(rows, {
      onSuccess: (result) => {
        setLastResult(result);
        setText('');
      },
    });
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Paste your scores</h1>
      <label className="block">
        <span className="sr-only">Share text</span>
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setLastResult(null);
          }}
          rows={10}
          placeholder={'Paste one or more results, e.g.\n\nWordle 1,284 3/6\n\nKrillion #166 🦐\n360\n\n🏮🏮⬛🦑🦑🦑🫧'}
          className="w-full rounded-lg border border-zinc-300 bg-white p-3 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
      </label>

      {entries.length > 0 && (
        <ul className="space-y-3" aria-label="Parsed results">
          {entries.map((entry, i) => (
            <ParsedResultCard key={i} entry={entry} />
          ))}
        </ul>
      )}

      {user ? (
        <button
          type="button"
          onClick={onSubmit}
          disabled={rows.length === 0 || submit.isPending}
          className={buttonClass}
        >
          {submit.isPending
            ? 'Saving…'
            : `Submit${rows.length > 0 ? ` ${rows.length} result${rows.length === 1 ? '' : 's'}` : ''}`}
        </button>
      ) : (
        <Link to="/login" state={{ from: '/submit' }} className={buttonClass}>
          Sign in to submit
        </Link>
      )}

      {submit.isError && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          Couldn't save: {submit.error.message}
        </p>
      )}
      {lastResult && <SubmitSummary result={lastResult} />}
    </div>
  );
}

function SubmitSummary({ result }: { result: SubmitResult }) {
  return (
    <div role="status" className="space-y-1 text-sm">
      {result.saved > 0 && (
        <p className="text-green-700 dark:text-green-400">
          Saved {result.saved} result{result.saved === 1 ? '' : 's'}.{' '}
          <Link to="/history" className="underline">
            View history
          </Link>
        </p>
      )}
      {result.duplicates.length > 0 && (
        <p className="text-amber-700 dark:text-amber-400">
          Already submitted:{' '}
          {result.duplicates
            .map((d) => `${GAMES_BY_ID[d.game_id]?.name ?? d.game_id} #${d.puzzle_key}`)
            .join(', ')}
        </p>
      )}
    </div>
  );
}
