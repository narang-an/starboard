import { useMemo, useState } from 'react';
import { ParsedResultCard } from '../features/submit/ParsedResultCard';
import { parsePaste } from '../games/parsePaste';

export function SubmitPage() {
  const [text, setText] = useState('');
  const entries = useMemo(() => parsePaste(text), [text]);
  const validCount = entries.filter((e) => e.ok).length;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Paste your scores</h1>
      <label className="block">
        <span className="sr-only">Share text</span>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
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

      <button
        type="button"
        disabled
        title="Saving scores arrives with accounts (Milestone 2)"
        className="rounded-md bg-zinc-900 px-4 py-2 font-medium text-white disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900"
      >
        Submit {validCount > 0 ? `${validCount} result${validCount === 1 ? '' : 's'}` : ''}
      </button>
    </div>
  );
}
