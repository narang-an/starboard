import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext, type AuthState } from '../features/auth/AuthContext';
import { SubmitPage } from './SubmitPage';

vi.mock('../lib/supabase', () => ({ supabase: {} }));

const PASTE = 'Wordle 1,284 3/6\n\nKrillion #166 🦐\n360\n\n🏮🏮⬛🦑🦑🦑🫧';

function renderPage(auth: Partial<AuthState> = {}) {
  const value: AuthState = { session: null, user: null, loading: false, ...auth };
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AuthContext.Provider value={value}>
        <MemoryRouter>
          <SubmitPage />
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
}

describe('SubmitPage', () => {
  it('shows a preview card for each pasted result', () => {
    renderPage({ user: { id: 'u1' } as AuthState['user'] });
    fireEvent.change(screen.getByRole('textbox'), { target: { value: PASTE } });

    const list = screen.getByRole('list', { name: 'Parsed results' });
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('Wordle #1284');
    expect(items[0]).toHaveTextContent('75');
    expect(items[1]).toHaveTextContent('Krillion #166');
    expect(items[1]).toHaveTextContent('360 points');
    expect(screen.getByRole('button', { name: 'Submit 2 results' })).toBeEnabled();
  });

  it('asks signed-out users to sign in', () => {
    renderPage();
    fireEvent.change(screen.getByRole('textbox'), { target: { value: PASTE } });
    expect(screen.getByRole('link', { name: 'Sign in to submit' })).toBeInTheDocument();
  });
});
