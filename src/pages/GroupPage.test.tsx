import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext, type AuthState } from '../features/auth/AuthContext';
import { GroupPage } from './GroupPage';

vi.mock('../lib/supabase', () => ({ supabase: {} }));
vi.mock('../features/scores/hooks', () => ({ useMyScores: () => ({ data: [] }) }));
vi.mock('../features/leaderboard/hooks', () => ({ useMembersScores: () => ({ data: [] }) }));
vi.mock('../features/groups/hooks', () => ({
  inviteUrl: () => '',
  useLeaveGroup: () => ({}),
  useRenameGroup: () => ({}),
  useGroup: () => ({
    data: {
      id: 'g1',
      name: 'Sunday Crew',
      members: [
        { user_id: 'u1', role: 'owner', display_name: 'Maya' },
        { user_id: 'u2', role: 'member', display_name: 'Dev' },
      ],
    },
  }),
}));

function renderAs(id: string) {
  const auth = { session: null, user: { id }, loading: false } as unknown as AuthState;
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AuthContext.Provider value={auth}>
        <MemoryRouter initialEntries={['/groups/g1']}>
          <Routes>
            <Route path="/groups/:groupId" element={<GroupPage />} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
}

describe('GroupPage', () => {
  it('lets the owner rename the group', () => {
    renderAs('u1');
    expect(screen.getByRole('button', { name: 'rename group' })).toBeInTheDocument();
  });

  it('hides rename from other members', () => {
    renderAs('u2');
    expect(screen.getByRole('button', { name: 'leave group' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'rename group' })).not.toBeInTheDocument();
  });
});
