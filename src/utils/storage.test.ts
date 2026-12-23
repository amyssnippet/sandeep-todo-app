import { beforeEach, describe, expect, it } from 'vitest';
import {
  createSeedData,
  loadAppData,
  saveAppData,
  STORAGE_KEY,
  validateAppData,
} from './storage';

describe('storage utilities', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('seeds starter data on very first launch', () => {
    const data = loadAppData();
    expect(data.version).toBe(1);
    expect(data.todos.length).toBeGreaterThan(0);
    expect(data.lists.some((l) => l.id === 'inbox')).toBe(true);
    expect(window.localStorage.getItem(STORAGE_KEY)).not.toBeNull();
  });

  it('preserves an intentionally emptied task list across reloads', () => {
    const seed = createSeedData();
    saveAppData({ ...seed, todos: [] });
    const reloaded = loadAppData();
    expect(reloaded.todos).toEqual([]);
  });

  it('validates imported data and restores inbox or reassigns invalid listIds', () => {
    const validated = validateAppData({
      todos: [
        {
          id: 'abc',
          title: '  Imported task  ',
          priority: 'high',
          dueDate: '2026-12-30',
          listId: 'missing-list',
          tags: ['Work', 'work', '  '],
        },
        {
          title: '', // invalid empty title should be skipped
        },
      ],
      lists: [{ id: 'custom', name: 'Side Project', color: '#16a34a' }],
      theme: 'dark',
    });

    expect(validated).not.toBeNull();
    expect(validated?.lists.some((l) => l.id === 'inbox')).toBe(true);
    expect(validated?.todos).toHaveLength(1);
    expect(validated?.todos[0].title).toBe('Imported task');
    expect(validated?.todos[0].listId).toBe('inbox');
    expect(validated?.todos[0].tags).toEqual(['work']);
    expect(validated?.theme).toBe('dark');
  });

  it('rejects malformed payloads', () => {
    expect(validateAppData(null)).toBeNull();
    expect(validateAppData({ lists: [] })).toBeNull();
  });
});
