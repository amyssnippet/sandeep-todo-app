export type Priority = 'none' | 'low' | 'medium' | 'high';

export type SmartView = 'all' | 'today' | 'upcoming' | 'completed';

export type SortBy = 'manual' | 'dueDate' | 'priority' | 'createdAt';

export type StatusFilter = 'all' | 'active' | 'completed';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TodoList {
  id: string;
  name: string;
  color: string;
  isDefault?: boolean;
}

export interface TodoItem {
  id: string;
  title: string;
  notes: string;
  completed: boolean;
  priority: Priority;
  dueDate: string | null; // YYYY-MM-DD in local time
  listId: string;
  tags: string[];
  subtasks: Subtask[];
  order: number;
  createdAt: string;
  completedAt: string | null;
}

export interface AppData {
  version: 1;
  todos: TodoItem[];
  lists: TodoList[];
  theme: ThemeMode;
}

export interface FilterCriteria {
  view: SmartView | 'list';
  selectedListId: string | null;
  searchQuery: string;
  priorityFilter: Priority | 'all';
  statusFilter: StatusFilter;
  tagFilter: string | null;
  todayStr?: string;
}
