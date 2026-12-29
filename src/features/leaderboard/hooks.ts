import { useQuery } from '@tanstack/react-query';
import { todayLocal } from '../../lib/dates';
import { rankGroup, type RankableScore } from '../../lib/ranking';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../auth/AuthContext';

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

export interface GroupSummary {
  players: number;
  /** Your overall rank today by average, or null if you haven't played. */
  rank: number | null;
}

/** Player count and your rank today for each group, keyed by group id. */
export function useGroupSummaries(groupIds: string[]) {
  const { user } = useAuth();
  const today = todayLocal();
  return useQuery({
    queryKey: ['scores', 'summaries', user?.id, today, groupIds],
    enabled: !!user && groupIds.length > 0,
    queryFn: async (): Promise<Map<string, GroupSummary>> => {
      const { data: members, error } = await supabase
        .from('group_members')
        .select('group_id, user_id')
        .in('group_id', groupIds);
      if (error) throw error;

      const { data: rows, error: sErr } = await supabase
        .from('scores')
        .select('user_id, game_id, puzzle_date, normalized_score')
        .in('user_id', [...new Set(members.map((m) => m.user_id))])
        .eq('puzzle_date', today);
      if (sErr) throw sErr;
      const scores = rows.map((r) => ({ ...r, normalized_score: Number(r.normalized_score) }));

      return new Map(
        groupIds.map((id) => {
          const ids = members.filter((m) => m.group_id === id).map((m) => m.user_id);
          const you = rankGroup(scores, ids, { gameId: null, mode: 'average' }).find((s) => s.userId === user?.id);
          return [id, { players: ids.length, rank: you?.rank ?? null }];
        }),
      );
    },
  });
}
