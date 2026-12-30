import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { expect, it, vi } from 'vitest';
import { AuthContext, type AuthState } from '../auth/AuthContext';
import { useMyScores } from './hooks';

// Like the real table, this returns group members' scores too unless filtered.
vi.mock('../../lib/supabase', () => {
  const query = (rows: Record<string, unknown>[]) => ({
    select: () => query(rows),
    order: () => query(rows),
    eq: (column: string, value: unknown) => query(rows.filter((r) => r[column] === value)),
    then: (resolve: (result: unknown) => void) => resolve({ data: rows, error: null }),
  });
  return {
    supabase: {
      from: () =>
        query([
          { id: 's1', user_id: 'me', game_id: 'wordle' },
          { id: 's2', user_id: 'friend', game_id: 'connections' },
        ]),
    },
  };
});

it("useMyScores leaves out group members' scores", async () => {
  const auth = { session: null, user: { id: 'me' }, loading: false } as unknown as AuthState;
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={new QueryClient()}>
      <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>
    </QueryClientProvider>
  );
  const { result } = renderHook(() => useMyScores(), { wrapper });
  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  expect(result.current.data?.map((s) => s.id)).toEqual(['s1']);
});
