import React, { useEffect, useState } from 'react';
import { Calendar, ChevronDown, ChevronUp, Flag, Plus, Tag } from 'lucide-react';
import { Priority, SmartView, TodoList } from '../types/todo';
import { addDaysToDateString, getTodayDateString } from '../utils/dates';
import { NewTodoInput } from '../hooks/useTodoStore';

interface QuickAddBarProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  lists: TodoList[];
  activeView: SmartView | 'list';
  selectedListId: string | null;
  onAddTodo: (input: NewTodoInput) => void;
}

export const QuickAddBar: React.FC<QuickAddBarProps> = ({
  inputRef,
  lists,
  activeView,
  selectedListId,
  onAddTodo,
}) => {
  const todayStr = getTodayDateString();
  const tomorrowStr = addDaysToDateString(todayStr, 1);

  const defaultDueDate =
    activeView === 'today'
      ? todayStr
      : activeView === 'upcoming'
      ? tomorrowStr
      : null;

  const defaultListId =
    activeView === 'list' && selectedListId ? selectedListId : 'inbox';

  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState<Priority>('none');
  const [dueDate, setDueDate] = useState<string | null>(defaultDueDate);
  const [listId, setListId] = useState<string>(defaultListId);
  const [tagsText, setTagsText] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  // Sync contextual defaults when user switches views while composer is empty
  useEffect(() => {
    if (!title.trim()) {
      setDueDate(defaultDueDate);
      setListId(defaultListId);
    }
  }, [defaultDueDate, defaultListId, title]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    const tags = tagsText
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    onAddTodo({
      title: trimmed,
      notes,
      priority,
      dueDate,
      listId,
      tags,
    });

    setTitle('');
    setNotes('');
    setPriority('none');
    setTagsText('');
    setDueDate(defaultDueDate);
    setListId(defaultListId);
  };

  return (
    <form className="quick-add" onSubmit={handleSubmit}>
      <div className="quick-add-main">
        <span className="quick-add-plus" aria-hidden="true">
          <Plus size={18} />
        </span>
        <input
          ref={inputRef}
          type="text"
          className="quick-add-input"
          placeholder="Add a task..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onFocus={() => {
            if (!isExpanded && title.length > 0) setIsExpanded(true);
          }}
          aria-label="New task title"
        />
        <button
          type="button"
          className="icon-btn icon-btn--sm"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          aria-label={isExpanded ? 'Hide task options' : 'Show task options'}
          title="Task details & options"
        >
          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        <button
          type="submit"
          className="btn btn--primary"
          disabled={!title.trim()}
        >
          Add Task
        </button>
      </div>

      {(isExpanded || title.trim().length > 0) && (
        <div className="quick-add-options">
          <div className="quick-add-pills">
            <div className="option-group" aria-label="Due date">
              <Calendar size={14} className="option-icon" />
              <button
                type="button"
                className={`pill-btn ${dueDate === todayStr ? 'pill-btn--active' : ''}`}
                onClick={() => setDueDate(dueDate === todayStr ? null : todayStr)}
              >
                Today
              </button>
              <button
                type="button"
                className={`pill-btn ${dueDate === tomorrowStr ? 'pill-btn--active' : ''}`}
                onClick={() =>
                  setDueDate(dueDate === tomorrowStr ? null : tomorrowStr)
                }
              >
                Tomorrow
              </button>
              <input
                type="date"
                className="date-pill-input"
                value={dueDate ?? ''}
                onChange={(e) => setDueDate(e.target.value || null)}
                aria-label="Custom due date"
              />
              {dueDate && (
                <button
                  type="button"
                  className="pill-clear"
                  onClick={() => setDueDate(null)}
                  aria-label="Clear due date"
                >
                  ×
                </button>
              )}
            </div>

            <div className="option-group">
              <Flag size={14} className="option-icon" />
              <select
                className="select-pill"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                aria-label="Task priority"
              >
                <option value="none">No priority</option>
                <option value="low">Low priority</option>
                <option value="medium">Medium priority</option>
                <option value="high">High priority</option>
              </select>
            </div>

            <div className="option-group">
              <select
                className="select-pill"
                value={listId}
                onChange={(e) => setListId(e.target.value)}
                aria-label="Task list"
              >
                {lists.map((list) => (
                  <option key={list.id} value={list.id}>
                    {list.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="option-group">
              <Tag size={14} className="option-icon" />
              <input
                type="text"
                className="input-pill"
                placeholder="Tags (comma separated)"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                aria-label="Task tags"
              />
            </div>
          </div>

          {isExpanded && (
            <textarea
              className="quick-add-notes"
              rows={2}
              placeholder="Optional notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              aria-label="Task notes"
            />
          )}
        </div>
      )}
    </form>
  );
};
