import { FilterCriteria, Priority, SortBy, TodoItem, TodoList } from '../types/todo';
import { getTodayDateString, isDueToday, isOverdue, isUpcoming } from './dates';

const PRIORITY_WEIGHT: Record<Priority, number> = {
  high: 3,
  medium: 2,
  low: 1,
  none: 0,
};

export function filterTodos(todos: TodoItem[], criteria: FilterCriteria): TodoItem[] {
  const todayStr = criteria.todayStr ?? getTodayDateString();
  const query = criteria.searchQuery.trim().toLowerCase();

  return todos.filter((todo) => {
    // Primary view filter
    if (criteria.view === 'today') {
      if (todo.completed) return false;
      if (!isDueToday(todo.dueDate, todayStr) && !isOverdue(todo.dueDate, todo.completed, todayStr)) {
        return false;
      }
    } else if (criteria.view === 'upcoming') {
      if (todo.completed || !isUpcoming(todo.dueDate, todo.completed, todayStr)) {
        return false;
      }
    } else if (criteria.view === 'completed') {
      if (!todo.completed) return false;
    } else if (criteria.view === 'list' && criteria.selectedListId) {
      if (todo.listId !== criteria.selectedListId) return false;
    }

    // Status sub-filter (only meaningful in 'all' and 'list' views)
    if (criteria.view === 'all' || criteria.view === 'list') {
      if (criteria.statusFilter === 'active' && todo.completed) return false;
      if (criteria.statusFilter === 'completed' && !todo.completed) return false;
    }

    // Priority filter
    if (criteria.priorityFilter !== 'all' && todo.priority !== criteria.priorityFilter) {
      return false;
    }

    // Tag filter
    if (criteria.tagFilter && !todo.tags.includes(criteria.tagFilter)) {
      return false;
    }

    // Text search across title, notes, and tags
    if (query) {
      const matchesTitle = todo.title.toLowerCase().includes(query);
      const matchesNotes = todo.notes.toLowerCase().includes(query);
      const matchesTags = todo.tags.some((tag) => tag.toLowerCase().includes(query));
      const matchesSubtasks = todo.subtasks.some((sub) => sub.title.toLowerCase().includes(query));
      if (!matchesTitle && !matchesNotes && !matchesTags && !matchesSubtasks) {
        return false;
      }
    }

    return true;
  });
}

export function sortTodos(todos: TodoItem[], sortBy: SortBy): TodoItem[] {
  const copy = [...todos];

  copy.sort((a, b) => {
    // Always keep incomplete items above completed items when sorting mixed views
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }

    if (sortBy === 'dueDate') {
      if (a.dueDate && b.dueDate && a.dueDate !== b.dueDate) {
        return a.dueDate.localeCompare(b.dueDate);
      }
      if (a.dueDate && !b.dueDate) return -1;
      if (!a.dueDate && b.dueDate) return 1;
    } else if (sortBy === 'priority') {
      const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      if (diff !== 0) return diff;
    } else if (sortBy === 'createdAt') {
      const diff = b.createdAt.localeCompare(a.createdAt);
      if (diff !== 0) return diff;
    }

    return a.order - b.order;
  });

  return copy;
}

export interface ViewCounts {
  allActive: number;
  today: number;
  overdue: number;
  upcoming: number;
  completed: number;
  byList: Record<string, number>;
  tags: Array<{ name: string; count: number }>;
}

export function getViewCounts(
  todos: TodoItem[],
  lists: TodoList[],
  todayStr: string = getTodayDateString()
): ViewCounts {
  const byList: Record<string, number> = {};
  for (const list of lists) {
    byList[list.id] = 0;
  }

  const tagMap = new Map<string, number>();
  let allActive = 0;
  let today = 0;
  let overdue = 0;
  let upcoming = 0;
  let completed = 0;

  for (const todo of todos) {
    if (todo.completed) {
      completed += 1;
      continue;
    }

    allActive += 1;
    byList[todo.listId] = (byList[todo.listId] ?? 0) + 1;

    if (isOverdue(todo.dueDate, todo.completed, todayStr)) {
      overdue += 1;
      today += 1;
    } else if (isDueToday(todo.dueDate, todayStr)) {
      today += 1;
    } else if (isUpcoming(todo.dueDate, todo.completed, todayStr)) {
      upcoming += 1;
    }

    for (const tag of todo.tags) {
      tagMap.set(tag, (tagMap.get(tag) ?? 0) + 1);
    }
  }

  const tags = Array.from(tagMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    allActive,
    today,
    overdue,
    upcoming,
    completed,
    byList,
    tags,
  };
}

export function reorderTodosById(todos: TodoItem[], sourceId: string, targetId: string): TodoItem[] {
  if (sourceId === targetId) return todos;
  const ordered = [...todos].sort((a, b) => a.order - b.order);
  const fromIdx = ordered.findIndex((t) => t.id === sourceId);
  const toIdx = ordered.findIndex((t) => t.id === targetId);
  if (fromIdx === -1 || toIdx === -1) return todos;

  const [moved] = ordered.splice(fromIdx, 1);
  ordered.splice(toIdx, 0, moved);
  return ordered.map((item, idx) => ({ ...item, order: idx }));
}
