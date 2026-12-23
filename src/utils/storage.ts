import { Priority, Subtask, TodoItem, TodoList, AppData, ThemeMode } from '../types/todo';
import { addDaysToDateString, getTodayDateString, isValidYMD } from './dates';

export const STORAGE_KEY = 'taskflow.todo.v1';

export const LIST_COLORS = [
  '#2563eb', // blue
  '#0d9488', // teal
  '#d97706', // amber
  '#dc2626', // red
  '#7c3aed', // violet
  '#db2777', // pink
  '#16a34a', // green
  '#475569', // slate
];

export const DEFAULT_LISTS: TodoList[] = [
  { id: 'inbox', name: 'Inbox', color: '#2563eb', isDefault: true },
  { id: 'personal', name: 'Personal', color: '#0d9488' },
  { id: 'work', name: 'Work', color: '#7c3aed' },
];

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function createSeedData(now: Date = new Date()): AppData {
  const today = getTodayDateString(now);
  const tomorrow = addDaysToDateString(today, 1);
  const nextWeek = addDaysToDateString(today, 4);
  const timestamp = now.toISOString();

  const todos: TodoItem[] = [
    {
      id: createId('todo'),
      title: 'Plan weekly priorities and review active milestones',
      notes: 'Focus on the top 3 deliverables before noon.',
      completed: false,
      priority: 'high',
      dueDate: today,
      listId: 'work',
      tags: ['planning', 'focus'],
      subtasks: [
        { id: createId('sub'), title: 'Check open calendar commitments', completed: true },
        { id: createId('sub'), title: 'Block 90-minute deep work session', completed: false },
      ],
      order: 0,
      createdAt: timestamp,
      completedAt: null,
    },
    {
      id: createId('todo'),
      title: 'Pick up coffee beans and fresh produce',
      notes: 'Medium roast whole bean + spinach, lemons, and berries.',
      completed: false,
      priority: 'medium',
      dueDate: today,
      listId: 'personal',
      tags: ['errands'],
      subtasks: [],
      order: 1,
      createdAt: timestamp,
      completedAt: null,
    },
    {
      id: createId('todo'),
      title: 'Draft project status summary for stakeholders',
      notes: 'Keep it under 5 bullet points with next-week risks.',
      completed: false,
      priority: 'low',
      dueDate: tomorrow,
      listId: 'work',
      tags: ['writing'],
      subtasks: [],
      order: 2,
      createdAt: timestamp,
      completedAt: null,
    },
    {
      id: createId('todo'),
      title: 'Schedule annual bike tune-up',
      notes: '',
      completed: false,
      priority: 'none',
      dueDate: nextWeek,
      listId: 'inbox',
      tags: ['health'],
      subtasks: [],
      order: 3,
      createdAt: timestamp,
      completedAt: null,
    },
  ];

  return {
    version: 1,
    todos,
    lists: DEFAULT_LISTS.map((list) => ({ ...list })),
    theme: 'system',
  };
}

const VALID_PRIORITIES = new Set<Priority>(['none', 'low', 'medium', 'high']);
const VALID_THEMES = new Set<ThemeMode>(['light', 'dark', 'system']);

function sanitizeSubtask(raw: unknown): Subtask | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Record<string, unknown>;
  if (typeof candidate.title !== 'string' || !candidate.title.trim()) return null;
  return {
    id: typeof candidate.id === 'string' && candidate.id.trim() ? candidate.id : createId('sub'),
    title: candidate.title.trim(),
    completed: Boolean(candidate.completed),
  };
}

function sanitizeList(raw: unknown): TodoList | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Record<string, unknown>;
  if (typeof candidate.id !== 'string' || !candidate.id.trim()) return null;
  if (typeof candidate.name !== 'string' || !candidate.name.trim()) return null;
  const color =
    typeof candidate.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(candidate.color)
      ? candidate.color
      : LIST_COLORS[0];

  return {
    id: candidate.id.trim(),
    name: candidate.name.trim().slice(0, 40),
    color,
    isDefault: candidate.id.trim() === 'inbox' ? true : Boolean(candidate.isDefault),
  };
}

function sanitizeTodo(raw: unknown, validListIds: Set<string>, index: number): TodoItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Record<string, unknown>;
  if (typeof candidate.title !== 'string' || !candidate.title.trim()) return null;

  const priority: Priority =
    typeof candidate.priority === 'string' && VALID_PRIORITIES.has(candidate.priority as Priority)
      ? (candidate.priority as Priority)
      : 'none';

  const rawDue = typeof candidate.dueDate === 'string' ? candidate.dueDate : null;
  const dueDate = rawDue && isValidYMD(rawDue) ? rawDue : null;

  const listId =
    typeof candidate.listId === 'string' && validListIds.has(candidate.listId)
      ? candidate.listId
      : 'inbox';

  const tags = Array.isArray(candidate.tags)
    ? Array.from(
        new Set(
          candidate.tags
            .filter((t): t is string => typeof t === 'string')
            .map((t) => t.trim().toLowerCase())
            .filter(Boolean)
        )
      ).slice(0, 8)
    : [];

  const subtasks = Array.isArray(candidate.subtasks)
    ? candidate.subtasks.map(sanitizeSubtask).filter((s): s is Subtask => s !== null)
    : [];

  const completed = Boolean(candidate.completed);
  const createdAt =
    typeof candidate.createdAt === 'string' && !Number.isNaN(Date.parse(candidate.createdAt))
      ? candidate.createdAt
      : new Date().toISOString();

  return {
    id: typeof candidate.id === 'string' && candidate.id.trim() ? candidate.id : createId('todo'),
    title: candidate.title.trim(),
    notes: typeof candidate.notes === 'string' ? candidate.notes : '',
    completed,
    priority,
    dueDate,
    listId,
    tags,
    subtasks,
    order: typeof candidate.order === 'number' && Number.isFinite(candidate.order) ? candidate.order : index,
    createdAt,
    completedAt:
      completed && typeof candidate.completedAt === 'string' ? candidate.completedAt : completed ? createdAt : null,
  };
}

export function validateAppData(raw: unknown): AppData | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.todos)) return null;

  const rawLists = Array.isArray(obj.lists)
    ? obj.lists.map(sanitizeList).filter((l): l is TodoList => l !== null)
    : [];

  const hasInbox = rawLists.some((l) => l.id === 'inbox');
  const lists: TodoList[] = hasInbox
    ? rawLists
    : [{ id: 'inbox', name: 'Inbox', color: '#2563eb', isDefault: true }, ...rawLists];

  const validListIds = new Set(lists.map((l) => l.id));

  const todos = obj.todos
    .map((item, idx) => sanitizeTodo(item, validListIds, idx))
    .filter((t): t is TodoItem => t !== null);

  const theme: ThemeMode =
    typeof obj.theme === 'string' && VALID_THEMES.has(obj.theme as ThemeMode)
      ? (obj.theme as ThemeMode)
      : 'system';

  return {
    version: 1,
    todos,
    lists,
    theme,
  };
}

export function loadAppData(): AppData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seed = createSeedData();
      saveAppData(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as unknown;
    const validated = validateAppData(parsed);
    if (validated) return validated;
  } catch {
    // Fall back safely if storage is unreadable or corrupted
  }
  return createSeedData();
}

export function saveAppData(data: AppData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}
