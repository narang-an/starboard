import { useQuery } from '@tanstack/react-query';
import type { RankableScore } from '../../lib/ranking';
import { supabase } from '../../lib/supabase';

/**
 * Scores for the given members from `from` (inclusive) onwards, or all time if null.
 * RLS only returns scores of people who share a group with the caller.
 */
export function useMembersScores(groupId: string, memberIds: string[], from: string | null) {
  return useQuery({
    queryKey: ['scores', 'group', groupId, from, memberIds],
    enabled: memberIds.length > 0,
    queryFn: async (): Promise<RankableScore[]> => {
      let query = supabase
        .from('scores')
        .select('user_id, game_id, puzzle_date, normalized_score')
        .in('user_id', memberIds);
      if (from) query = query.gte('puzzle_date', from);
      const { data, error } = await query;
      if (error) throw error;
      // numeric columns can arrive as strings; normalize to numbers
      return data.map((r) => ({ ...r, normalized_score: Number(r.normalized_score) }));
    },
  });
}
