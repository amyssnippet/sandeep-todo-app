import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { STORAGE_KEY } from './utils/storage';

describe('Sandeep App Todo List', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('shows the Sandeep App loading screen before transitioning to tasks', async () => {
    render(<App loadingDurationMs={120} />);
    expect(screen.getByRole('status', { name: 'Loading Sandeep App' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Sandeep App' })).toBeInTheDocument();

    expect(
      await screen.findByRole('heading', { name: 'Today' })
    ).toBeInTheDocument();
  });

  it('renders starter tasks in Today view on initial launch', () => {
    render(<App loadingDurationMs={0} />);
    expect(screen.getByRole('heading', { name: 'Today' })).toBeInTheDocument();
    expect(
      screen.getByText('Plan weekly priorities and review active milestones')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Pick up coffee beans and fresh produce')
    ).toBeInTheDocument();
  });

  it('creates a new task with options and persists it to localStorage', async () => {
    const user = userEvent.setup();
    render(<App loadingDurationMs={0} />);

    const input = screen.getByLabelText('New task title');
    await user.type(input, 'Prepare sprint demo');

    const prioritySelect = screen.getByLabelText('Task priority');
    await user.selectOptions(prioritySelect, 'high');

    const tagsInput = screen.getByLabelText('Task tags');
    await user.type(tagsInput, 'demo, team');

    await user.click(screen.getByRole('button', { name: 'Add Task' }));

    expect(screen.getByText('Prepare sprint demo')).toBeInTheDocument();
    const persisted = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
    expect(
      persisted.todos.some(
        (t: { title: string; priority: string; tags: string[] }) =>
          t.title === 'Prepare sprint demo' &&
          t.priority === 'high' &&
          t.tags.includes('demo')
      )
    ).toBe(true);
  });

  it('completes a task, shows undo toast, and supports undoing', async () => {
    const user = userEvent.setup();
    render(<App loadingDurationMs={0} />);

    const checkbox = screen.getByRole('button', {
      name: 'Mark "Pick up coffee beans and fresh produce" as complete',
    });
    await user.click(checkbox);

    expect(
      screen.queryByText('Pick up coffee beans and fresh produce')
    ).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Completed "Pick up coffee beans and fresh produce"'
    );

    await user.click(screen.getByRole('button', { name: /undo/i }));
    expect(
      screen.getByText('Pick up coffee beans and fresh produce')
    ).toBeInTheDocument();
  });

  it('expands a task to edit notes and add subtasks', async () => {
    const user = userEvent.setup();
    render(<App loadingDurationMs={0} />);

    await user.click(screen.getByText('Pick up coffee beans and fresh produce'));
    const subtaskInput = screen.getByLabelText('New subtask title');
    await user.type(subtaskInput, 'Check espresso roast date{enter}');

    expect(screen.getByText('Check espresso roast date')).toBeInTheDocument();
    expect(screen.getByText('0/1')).toBeInTheDocument();

    const subtaskCheckbox = screen.getByRole('checkbox', {
      name: 'Check espresso roast date',
    });
    await user.click(subtaskCheckbox);
    expect(screen.getByText('1/1')).toBeInTheDocument();
  });

  it('deletes a task and supports search filtering', async () => {
    const user = userEvent.setup();
    render(<App loadingDurationMs={0} />);

    const searchInput = screen.getByLabelText('Search tasks');
    await user.type(searchInput, 'coffee');
    expect(
      screen.getByText('Pick up coffee beans and fresh produce')
    ).toBeInTheDocument();
    expect(
      screen.queryByText('Plan weekly priorities and review active milestones')
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    await user.click(
      screen.getByRole('button', {
        name: 'Delete "Pick up coffee beans and fresh produce"',
      })
    );
    expect(
      screen.queryByText('Pick up coffee beans and fresh produce')
    ).not.toBeInTheDocument();
  });

  it('creates and deletes a custom list and switches theme', async () => {
    const user = userEvent.setup();
    render(<App loadingDurationMs={0} />);

    await user.click(screen.getByRole('button', { name: 'Create new list' }));
    await user.type(screen.getByLabelText('New list name'), 'Reading');
    await user.click(screen.getByRole('button', { name: 'Add List' }));

    const nav = screen.getByRole('complementary', { name: 'Workspace navigation' });
    expect(within(nav).getByText('Reading')).toBeInTheDocument();

    await user.click(within(nav).getByText('Reading'));
    expect(screen.getByRole('heading', { name: 'Reading' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete list Reading' }));
    expect(within(nav).queryByText('Reading')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'All Tasks' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Dark theme' }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('supports N and / keyboard shortcuts only outside inputs', async () => {
    const user = userEvent.setup();
    render(<App loadingDurationMs={0} />);

    await user.keyboard('n');
    const quickAdd = screen.getByLabelText('New task title');
    expect(quickAdd).toHaveFocus();

    // Typing '/' inside an input should type '/' instead of jumping to search
    await user.type(quickAdd, 'a/b');
    expect(quickAdd).toHaveValue('a/b');

    await user.keyboard('{Escape}');
    expect(quickAdd).not.toHaveFocus();

    await user.keyboard('/');
    expect(screen.getByLabelText('Search tasks')).toHaveFocus();
  });

  it('supports mobile bottom navigation, composer sheet, and touch reorder buttons', async () => {
    const user = userEvent.setup();
    render(<App loadingDurationMs={0} />);

    // Open mobile composer sheet via FAB and add a High-priority task
    await user.click(screen.getByRole('button', { name: 'Add new task' }));
    const sheet = screen.getByRole('dialog', { name: 'New Task' });
    await user.type(within(sheet).getByLabelText('Mobile task title'), 'Buy charger');
    await user.click(within(sheet).getByRole('button', { name: 'High' }));
    await user.click(within(sheet).getByRole('button', { name: 'Add Task' }));

    expect(screen.getByText('Buy charger')).toBeInTheDocument();

    // Expand second task and move it up using touch-friendly Move up button
    await user.click(
      screen.getByText('Plan weekly priorities and review active milestones')
    );
    const moveUpBtn = screen.getByRole('button', {
      name: 'Move "Plan weekly priorities and review active milestones" up',
    });
    await user.click(moveUpBtn);

    const titles = Array.from(document.querySelectorAll('.task-title')).map(
      (el) => el.textContent
    );
    expect(titles[0]).toBe('Plan weekly priorities and review active milestones');

    // Switch views via mobile bottom navigation
    const mobileNav = screen.getByRole('navigation', { name: 'Mobile navigation' });
    await user.click(within(mobileNav).getByRole('button', { name: /Upcoming/i }));
    expect(screen.getByRole('heading', { name: 'Upcoming' })).toBeInTheDocument();
  });
});
