import { GAMES } from './registry';
import { ParseError, type GamePlugin, type ParsedResult } from './types';

export type PasteEntry =
  | { ok: true; game: GamePlugin; result: ParsedResult; normalized: number; text: string }
  | { ok: false; game: GamePlugin | null; error: string; text: string };

/**
 * Split a paste that may contain several games' share text and parse each block.
 * A block starts wherever some game's header line matches and runs until the next one.
 * Text before the first header is reported as unrecognized if it isn't blank.
 */
export function parsePaste(text: string, games: GamePlugin[] = GAMES): PasteEntry[] {
  const starts: { index: number; game: GamePlugin }[] = [];
  for (const game of games) {
    const flags = game.headerPattern.flags.includes('g')
      ? game.headerPattern.flags
      : game.headerPattern.flags + 'g';
    for (const m of text.matchAll(new RegExp(game.headerPattern.source, flags))) {
      starts.push({ index: m.index, game });
    }
  }
  starts.sort((a, b) => a.index - b.index);

  const entries: PasteEntry[] = [];
  const leading = text.slice(0, starts[0]?.index ?? text.length).trim();
  if (leading) {
    entries.push({ ok: false, game: null, error: 'Unrecognized game.', text: leading });
  }

  starts.forEach(({ index, game }, i) => {
    const block = text.slice(index, starts[i + 1]?.index ?? text.length).trim();
    try {
      const result = game.parse(block);
      entries.push({ ok: true, game, result, normalized: game.normalize(result), text: block });
    } catch (e) {
      const error = e instanceof ParseError ? e.message : 'Unexpected error while parsing.';
      entries.push({ ok: false, game, error, text: block });
    }
  });

  return entries;
}
