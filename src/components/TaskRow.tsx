import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  GripVertical,
  Hash,
  ListChecks,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { Priority, TodoItem, TodoList } from '../types/todo';
import {
  addDaysToDateString,
  formatDueDateLabel,
  getTodayDateString,
  isDueToday,
  isOverdue,
} from '../utils/dates';

interface TaskRowProps {
  todo: TodoItem;
  lists: TodoList[];
  canReorder: boolean;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onToggleComplete: (id: string) => void;
  onUpdateTodo: (
    id: string,
    patch: Partial<
      Pick<TodoItem, 'title' | 'notes' | 'priority' | 'dueDate' | 'listId' | 'tags'>
    >
  ) => void;
  onDeleteTodo: (id: string) => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onAddSubtask: (todoId: string, title: string) => void;
  onToggleSubtask: (todoId: string, subtaskId: string) => void;
  onDeleteSubtask: (todoId: string, subtaskId: string) => void;
  onSelectTag: (tag: string) => void;
  onDragStart: (id: string) => void;
  onDragOver: (e: React.DragEvent, id: string) => void;
  onDrop: (id: string) => void;
  onDragEnd: () => void;
  isDragTarget: boolean;
}

const PRIORITY_LABELS: Record<Priority, string> = {
  none: 'None',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export const TaskRow: React.FC<TaskRowProps> = ({
  todo,
  lists,
  canReorder,
  canMoveUp = false,
  canMoveDown = false,
  isExpanded,
  onToggleExpand,
  onToggleComplete,
  onUpdateTodo,
  onDeleteTodo,
  onMoveUp,
  onMoveDown,
  onAddSubtask,
  onToggleSubtask,
  onDeleteSubtask,
  onSelectTag,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  isDragTarget,
}) => {
  const [subtaskDraft, setSubtaskDraft] = useState('');
  const [tagDraft, setTagDraft] = useState('');

  const todayStr = getTodayDateString();
  const tomorrowStr = addDaysToDateString(todayStr, 1);
  const overdue = isOverdue(todo.dueDate, todo.completed, todayStr);
  const dueToday = isDueToday(todo.dueDate, todayStr);
  const dueLabel = formatDueDateLabel(todo.dueDate, todayStr);
  const list = lists.find((l) => l.id === todo.listId) ?? lists[0];

  const completedSubtasks = todo.subtasks.filter((s) => s.completed).length;

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subtaskDraft.trim()) return;
    onAddSubtask(todo.id, subtaskDraft);
    setSubtaskDraft('');
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = tagDraft.trim().toLowerCase().replace(/^#/, '');
    if (!cleaned) return;
    if (!todo.tags.includes(cleaned)) {
      onUpdateTodo(todo.id, { tags: [...todo.tags, cleaned] });
    }
    setTagDraft('');
  };

  return (
    <article
      className={`task-card ${todo.completed ? 'task-card--completed' : ''} ${
        isExpanded ? 'task-card--expanded' : ''
      } ${isDragTarget ? 'task-card--drag-target' : ''}`}
      draggable={canReorder && !isExpanded}
      onDragStart={() => onDragStart(todo.id)}
      onDragOver={(e) => onDragOver(e, todo.id)}
      onDrop={() => onDrop(todo.id)}
      onDragEnd={onDragEnd}
    >
      <div className="task-row-main">
        {canReorder && (
          <span
            className="drag-handle"
            title="Drag to reorder"
            aria-hidden="true"
          >
            <GripVertical size={15} />
          </span>
        )}

        <button
          type="button"
          className={`task-checkbox task-checkbox--${todo.priority} ${
            todo.completed ? 'task-checkbox--checked' : ''
          }`}
          onClick={() => onToggleComplete(todo.id)}
          aria-label={
            todo.completed
              ? `Mark "${todo.title}" as incomplete`
              : `Mark "${todo.title}" as complete`
          }
          aria-pressed={todo.completed}
        >
          {todo.completed && <Check size={13} strokeWidth={3} />}
        </button>

        <div className="task-summary" onClick={onToggleExpand}>
          <div className="task-title-line">
            <span className="task-title">{todo.title}</span>
          </div>

          <div className="task-meta">
            {list && (
              <span className="meta-chip meta-chip--list">
                <span
                  className="list-dot list-dot--sm"
                  style={{ backgroundColor: list.color }}
                  aria-hidden="true"
                />
                {list.name}
              </span>
            )}

            {dueLabel && (
              <span
                className={`meta-chip ${
                  overdue
                    ? 'meta-chip--overdue'
                    : dueToday
                    ? 'meta-chip--today'
                    : 'meta-chip--date'
                }`}
              >
                <Calendar size={12} />
                {overdue ? `Overdue · ${dueLabel}` : dueLabel}
              </span>
            )}

            {todo.priority !== 'none' && (
              <span className={`meta-chip meta-chip--priority-${todo.priority}`}>
                {PRIORITY_LABELS[todo.priority]}
              </span>
            )}

            {todo.subtasks.length > 0 && (
              <span className="meta-chip meta-chip--subtasks">
                <ListChecks size={12} />
                {completedSubtasks}/{todo.subtasks.length}
              </span>
            )}

            {todo.tags.map((tag) => (
              <button
                key={tag}
                type="button"
                className="meta-tag"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectTag(tag);
                }}
                title={`Filter by #${tag}`}
              >
                <Hash size={11} />
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div className="task-row-actions">
          <button
            type="button"
            className="icon-btn icon-btn--sm"
            onClick={onToggleExpand}
            aria-expanded={isExpanded}
            aria-label={isExpanded ? 'Collapse task details' : 'Edit task details'}
            title="Details"
          >
            {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
          <button
            type="button"
            className="icon-btn icon-btn--sm icon-btn--danger"
            onClick={() => onDeleteTodo(todo.id)}
            aria-label={`Delete "${todo.title}"`}
            title="Delete task"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="task-details">
          <div className="details-grid">
            <label className="field">
              <span className="field-label">Title</span>
              <input
                type="text"
                className="input-base"
                value={todo.title}
                onChange={(e) => onUpdateTodo(todo.id, { title: e.target.value })}
              />
            </label>

            <label className="field">
              <span className="field-label">Notes</span>
              <textarea
                className="input-base textarea-base"
                rows={2}
                placeholder="Add details, links, or reminders..."
                value={todo.notes}
                onChange={(e) => onUpdateTodo(todo.id, { notes: e.target.value })}
              />
            </label>
          </div>

          <div className="details-controls">
            <div className="field-inline">
              <span className="field-label">Due date</span>
              <div className="inline-pills">
                <button
                  type="button"
                  className={`pill-btn ${
                    todo.dueDate === todayStr ? 'pill-btn--active' : ''
                  }`}
                  onClick={() => onUpdateTodo(todo.id, { dueDate: todayStr })}
                >
                  Today
                </button>
                <button
                  type="button"
                  className={`pill-btn ${
                    todo.dueDate === tomorrowStr ? 'pill-btn--active' : ''
                  }`}
                  onClick={() => onUpdateTodo(todo.id, { dueDate: tomorrowStr })}
                >
                  Tomorrow
                </button>
                <input
                  type="date"
                  className="date-pill-input"
                  value={todo.dueDate ?? ''}
                  onChange={(e) =>
                    onUpdateTodo(todo.id, { dueDate: e.target.value || null })
                  }
                  aria-label="Edit due date"
                />
                {todo.dueDate && (
                  <button
                    type="button"
                    className="pill-clear"
                    onClick={() => onUpdateTodo(todo.id, { dueDate: null })}
                    aria-label="Clear due date"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            <div className="field-inline">
              <span className="field-label">Priority</span>
              <select
                className="select-pill"
                value={todo.priority}
                onChange={(e) =>
                  onUpdateTodo(todo.id, { priority: e.target.value as Priority })
                }
                aria-label="Edit priority"
              >
                <option value="none">None</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="field-inline">
              <span className="field-label">List</span>
              <select
                className="select-pill"
                value={todo.listId}
                onChange={(e) => onUpdateTodo(todo.id, { listId: e.target.value })}
                aria-label="Edit list"
              >
                {lists.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="subtasks-section">
            <div className="field-label">Subtasks</div>
            {todo.subtasks.length > 0 && (
              <ul className="subtask-list">
                {todo.subtasks.map((sub) => (
                  <li key={sub.id} className="subtask-item">
                    <label className="subtask-label">
                      <input
                        type="checkbox"
                        checked={sub.completed}
                        onChange={() => onToggleSubtask(todo.id, sub.id)}
                      />
                      <span
                        className={
                          sub.completed ? 'subtask-title--done' : 'subtask-title'
                        }
                      >
                        {sub.title}
                      </span>
                    </label>
                    <button
                      type="button"
                      className="icon-btn icon-btn--xs"
                      onClick={() => onDeleteSubtask(todo.id, sub.id)}
                      aria-label={`Remove subtask ${sub.title}`}
                    >
                      <X size={13} />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <form className="subtask-add-form" onSubmit={handleAddSubtask}>
              <input
                type="text"
                className="input-sm"
                placeholder="Add a subtask..."
                value={subtaskDraft}
                onChange={(e) => setSubtaskDraft(e.target.value)}
                aria-label="New subtask title"
              />
              <button
                type="submit"
                className="btn btn--ghost btn--xs"
                disabled={!subtaskDraft.trim()}
              >
                <Plus size={13} /> Add
              </button>
            </form>
          </div>

          <div className="tags-editor">
            <div className="field-label">Tags</div>
            <div className="tags-editor-row">
              {todo.tags.map((tag) => (
                <span key={tag} className="tag-removable">
                  #{tag}
                  <button
                    type="button"
                    className="tag-remove-btn"
                    onClick={() =>
                      onUpdateTodo(todo.id, {
                        tags: todo.tags.filter((t) => t !== tag),
                      })
                    }
                    aria-label={`Remove tag ${tag}`}
                  >
                    <X size={11} />
                  </button>
                </span>
              ))}
              <form className="tag-add-form" onSubmit={handleAddTag}>
                <input
                  type="text"
                  className="input-pill"
                  placeholder="Add tag..."
                  value={tagDraft}
                  onChange={(e) => setTagDraft(e.target.value)}
                  aria-label="Add tag"
                />
              </form>
            </div>
          </div>

          {canReorder && (canMoveUp || canMoveDown) && (
            <div className="reorder-controls">
              <span className="field-label">Order</span>
              <div className="inline-pills">
                <button
                  type="button"
                  className="btn btn--ghost btn--xs"
                  onClick={onMoveUp}
                  disabled={!canMoveUp}
                  aria-label={`Move "${todo.title}" up`}
                >
                  <ArrowUp size={13} /> Move up
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--xs"
                  onClick={onMoveDown}
                  disabled={!canMoveDown}
                  aria-label={`Move "${todo.title}" down`}
                >
                  <ArrowDown size={13} /> Move down
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </article>
  );
};
