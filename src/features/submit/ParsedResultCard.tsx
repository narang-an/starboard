import type { PasteEntry } from '../../games/parsePaste';

export function ParsedResultCard({ entry }: { entry: PasteEntry }) {
  if (!entry.ok) {
    return (
      <li className="rounded-lg border border-red-300 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/40">
        <div className="font-medium">{entry.game ? entry.game.name : 'Unrecognized'}</div>
        <div className="text-sm text-red-700 dark:text-red-400">{entry.error}</div>
        <pre className="mt-2 max-h-24 overflow-auto text-xs whitespace-pre-wrap text-zinc-500">{entry.text}</pre>
      </li>
    );
  }

  const { game, result, normalized } = entry;
  const warnings: string[] = [];
  if (result.details.mismatch) warnings.push("The emoji grid doesn't add up to the reported total.");
  if (result.details.unexpectedLength) warnings.push('Unexpected number of answers.');

  return (
    <li className="flex items-center gap-4 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <span className="text-2xl" aria-hidden>
        {game.icon}
      </span>
      <div className="mr-auto">
        <div className="font-medium">
          {game.name} <span className="text-zinc-500">#{result.puzzleKey}</span>
        </div>
        <div className="text-sm text-zinc-600 dark:text-zinc-400">{describe(entry)}</div>
        {warnings.map((w) => (
          <div key={w} className="text-sm text-amber-700 dark:text-amber-400">
            {w}
          </div>
        ))}
      </div>
      <div className="text-right">
        <div className="text-2xl font-bold tabular-nums">{Math.round(normalized)}</div>
        <div className="text-xs text-zinc-500">/ 100</div>
      </div>
    </li>
  );
}

function describe(entry: Extract<PasteEntry, { ok: true }>): string {
  const { game, result } = entry;
  switch (game.id) {
    case 'wordle':
      return result.solved
        ? `${result.rawScore}/6${result.details.hardMode ? ' (hard mode)' : ''}`
        : 'Not solved';
    case 'connections':
      return result.solved
        ? `${result.rawScore} mistake${result.rawScore === 1 ? '' : 's'}`
        : `Not solved (${result.details.groupsSolved}/4 groups)`;
    case 'krillion':
      return `${result.rawScore} points`;
    default:
      return String(result.rawScore);
  }
}
