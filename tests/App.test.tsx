import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App';

const column = (name: string) => screen.getByRole('region', { name: `${name} column` });

describe('<App />', () => {
  it('renders the default columns and cards', () => {
    render(<App />);
    expect(within(column('To do')).getByText('Design database schema')).toBeInTheDocument();
    expect(within(column('In progress')).getByText('Implement login API')).toBeInTheDocument();
  });

  it('adds a card to a column', async () => {
    const user = userEvent.setup();
    render(<App />);
    const todo = column('To do');

    await user.click(within(todo).getByRole('button', { name: '+ Add card' }));
    await user.type(within(todo).getByLabelText('Card title'), 'Write unit tests');
    await user.selectOptions(within(todo).getByLabelText('Priority'), 'high');
    await user.click(within(todo).getByRole('button', { name: 'Add' }));

    expect(within(todo).getByRole('article', { name: 'Write unit tests, high priority' })).toBeInTheDocument();
  });

  it('moves cards with buttons and with Alt+Arrow keys', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Move Write README right' }));
    expect(within(column('In progress')).getByText('Write README')).toBeInTheDocument();

    within(column('In progress')).getByRole('article', { name: /Write README/ }).focus();
    await user.keyboard('{Alt>}{ArrowRight}{/Alt}');
    expect(within(column('Review')).getByText('Write README')).toBeInTheDocument();
  });

  it('warns when a column goes over its WIP limit', async () => {
    const user = userEvent.setup();
    render(<App />);
    // Review has a WIP limit of 2 and already holds 1 card.
    await user.click(screen.getByRole('button', { name: 'Move Implement login API right' }));
    expect(within(column('Review')).queryByRole('status')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Move Write README right' }));
    await user.click(screen.getByRole('button', { name: 'Move Write README right' }));
    expect(within(column('Review')).getByRole('status')).toHaveTextContent(/Over WIP limit/);
  });

  it('undoes and redoes with buttons and keyboard shortcuts', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Delete Write README' }));
    expect(screen.queryByText('Write README')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Undo/ }));
    expect(screen.getByText('Write README')).toBeInTheDocument();

    await user.keyboard('{Control>}{Shift>}z{/Shift}{/Control}');
    expect(screen.queryByText('Write README')).not.toBeInTheDocument();

    await user.keyboard('{Control>}z{/Control}');
    expect(screen.getByText('Write README')).toBeInTheDocument();
  });

  it('filters cards by text and priority', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('Filter cards'), 'jwt');
    expect(await screen.findAllByRole('article')).toHaveLength(1);

    await user.clear(screen.getByLabelText('Filter cards'));
    await user.selectOptions(screen.getByLabelText('Filter by priority'), 'low');
    expect(screen.getAllByRole('article').map((a) => a.getAttribute('aria-label'))).toEqual([
      'Write README, low priority',
      'Project kickoff, low priority',
    ]);
  });

  it('persists the board in localStorage', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await user.click(screen.getByRole('button', { name: 'Delete Write README' }));
    unmount();

    render(<App />);
    expect(screen.queryByText('Write README')).not.toBeInTheDocument();
  });
});
