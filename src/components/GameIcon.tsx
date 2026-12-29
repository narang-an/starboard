import { Sprite } from './Sprite';

const SIZE = 'text-[10px] md:text-[13px]';

/** ASCII icon for a game, by plugin id. */
export function GameIcon({ gameId }: { gameId: string }) {
  switch (gameId) {
    case 'wordle':
      return <WordleIcon />;
    case 'connections':
      return <ConnectionsIcon />;
    case 'krillion':
      return <Sprite name="shrimp" className="text-[8px] text-orange md:text-[10px]" />;
    default:
      return <Sprite name="ship" className={`${SIZE} text-fg`} />;
  }
}

const WORDLE_TILES = [
  ['text-fg', 'text-fg', 'text-fg'],
  ['text-fg', 'text-gold', 'text-green'],
  ['text-green', 'text-green', 'text-green'],
];

function WordleIcon() {
  const tiles = (row: string[]) => (
    <>
      {row.map((color, i) => (
        <span key={i}>
          |<span className={color}>#####</span>
        </span>
      ))}
      {'|\n'}
    </>
  );
  return (
    <div aria-hidden className={`ascii text-muted ${SIZE}`}>
      {'.-----+-----+-----.\n'}
      {WORDLE_TILES.map((row, i) => (
        <span key={i}>
          {tiles(row)}
          {tiles(row)}
          {i < 2 ? '+-----+-----+-----+\n' : "'-----+-----+-----'"}
        </span>
      ))}
    </div>
  );
}

const CONNECTIONS_ROWS = [
  ['#', 'text-coral'],
  ['%', 'text-purple'],
  ['@', 'text-cyan'],
  ['=', 'text-fg'],
] as const;

function ConnectionsIcon() {
  return (
    <div aria-hidden className={`ascii flex flex-col gap-1 ${SIZE}`}>
      {CONNECTIONS_ROWS.map(([char, color]) => {
        const line = Array(4).fill(char.repeat(4)).join(' ');
        return (
          <div key={char} className={color}>
            {`${line}\n${line}`}
          </div>
        );
      })}
    </div>
  );
}
