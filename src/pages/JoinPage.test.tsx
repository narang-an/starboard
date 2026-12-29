import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthContext, type AuthState } from '../features/auth/AuthContext';
import { JoinPage } from './JoinPage';

const db = vi.hoisted(() => ({ myGroups: [] as { id: string; name: string }[] }));

vi.mock('../lib/supabase', () => ({
  supabase: {
    rpc: async () => ({ data: [{ id: 'g1', name: 'Sunday Crew', member_count: 3 }], error: null }),
    from: () => ({ select: () => ({ order: async () => ({ data: db.myGroups, error: null }) }) }),
  },
}));

function renderJoin() {
  const auth = { session: null, user: { id: 'u1' }, loading: false } as unknown as AuthState;
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AuthContext.Provider value={auth}>
        <MemoryRouter initialEntries={['/join/abc']}>
          <Routes>
            <Route path="/join/:code" element={<JoinPage />} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
}

describe('JoinPage', () => {
  beforeEach(() => {
    db.myGroups = [];
  });

  it('invites people who are not in the group', async () => {
    db.myGroups = [{ id: 'other', name: 'Roommates' }];
    renderJoin();
    expect(await screen.findByRole('button', { name: 'join group' })).toBeInTheDocument();
    expect(screen.getByText('Ready, player 4?')).toBeInTheDocument();
  });

  it('sends existing members to the leaderboard instead', async () => {
    db.myGroups = [{ id: 'g1', name: 'Sunday Crew' }];
    renderJoin();
    expect(await screen.findByRole('link', { name: 'go to leaderboard' })).toHaveAttribute('href', '/groups/g1');
    expect(screen.getByText("You're already in")).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'join group' })).not.toBeInTheDocument();
  });
});
