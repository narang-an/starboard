import type { PasteEntry } from '../../games/parsePaste';
import { gameColor } from '../../lib/gameColor';

/** One line per pasted result: "Wordle #1284, 3/6   75". */
export function ParsedResultCard({ entry }: { entry: PasteEntry }) {
  if (!entry.ok) {
    return (
      <li className="flex flex-wrap gap-x-3">
        <span className="text-coral">{entry.game ? entry.game.name : 'unrecognized'}</span>
        <span className="text-muted">{entry.error}</span>
      </li>
    );
  }

  const { game, result, normalized } = entry;
  const warnings: string[] = [];
  if (result.details.mismatch) warnings.push("emoji grid doesn't add up to the total");
  if (result.details.unexpectedLength) warnings.push('unexpected number of answers');

  return (
    <li>
      <div className="flex items-baseline gap-3">
        <span className={`text-[26px] md:text-[28px] ${gameColor(game.id)}`}>{game.name}</span>{' '}
        <span>
          <span className="text-muted">#{result.puzzleKey}</span> {describe(entry)}
        </span>
        <span className={`ml-auto font-pixel text-lg ${gameColor(game.id)}`}>{Math.round(normalized)}</span>
      </div>
      {warnings.map((w) => (
        <div key={w} className="text-coral">
          {w}
        </div>
      ))}
    </li>
  );
}

function describe(entry: Extract<PasteEntry, { ok: true }>): string {
  const { game, result } = entry;
  switch (game.id) {
    case 'wordle':
      return result.solved ? `${result.rawScore}/6${result.details.hardMode ? '*' : ''}` : 'X/6';
    case 'connections':
      return result.solved
        ? `${result.rawScore} mistake${result.rawScore === 1 ? '' : 's'}`
        : `failed, ${result.details.groupsSolved}/4`;
    case 'krillion':
      return `${result.rawScore} pts`;
    default:
      return String(result.rawScore);
  }
}
