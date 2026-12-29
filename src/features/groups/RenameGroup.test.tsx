import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RenameGroup } from './RenameGroup';

const db = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock('../../lib/supabase', () => ({ supabase: { rpc: db.rpc } }));

function renderRename() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RenameGroup groupId="g1" name="Sunday Crew" />
    </QueryClientProvider>,
  );
}

function submit(name: string) {
  fireEvent.click(screen.getByRole('button', { name: 'rename group' }));
  fireEvent.change(screen.getByRole('textbox', { name: 'Group name' }), { target: { value: name } });
  fireEvent.click(screen.getByRole('button', { name: 'save' }));
}

describe('RenameGroup', () => {
  beforeEach(() => {
    db.rpc.mockReset().mockResolvedValue({ data: null, error: null });
  });

  it('saves the trimmed name and closes the form', async () => {
    renderRename();
    submit('  Monday Crew ');
    await waitFor(() => expect(screen.queryByRole('textbox')).not.toBeInTheDocument());
    expect(db.rpc).toHaveBeenCalledWith('rename_group', { p_group_id: 'g1', p_name: 'Monday Crew' });
  });

  it('keeps the form open when saving fails', async () => {
    db.rpc.mockResolvedValue({ data: null, error: new Error('nope') });
    renderRename();
    submit('Monday Crew');
    expect(await screen.findByRole('alert')).toHaveTextContent('nope');
    expect(screen.getByRole('textbox')).toHaveValue('Monday Crew');
  });

  it('cancels without saving', () => {
    renderRename();
    fireEvent.click(screen.getByRole('button', { name: 'rename group' }));
    fireEvent.click(screen.getByRole('button', { name: 'cancel' }));
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(db.rpc).not.toHaveBeenCalled();
  });
});
