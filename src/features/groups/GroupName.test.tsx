import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GroupName } from './GroupName';

const db = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock('../../lib/supabase', () => ({ supabase: { rpc: db.rpc } }));

function renderName(canRename = true) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <GroupName groupId="g1" name="Sunday Crew" canRename={canRename} />
    </QueryClientProvider>,
  );
}

function submit(name: string) {
  fireEvent.click(screen.getByRole('button', { name: 'rename' }));
  fireEvent.change(screen.getByRole('textbox', { name: 'Group name' }), { target: { value: name } });
  fireEvent.click(screen.getByRole('button', { name: 'save' }));
}

describe('GroupName', () => {
  beforeEach(() => {
    db.rpc.mockReset().mockResolvedValue({ data: null, error: null });
  });

  it('hides rename from people who do not own the group', () => {
    renderName(false);
    expect(screen.getByText('Sunday Crew')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('saves the trimmed name and closes the form', async () => {
    renderName();
    submit('  Monday Crew ');
    await waitFor(() => expect(screen.queryByRole('textbox')).not.toBeInTheDocument());
    expect(db.rpc).toHaveBeenCalledWith('rename_group', { p_group_id: 'g1', p_name: 'Monday Crew' });
  });

  it('keeps the form open when saving fails', async () => {
    db.rpc.mockResolvedValue({ data: null, error: new Error('nope') });
    renderName();
    submit('Monday Crew');
    expect(await screen.findByRole('alert')).toHaveTextContent('nope');
    expect(screen.getByRole('textbox')).toHaveValue('Monday Crew');
  });

  it('cancels without saving', () => {
    renderName();
    fireEvent.click(screen.getByRole('button', { name: 'rename' }));
    fireEvent.click(screen.getByRole('button', { name: 'cancel' }));
    expect(screen.getByText('Sunday Crew')).toBeInTheDocument();
    expect(db.rpc).not.toHaveBeenCalled();
  });
});
