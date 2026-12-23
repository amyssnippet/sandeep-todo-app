import React, { useEffect, useState } from 'react';
import { Calendar, Flag, Tag, X } from 'lucide-react';
import { Priority, SmartView, TodoList } from '../types/todo';
import { addDaysToDateString, getTodayDateString } from '../utils/dates';
import { NewTodoInput } from '../hooks/useTodoStore';

interface MobileAddSheetProps {
  isOpen: boolean;
  lists: TodoList[];
  activeView: SmartView | 'list';
  selectedListId: string | null;
  onClose: () => void;
  onAddTodo: (input: NewTodoInput) => void;
}

const PRIORITIES: Array<{ value: Priority; label: string }> = [
  { value: 'none', label: 'None' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

export const MobileAddSheet: React.FC<MobileAddSheetProps> = ({
  isOpen,
  lists,
  activeView,
  selectedListId,
  onClose,
  onAddTodo,
}) => {
  const todayStr = getTodayDateString();
  const tomorrowStr = addDaysToDateString(todayStr, 1);
  const nextWeekStr = addDaysToDateString(todayStr, 7);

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

  useEffect(() => {
    if (isOpen) {
      setDueDate(defaultDueDate);
      setListId(defaultListId);
    }
  }, [isOpen, defaultDueDate, defaultListId]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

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
    onClose();
  };

  return (
    <div
      className="sheet-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="mobile-sheet-title"
    >
      <form
        className="mobile-sheet"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <div className="sheet-grabber" aria-hidden="true" />
        <div className="sheet-header">
          <h2 id="mobile-sheet-title">New Task</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close new task sheet"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sheet-body">
          <input
            type="text"
            className="input-base sheet-title-input"
            placeholder="What needs to get done?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
            aria-label="Mobile task title"
          />

          <textarea
            className="input-base textarea-base"
            rows={2}
            placeholder="Notes (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            aria-label="Mobile task notes"
          />

          <div className="sheet-group">
            <div className="sheet-label">
              <Calendar size={14} /> Due Date
            </div>
            <div className="sheet-chips">
              <button
                type="button"
                className={`pill-btn ${dueDate === null ? 'pill-btn--active' : ''}`}
                onClick={() => setDueDate(null)}
              >
                No date
              </button>
              <button
                type="button"
                className={`pill-btn ${dueDate === todayStr ? 'pill-btn--active' : ''}`}
                onClick={() => setDueDate(todayStr)}
              >
                Today
              </button>
              <button
                type="button"
                className={`pill-btn ${
                  dueDate === tomorrowStr ? 'pill-btn--active' : ''
                }`}
                onClick={() => setDueDate(tomorrowStr)}
              >
                Tomorrow
              </button>
              <button
                type="button"
                className={`pill-btn ${
                  dueDate === nextWeekStr ? 'pill-btn--active' : ''
                }`}
                onClick={() => setDueDate(nextWeekStr)}
              >
                Next week
              </button>
              <input
                type="date"
                className="date-pill-input"
                value={dueDate ?? ''}
                onChange={(e) => setDueDate(e.target.value || null)}
                aria-label="Mobile custom due date"
              />
            </div>
          </div>

          <div className="sheet-group">
            <div className="sheet-label">
              <Flag size={14} /> Priority
            </div>
            <div className="sheet-chips">
              {PRIORITIES.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  className={`pill-btn ${
                    priority === p.value ? 'pill-btn--active' : ''
                  }`}
                  onClick={() => setPriority(p.value)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="sheet-group">
            <div className="sheet-label">List</div>
            <div className="sheet-chips sheet-chips--scroll">
              {lists.map((list) => (
                <button
                  key={list.id}
                  type="button"
                  className={`pill-btn sheet-list-chip ${
                    listId === list.id ? 'pill-btn--active' : ''
                  }`}
                  onClick={() => setListId(list.id)}
                >
                  <span
                    className="list-dot list-dot--sm"
                    style={{ backgroundColor: list.color }}
                    aria-hidden="true"
                  />
                  {list.name}
                </button>
              ))}
            </div>
          </div>

          <div className="sheet-group">
            <div className="sheet-label">
              <Tag size={14} /> Tags
            </div>
            <input
              type="text"
              className="input-base"
              placeholder="e.g. errands, focus"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              aria-label="Mobile task tags"
            />
          </div>
        </div>

        <div className="sheet-footer">
          <button
            type="submit"
            className="btn btn--primary sheet-submit-btn"
            disabled={!title.trim()}
          >
            Add Task
          </button>
        </div>
      </form>
    </div>
  );
};
