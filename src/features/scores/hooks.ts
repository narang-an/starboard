import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ScoreInsert, ScoreRow } from '../../lib/database.types';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../auth/AuthContext';

const myScoresKey = (userId: string | undefined) => ['scores', 'mine', userId] as const;

export function useMyScores() {
  const { user } = useAuth();
  return useQuery({
    queryKey: myScoresKey(user?.id),
    enabled: !!user,
    queryFn: async (): Promise<ScoreRow[]> => {
      const { data, error } = await supabase
        .from('scores')
        .select('*')
        // Row security also lets us read group members' scores, so filter to our own.
        .eq('user_id', user!.id)
        .order('puzzle_date', { ascending: false })
        .order('game_id');
      if (error) throw error;
      return data;
    },
  });
}

export interface SubmitResult {
  saved: number;
  /** Rows skipped because that puzzle was already submitted. */
  duplicates: ScoreInsert[];
}

export function useSubmitScores() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (rows: ScoreInsert[]): Promise<SubmitResult> => {
      const { data, error } = await supabase
        .from('scores')
        .upsert(rows, { onConflict: 'user_id,game_id,puzzle_key', ignoreDuplicates: true })
        .select('game_id, puzzle_key');
      if (error) throw error;
      const inserted = new Set(data.map((r) => `${r.game_id}:${r.puzzle_key}`));
      return {
        saved: inserted.size,
        duplicates: rows.filter((r) => !inserted.has(`${r.game_id}:${r.puzzle_key}`)),
      };
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: myScoresKey(user?.id) }),
  });
}

export function useDeleteScore() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('scores').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: myScoresKey(user?.id) }),
  });
}
