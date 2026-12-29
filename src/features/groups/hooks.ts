import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Group, GroupMember, Profile } from '../../lib/database.types';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../auth/AuthContext';

export interface MemberWithProfile extends GroupMember {
  display_name: string;
  avatar_url: string | null;
}

export interface GroupDetails extends Group {
  members: MemberWithProfile[];
}

export const groupKeys = {
  all: ['groups'] as const,
  mine: (userId: string | undefined) => ['groups', 'mine', userId] as const,
  detail: (groupId: string) => ['groups', 'detail', groupId] as const,
  preview: (code: string) => ['groups', 'preview', code] as const,
};

/** Groups the signed-in user belongs to (RLS only returns those). */
export function useMyGroups() {
  const { user } = useAuth();
  return useQuery({
    queryKey: groupKeys.mine(user?.id),
    enabled: !!user,
    queryFn: async (): Promise<Group[]> => {
      const { data, error } = await supabase.from('groups').select('*').order('created_at');
      if (error) throw error;
      return data;
    },
  });
}

export function useGroup(groupId: string) {
  return useQuery({
    queryKey: groupKeys.detail(groupId),
    queryFn: async (): Promise<GroupDetails | null> => {
      const { data: group, error } = await supabase
        .from('groups')
        .select('*')
        .eq('id', groupId)
        .maybeSingle();
      if (error) throw error;
      if (!group) return null;

      const { data: members, error: mErr } = await supabase
        .from('group_members')
        .select('*')
        .eq('group_id', groupId)
        .order('joined_at');
      if (mErr) throw mErr;

      const { data: profiles, error: pErr } = await supabase
        .from('profiles')
        .select('*')
        .in(
          'id',
          members.map((m) => m.user_id),
        );
      if (pErr) throw pErr;
      const byId = new Map<string, Profile>(profiles.map((p) => [p.id, p]));

      return {
        ...group,
        members: members.map((m) => ({
          ...m,
          display_name: byId.get(m.user_id)?.display_name ?? 'Unknown',
          avatar_url: byId.get(m.user_id)?.avatar_url ?? null,
        })),
      };
    },
  });
}

export function useGroupPreview(code: string) {
  return useQuery({
    queryKey: groupKeys.preview(code),
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_group_preview', { p_code: code });
      if (error) throw error;
      return data[0] ?? null;
    },
  });
}

export function useCreateGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string): Promise<string> => {
      const { data, error } = await supabase.rpc('create_group', { p_name: name });
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: groupKeys.all }),
  });
}

export function useJoinGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (code: string): Promise<string> => {
      const { data, error } = await supabase.rpc('join_group', { p_code: code });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: groupKeys.all });
      queryClient.invalidateQueries({ queryKey: ['scores'] });
    },
  });
}

export function useRenameGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ groupId, name }: { groupId: string; name: string }) => {
      const { error } = await supabase.rpc('rename_group', { p_group_id: groupId, p_name: name });
      if (error) throw error;
    },
    // Returned so the form stays open until the new name has loaded.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: groupKeys.all }),
  });
}

export function useLeaveGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (groupId: string) => {
      const { error } = await supabase.rpc('leave_group', { p_group_id: groupId });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: groupKeys.all });
      queryClient.invalidateQueries({ queryKey: ['scores'] });
    },
  });
}

/** Full invite URL for a group's code. */
export function inviteUrl(code: string): string {
  return `${window.location.origin}/join/${code}`;
}
