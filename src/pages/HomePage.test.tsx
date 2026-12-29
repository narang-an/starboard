import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext, type AuthState } from '../features/auth/AuthContext';
import { HomePage } from './HomePage';

vi.mock('../lib/supabase', async () => ({ supabase: (await import('../test/mockSupabase')).mockSupabase }));

const PASTE = 'Wordle 1,284 3/6\n\nKrillion #166 🦐\n360\n\n🏮🏮⬛🦑🦑🦑🫧';

function renderHome(auth: Partial<AuthState> = {}) {
  const value: AuthState = { session: null, user: null, loading: false, ...auth };
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AuthContext.Provider value={value}>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
}

describe('HomePage', () => {
  it('shows the login form when signed out', () => {
    renderHome();
    expect(screen.getByRole('button', { name: 'press start' })).toBeInTheDocument();
    expect(screen.getByLabelText('email')).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: /share text/i })).not.toBeInTheDocument();
  });

  it('greets the user and previews pasted scores when signed in', () => {
    renderHome({ user: { id: 'u1', user_metadata: { display_name: 'Ann' } } as unknown as AuthState['user'] });
    expect(screen.getByText(/, Ann$/)).toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox', { name: /share text/i }), { target: { value: PASTE } });
    const items = within(screen.getByRole('list', { name: 'Parsed results' })).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('Wordle #1284');
    expect(items[0]).toHaveTextContent('75');
    expect(items[1]).toHaveTextContent('Krillion #166');
    expect(items[1]).toHaveTextContent('360 pts');
    expect(screen.getByRole('button', { name: /submit 2 scores/ })).toBeEnabled();
  });
});
