import React, { useRef, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Download,
  Hash,
  Inbox,
  Keyboard,
  Layers,
  Monitor,
  Moon,
  Plus,
  Sun,
  SunMedium,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { SmartView, ThemeMode, TodoList } from '../types/todo';
import { LIST_COLORS } from '../utils/storage';
import { ViewCounts } from '../utils/taskFilters';

interface SidebarProps {
  activeView: SmartView | 'list';
  selectedListId: string | null;
  selectedTag: string | null;
  lists: TodoList[];
  counts: ViewCounts;
  theme: ThemeMode;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onSelectSmartView: (view: SmartView) => void;
  onSelectList: (listId: string) => void;
  onSelectTag: (tag: string | null) => void;
  onAddList: (name: string, color: string) => void;
  onDeleteList: (listId: string) => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onExportJson: () => void;
  onImportJson: (jsonText: string) => void;
  onOpenShortcuts: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  selectedListId,
  selectedTag,
  lists,
  counts,
  theme,
  isOpenMobile,
  onCloseMobile,
  onSelectSmartView,
  onSelectList,
  onSelectTag,
  onAddList,
  onDeleteList,
  onChangeTheme,
  onExportJson,
  onImportJson,
  onOpenShortcuts,
}) => {
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [newListColor, setNewListColor] = useState(LIST_COLORS[0]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newListName.trim();
    if (!trimmed) return;
    onAddList(trimmed, newListColor);
    setNewListName('');
    setNewListColor(LIST_COLORS[(lists.length + 1) % LIST_COLORS.length]);
    setIsAddingList(false);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    onImportJson(text);
    e.target.value = '';
  };

  const smartItems: Array<{
    id: SmartView;
    label: string;
    icon: React.ReactNode;
    count: number;
    accent?: 'danger';
  }> = [
    {
      id: 'today',
      label: 'Today',
      icon: <SunMedium size={17} />,
      count: counts.today,
      accent: counts.overdue > 0 ? 'danger' : undefined,
    },
    {
      id: 'upcoming',
      label: 'Upcoming',
      icon: <CalendarClock size={17} />,
      count: counts.upcoming,
    },
    {
      id: 'all',
      label: 'All Tasks',
      icon: <Layers size={17} />,
      count: counts.allActive,
    },
    {
      id: 'completed',
      label: 'Completed',
      icon: <CheckCircle2 size={17} />,
      count: counts.completed,
    },
  ];

  return (
    <>
      {isOpenMobile && (
        <div
          className="sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar ${isOpenMobile ? 'sidebar--open' : ''}`}
        aria-label="Workspace navigation"
      >
        <div className="sidebar-brand">
          <div className="brand-mark">
            <span className="brand-logo" aria-hidden="true">
              ✓
            </span>
            <div>
              <div className="brand-name">Sandeep App</div>
              <div className="brand-tagline">Focused daily tasks</div>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn mobile-only"
            onClick={onCloseMobile}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-section" aria-label="Smart Views">
          <div className="sidebar-heading">Views</div>
          <ul className="nav-list">
            {smartItems.map((item) => {
              const isActive = activeView === item.id && selectedTag === null;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`nav-item ${isActive ? 'nav-item--active' : ''}`}
                    onClick={() => {
                      onSelectSmartView(item.id);
                      onCloseMobile();
                    }}
                  >
                    <span className="nav-item-label">
                      <span className="nav-icon">{item.icon}</span>
                      <span>{item.label}</span>
                    </span>
                    {item.count > 0 && (
                      <span
                        className={`nav-badge ${
                          item.accent === 'danger' ? 'nav-badge--danger' : ''
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar-section">
          <div className="sidebar-heading-row">
            <span className="sidebar-heading">Lists</span>
            <button
              type="button"
              className="icon-btn icon-btn--xs"
              onClick={() => setIsAddingList((prev) => !prev)}
              aria-label="Create new list"
              title="Create new list"
            >
              <Plus size={15} />
            </button>
          </div>

          {isAddingList && (
            <form className="new-list-form" onSubmit={handleCreateList}>
              <input
                type="text"
                className="input-sm"
                placeholder="List name..."
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                maxLength={40}
                autoFocus
                aria-label="New list name"
              />
              <div className="color-swatches" role="radiogroup" aria-label="List color">
                {LIST_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={`color-swatch ${
                      newListColor === color ? 'color-swatch--selected' : ''
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setNewListColor(color)}
                    aria-label={`Select color ${color}`}
                    aria-pressed={newListColor === color}
                  />
                ))}
              </div>
              <div className="new-list-actions">
                <button type="submit" className="btn btn--primary btn--xs">
                  Add List
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--xs"
                  onClick={() => {
                    setIsAddingList(false);
                    setNewListName('');
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <ul className="nav-list">
            {lists.map((list) => {
              const isActive =
                activeView === 'list' &&
                selectedListId === list.id &&
                selectedTag === null;
              const count = counts.byList[list.id] ?? 0;

              return (
                <li key={list.id} className="nav-list-row">
                  <button
                    type="button"
                    className={`nav-item ${isActive ? 'nav-item--active' : ''}`}
                    onClick={() => {
                      onSelectList(list.id);
                      onCloseMobile();
                    }}
                  >
                    <span className="nav-item-label">
                      {list.id === 'inbox' ? (
                        <Inbox size={16} style={{ color: list.color }} />
                      ) : (
                        <span
                          className="list-dot"
                          style={{ backgroundColor: list.color }}
                          aria-hidden="true"
                        />
                      )}
                      <span className="truncate">{list.name}</span>
                    </span>
                    {count > 0 && <span className="nav-badge">{count}</span>}
                  </button>
                  {!list.isDefault && list.id !== 'inbox' && (
                    <button
                      type="button"
                      className="list-delete-btn"
                      onClick={() => onDeleteList(list.id)}
                      aria-label={`Delete list ${list.name}`}
                      title={`Delete list ${list.name}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        {counts.tags.length > 0 && (
          <div className="sidebar-section">
            <div className="sidebar-heading-row">
              <span className="sidebar-heading">Tags</span>
              {selectedTag && (
                <button
                  type="button"
                  className="text-link-xs"
                  onClick={() => onSelectTag(null)}
                >
                  Clear
                </button>
              )}
            </div>
            <div className="tag-cloud">
              {counts.tags.map((tag) => {
                const isSelected = selectedTag === tag.name;
                return (
                  <button
                    key={tag.name}
                    type="button"
                    className={`sidebar-tag ${
                      isSelected ? 'sidebar-tag--active' : ''
                    }`}
                    onClick={() => {
                      onSelectTag(isSelected ? null : tag.name);
                      onCloseMobile();
                    }}
                  >
                    <Hash size={12} />
                    <span>{tag.name}</span>
                    <span className="sidebar-tag-count">{tag.count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="sidebar-footer">
          <div className="theme-switcher" role="group" aria-label="Theme mode">
            <button
              type="button"
              className={`theme-btn ${theme === 'light' ? 'theme-btn--active' : ''}`}
              onClick={() => onChangeTheme('light')}
              title="Light theme"
              aria-label="Light theme"
            >
              <Sun size={14} />
            </button>
            <button
              type="button"
              className={`theme-btn ${theme === 'dark' ? 'theme-btn--active' : ''}`}
              onClick={() => onChangeTheme('dark')}
              title="Dark theme"
              aria-label="Dark theme"
            >
              <Moon size={14} />
            </button>
            <button
              type="button"
              className={`theme-btn ${theme === 'system' ? 'theme-btn--active' : ''}`}
              onClick={() => onChangeTheme('system')}
              title="System theme"
              aria-label="System theme"
            >
              <Monitor size={14} />
            </button>
          </div>

          <div className="footer-actions">
            <button
              type="button"
              className="icon-btn icon-btn--sm"
              onClick={onExportJson}
              title="Export tasks as JSON"
              aria-label="Export tasks as JSON"
            >
              <Download size={15} />
            </button>
            <button
              type="button"
              className="icon-btn icon-btn--sm"
              onClick={() => fileInputRef.current?.click()}
              title="Import tasks from JSON"
              aria-label="Import tasks from JSON"
            >
              <Upload size={15} />
            </button>
            <button
              type="button"
              className="icon-btn icon-btn--sm"
              onClick={onOpenShortcuts}
              title="Keyboard shortcuts"
              aria-label="Keyboard shortcuts"
            >
              <Keyboard size={15} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={handleFileChange}
              aria-label="Import JSON file"
            />
          </div>
        </div>
      </aside>
    </>
  );
};
