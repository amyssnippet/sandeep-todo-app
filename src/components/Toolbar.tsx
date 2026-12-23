import React from 'react';
import { ArrowUpDown, Filter, Search, Trash2, X } from 'lucide-react';
import { Priority, SmartView, SortBy, StatusFilter } from '../types/todo';

interface ToolbarProps {
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  searchQuery: string;
  priorityFilter: Priority | 'all';
  statusFilter: StatusFilter;
  sortBy: SortBy;
  activeView: SmartView | 'list';
  completedCount: number;
  onSearchChange: (value: string) => void;
  onPriorityFilterChange: (value: Priority | 'all') => void;
  onStatusFilterChange: (value: StatusFilter) => void;
  onSortChange: (value: SortBy) => void;
  onClearCompleted: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  searchInputRef,
  searchQuery,
  priorityFilter,
  statusFilter,
  sortBy,
  activeView,
  completedCount,
  onSearchChange,
  onPriorityFilterChange,
  onStatusFilterChange,
  onSortChange,
  onClearCompleted,
}) => {
  const showStatusTabs = activeView === 'all' || activeView === 'list';

  return (
    <div className="toolbar">
      <div className="search-box">
        <Search size={15} className="search-icon" aria-hidden="true" />
        <input
          ref={searchInputRef}
          type="search"
          className="search-input"
          placeholder="Search tasks, notes, tags... (/)"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search tasks"
        />
        {searchQuery && (
          <button
            type="button"
            className="search-clear"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
          >
            <X size={14} />
          </button>
        )}
      </div>

      <div className="toolbar-controls">
        {showStatusTabs && (
          <div className="segmented" role="tablist" aria-label="Task status filter">
            {(['all', 'active', 'completed'] as StatusFilter[]).map((status) => (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={statusFilter === status}
                className={`segmented-btn ${
                  statusFilter === status ? 'segmented-btn--active' : ''
                }`}
                onClick={() => onStatusFilterChange(status)}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        )}

        <label className="select-wrap" title="Filter by priority">
          <Filter size={13} className="select-wrap-icon" />
          <select
            className="select-compact"
            value={priorityFilter}
            onChange={(e) =>
              onPriorityFilterChange(e.target.value as Priority | 'all')
            }
            aria-label="Filter by priority"
          >
            <option value="all">All priorities</option>
            <option value="high">High priority</option>
            <option value="medium">Medium priority</option>
            <option value="low">Low priority</option>
            <option value="none">No priority</option>
          </select>
        </label>

        <label className="select-wrap" title="Sort tasks">
          <ArrowUpDown size={13} className="select-wrap-icon" />
          <select
            className="select-compact"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortBy)}
            aria-label="Sort tasks"
          >
            <option value="manual">Manual order</option>
            <option value="dueDate">Due date</option>
            <option value="priority">Priority</option>
            <option value="createdAt">Newest first</option>
          </select>
        </label>

        {completedCount > 0 && (
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={onClearCompleted}
            title="Remove all completed tasks"
          >
            <Trash2 size={14} />
            Clear completed ({completedCount})
          </button>
        )}
      </div>
    </div>
  );
};
