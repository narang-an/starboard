import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SubmitPage } from './SubmitPage';

describe('SubmitPage', () => {
  it('shows a preview card for each pasted result', () => {
    render(<SubmitPage />);
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'Wordle 1,284 3/6\n\nKrillion #166 🦐\n360\n\n🏮🏮⬛🦑🦑🦑🫧' },
    });

    const list = screen.getByRole('list', { name: 'Parsed results' });
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('Wordle #1284');
    expect(items[0]).toHaveTextContent('75');
    expect(items[1]).toHaveTextContent('Krillion #166');
    expect(items[1]).toHaveTextContent('360 points');
    expect(screen.getByRole('button')).toHaveTextContent('Submit 2 results');
  });
});
