import { describe, expect, it } from 'vitest';
import { TodoItem, TodoList } from '../types/todo';
import {
  filterTodos,
  getViewCounts,
  reorderTodosById,
  sortTodos,
} from './taskFilters';

const LISTS: TodoList[] = [
  { id: 'inbox', name: 'Inbox', color: '#2563eb', isDefault: true },
  { id: 'work', name: 'Work', color: '#7c3aed' },
];

const TODAY = '2026-12-23';

function makeTodo(overrides: Partial<TodoItem>): TodoItem {
  return {
    id: 't1',
    title: 'Sample',
    notes: '',
    completed: false,
    priority: 'none',
    dueDate: null,
    listId: 'inbox',
    tags: [],
    subtasks: [],
    order: 0,
    createdAt: '2026-12-20T10:00:00.000Z',
    completedAt: null,
    ...overrides,
  };
}

describe('taskFilters utilities', () => {
  const todos: TodoItem[] = [
    makeTodo({
      id: 'overdue',
      title: 'Pay utility bill',
      dueDate: '2026-12-21',
      priority: 'high',
      listId: 'inbox',
      tags: ['bills'],
      order: 0,
    }),
    makeTodo({
      id: 'today',
      title: 'Ship release notes',
      notes: 'Include migration steps',
      dueDate: '2026-12-23',
      priority: 'medium',
      listId: 'work',
      tags: ['release'],
      subtasks: [{ id: 's1', title: 'Proofread changelog', completed: false }],
      order: 1,
    }),
    makeTodo({
      id: 'upcoming',
      title: 'Dentist appointment',
      dueDate: '2026-12-27',
      priority: 'low',
      listId: 'inbox',
      order: 2,
    }),
    makeTodo({
      id: 'done',
      title: 'Clean desk',
      completed: true,
      dueDate: '2026-12-23',
      listId: 'work',
      order: 3,
      completedAt: '2026-12-23T08:00:00.000Z',
    }),
  ];

  it('filters Today view to active tasks due today or overdue', () => {
    const res = filterTodos(todos, {
      view: 'today',
      selectedListId: null,
      searchQuery: '',
      priorityFilter: 'all',
      statusFilter: 'all',
      tagFilter: null,
      todayStr: TODAY,
    });
    expect(res.map((t) => t.id)).toEqual(['overdue', 'today']);
  });

  it('filters Upcoming view to active tasks due after today', () => {
    const res = filterTodos(todos, {
      view: 'upcoming',
      selectedListId: null,
      searchQuery: '',
      priorityFilter: 'all',
      statusFilter: 'all',
      tagFilter: null,
      todayStr: TODAY,
    });
    expect(res.map((t) => t.id)).toEqual(['upcoming']);
  });

  it('filters Completed view to completed tasks only', () => {
    const res = filterTodos(todos, {
      view: 'completed',
      selectedListId: null,
      searchQuery: '',
      priorityFilter: 'all',
      statusFilter: 'all',
      tagFilter: null,
      todayStr: TODAY,
    });
    expect(res.map((t) => t.id)).toEqual(['done']);
  });

  it('searches across title, notes, tags, and subtasks', () => {
    const bySubtask = filterTodos(todos, {
      view: 'all',
      selectedListId: null,
      searchQuery: 'changelog',
      priorityFilter: 'all',
      statusFilter: 'all',
      tagFilter: null,
      todayStr: TODAY,
    });
    expect(bySubtask.map((t) => t.id)).toEqual(['today']);

    const byNote = filterTodos(todos, {
      view: 'all',
      selectedListId: null,
      searchQuery: 'migration',
      priorityFilter: 'all',
      statusFilter: 'all',
      tagFilter: null,
      todayStr: TODAY,
    });
    expect(byNote.map((t) => t.id)).toEqual(['today']);
  });

  it('sorts by dueDate and priority while keeping completed items last', () => {
    const byDate = sortTodos(todos, 'dueDate');
    expect(byDate.map((t) => t.id)).toEqual(['overdue', 'today', 'upcoming', 'done']);

    const byPriority = sortTodos(todos, 'priority');
    expect(byPriority.map((t) => t.id)).toEqual(['overdue', 'today', 'upcoming', 'done']);
  });

  it('computes sidebar view counts and tag counts', () => {
    const counts = getViewCounts(todos, LISTS, TODAY);
    expect(counts.allActive).toBe(3);
    expect(counts.today).toBe(2);
    expect(counts.overdue).toBe(1);
    expect(counts.upcoming).toBe(1);
    expect(counts.completed).toBe(1);
    expect(counts.byList.inbox).toBe(2);
    expect(counts.byList.work).toBe(1);
    expect(counts.tags).toEqual([
      { name: 'bills', count: 1 },
      { name: 'release', count: 1 },
    ]);
  });

  it('reorders tasks cleanly by id', () => {
    const reordered = reorderTodosById(todos, 'upcoming', 'overdue');
    const orderedIds = [...reordered]
      .sort((a, b) => a.order - b.order)
      .map((t) => t.id);
    expect(orderedIds).toEqual(['upcoming', 'overdue', 'today', 'done']);
  });
});
