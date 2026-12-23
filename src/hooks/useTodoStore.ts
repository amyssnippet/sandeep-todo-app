import { useCallback, useEffect, useState } from 'react';
import { AppData, Priority, Subtask, ThemeMode, TodoItem } from '../types/todo';
import {
  createId,
  createSeedData,
  LIST_COLORS,
  loadAppData,
  saveAppData,
  validateAppData,
} from '../utils/storage';
import { reorderTodosById } from '../utils/taskFilters';

export interface NewTodoInput {
  title: string;
  notes?: string;
  priority?: Priority;
  dueDate?: string | null;
  listId?: string;
  tags?: string[];
}

export interface UndoEntry {
  message: string;
  snapshot: AppData;
}

export function useTodoStore() {
  const [data, setData] = useState<AppData>(() => loadAppData());
  const [undoEntry, setUndoEntry] = useState<UndoEntry | null>(null);

  useEffect(() => {
    saveAppData(data);
  }, [data]);

  // Sync resolved theme onto <html> for clean CSS variable switching
  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null;

    const applyTheme = () => {
      const resolved =
        data.theme === 'system'
          ? mediaQuery?.matches
            ? 'dark'
            : 'light'
          : data.theme;
      root.setAttribute('data-theme', resolved);
    };

    applyTheme();
    if (data.theme === 'system' && mediaQuery) {
      mediaQuery.addEventListener('change', applyTheme);
      return () => mediaQuery.removeEventListener('change', applyTheme);
    }
    return undefined;
  }, [data.theme]);

  const commitWithUndo = useCallback(
    (message: string, updater: (prev: AppData) => AppData) => {
      setData((prev) => {
        const next = updater(prev);
        if (next === prev) return prev;
        setUndoEntry({ message, snapshot: prev });
        return next;
      });
    },
    []
  );

  const dismissUndo = useCallback(() => {
    setUndoEntry(null);
  }, []);

  const undo = useCallback(() => {
    setUndoEntry((current) => {
      if (!current) return null;
      setData(current.snapshot);
      return null;
    });
  }, []);

  const addTodo = useCallback((input: NewTodoInput): TodoItem | null => {
    const trimmed = input.title.trim();
    if (!trimmed) return null;

    const normalizedTags = Array.from(
      new Set(
        (input.tags ?? [])
          .map((t) => t.trim().toLowerCase().replace(/^#/, ''))
          .filter(Boolean)
      )
    ).slice(0, 8);

    const baseItem: TodoItem = {
      id: createId('todo'),
      title: trimmed,
      notes: (input.notes ?? '').trim(),
      completed: false,
      priority: input.priority ?? 'none',
      dueDate: input.dueDate ?? null,
      listId: input.listId ?? 'inbox',
      tags: normalizedTags,
      subtasks: [],
      order: 0,
      createdAt: new Date().toISOString(),
      completedAt: null,
    };

    setData((prev) => {
      const minOrder = prev.todos.reduce((min, t) => Math.min(min, t.order), 0);
      const validListId = prev.lists.some((l) => l.id === baseItem.listId)
        ? baseItem.listId
        : 'inbox';
      const item: TodoItem = {
        ...baseItem,
        listId: validListId,
        order: minOrder - 1,
      };
      return {
        ...prev,
        todos: [item, ...prev.todos],
      };
    });

    return baseItem;
  }, []);

  const toggleTodo = useCallback(
    (id: string) => {
      const target = data.todos.find((t) => t.id === id);
      if (!target) return;
      const nextCompleted = !target.completed;
      const label = nextCompleted ? `Completed "${target.title}"` : `Reopened "${target.title}"`;

      commitWithUndo(label, (prev) => ({
        ...prev,
        todos: prev.todos.map((todo) =>
          todo.id === id
            ? {
                ...todo,
                completed: nextCompleted,
                completedAt: nextCompleted ? new Date().toISOString() : null,
              }
            : todo
        ),
      }));
    },
    [commitWithUndo, data.todos]
  );

  const updateTodo = useCallback(
    (
      id: string,
      patch: Partial<
        Pick<TodoItem, 'title' | 'notes' | 'priority' | 'dueDate' | 'listId' | 'tags'>
      >
    ) => {
      setData((prev) => ({
        ...prev,
        todos: prev.todos.map((todo) => {
          if (todo.id !== id) return todo;
          const nextTitle =
            patch.title !== undefined ? patch.title.trim() || todo.title : todo.title;
          const nextTags =
            patch.tags !== undefined
              ? Array.from(
                  new Set(
                    patch.tags
                      .map((t) => t.trim().toLowerCase().replace(/^#/, ''))
                      .filter(Boolean)
                  )
                ).slice(0, 8)
              : todo.tags;
          return {
            ...todo,
            ...patch,
            title: nextTitle,
            tags: nextTags,
          };
        }),
      }));
    },
    []
  );

  const deleteTodo = useCallback(
    (id: string) => {
      const target = data.todos.find((t) => t.id === id);
      if (!target) return;
      commitWithUndo(`Deleted "${target.title}"`, (prev) => ({
        ...prev,
        todos: prev.todos.filter((t) => t.id !== id),
      }));
    },
    [commitWithUndo, data.todos]
  );

  const clearCompleted = useCallback(() => {
    const count = data.todos.filter((t) => t.completed).length;
    if (count === 0) return;
    commitWithUndo(
      `Cleared ${count} completed ${count === 1 ? 'task' : 'tasks'}`,
      (prev) => ({
        ...prev,
        todos: prev.todos.filter((t) => !t.completed),
      })
    );
  }, [commitWithUndo, data.todos]);

  const addSubtask = useCallback((todoId: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const subtask: Subtask = {
      id: createId('sub'),
      title: trimmed,
      completed: false,
    };
    setData((prev) => ({
      ...prev,
      todos: prev.todos.map((todo) =>
        todo.id === todoId
          ? { ...todo, subtasks: [...todo.subtasks, subtask] }
          : todo
      ),
    }));
  }, []);

  const toggleSubtask = useCallback((todoId: string, subtaskId: string) => {
    setData((prev) => ({
      ...prev,
      todos: prev.todos.map((todo) =>
        todo.id === todoId
          ? {
              ...todo,
              subtasks: todo.subtasks.map((sub) =>
                sub.id === subtaskId ? { ...sub, completed: !sub.completed } : sub
              ),
            }
          : todo
      ),
    }));
  }, []);

  const deleteSubtask = useCallback((todoId: string, subtaskId: string) => {
    setData((prev) => ({
      ...prev,
      todos: prev.todos.map((todo) =>
        todo.id === todoId
          ? {
              ...todo,
              subtasks: todo.subtasks.filter((sub) => sub.id !== subtaskId),
            }
          : todo
      ),
    }));
  }, []);

  const reorderTodos = useCallback((sourceId: string, targetId: string) => {
    setData((prev) => ({
      ...prev,
      todos: reorderTodosById(prev.todos, sourceId, targetId),
    }));
  }, []);

  const addList = useCallback((name: string, color?: string): string | null => {
    const trimmed = name.trim().slice(0, 40);
    if (!trimmed) return null;
    const id = createId('list');
    setData((prev) => {
      const chosenColor = color || LIST_COLORS[prev.lists.length % LIST_COLORS.length];
      return {
        ...prev,
        lists: [...prev.lists, { id, name: trimmed, color: chosenColor }],
      };
    });
    return id;
  }, []);

  const deleteList = useCallback(
    (listId: string) => {
      const target = data.lists.find((l) => l.id === listId);
      if (!target || target.isDefault || listId === 'inbox') return;

      commitWithUndo(`Removed list "${target.name}" (tasks moved to Inbox)`, (prev) => ({
        ...prev,
        lists: prev.lists.filter((l) => l.id !== listId),
        todos: prev.todos.map((todo) =>
          todo.listId === listId ? { ...todo, listId: 'inbox' } : todo
        ),
      }));
    },
    [commitWithUndo, data.lists]
  );

  const setTheme = useCallback((theme: ThemeMode) => {
    setData((prev) => ({ ...prev, theme }));
  }, []);

  const importDataFromJson = useCallback(
    (jsonText: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(jsonText) as unknown;
        const validated = validateAppData(parsed);
        if (!validated) {
          return { ok: false, error: 'Invalid Taskflow backup file format.' };
        }
        commitWithUndo('Imported tasks from backup', () => validated);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not parse JSON file.' };
      }
    },
    [commitWithUndo]
  );

  const exportDataToJson = useCallback((): string => {
    return JSON.stringify(data, null, 2);
  }, [data]);

  const resetSampleData = useCallback(() => {
    commitWithUndo('Loaded sample tasks', () => ({
      ...createSeedData(),
      theme: data.theme,
    }));
  }, [commitWithUndo, data.theme]);

  return {
    data,
    undoEntry,
    undo,
    dismissUndo,
    addTodo,
    toggleTodo,
    updateTodo,
    deleteTodo,
    clearCompleted,
    addSubtask,
    toggleSubtask,
    deleteSubtask,
    reorderTodos,
    addList,
    deleteList,
    setTheme,
    importDataFromJson,
    exportDataToJson,
    resetSampleData,
  };
}
