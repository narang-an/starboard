import type { PasteEntry } from '../../games/parsePaste';
import type { Json, ScoreInsert } from '../../lib/database.types';
import { todayLocal } from '../../lib/dates';

/**
 * Turn successfully parsed paste entries into rows for the scores table.
 * Games whose share text has no date (e.g. Krillion for now) fall back to today's local date.
 * If the same puzzle appears twice in one paste, only the first is kept.
 */
export function toScoreInserts(entries: PasteEntry[], today: string = todayLocal()): ScoreInsert[] {
  const seen = new Set<string>();
  const rows: ScoreInsert[] = [];
  for (const e of entries) {
    if (!e.ok) continue;
    const key = `${e.result.gameId}:${e.result.puzzleKey}`;
    if (seen.has(key)) continue;
    seen.add(key);
    rows.push({
      game_id: e.result.gameId,
      puzzle_key: e.result.puzzleKey,
      puzzle_date: e.result.puzzleDate ?? today,
      raw_text: e.text,
      raw_score: e.result.rawScore,
      normalized_score: Math.round(e.normalized * 100) / 100,
      solved: e.result.solved,
      details: e.result.details as Json,
    });
  }
  return rows;
}
