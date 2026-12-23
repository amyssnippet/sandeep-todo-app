import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCheck, Menu, Moon, Plus, Search, Sparkles, Sun, X } from 'lucide-react';
import { Priority, SmartView, SortBy, StatusFilter } from './types/todo';
import { useTodoStore } from './hooks/useTodoStore';
import { getTodayDateString } from './utils/dates';
import { filterTodos, getViewCounts, sortTodos } from './utils/taskFilters';
import { Sidebar } from './components/Sidebar';
import { QuickAddBar } from './components/QuickAddBar';
import { Toolbar } from './components/Toolbar';
import { TaskRow } from './components/TaskRow';
import { UndoToast } from './components/UndoToast';
import { ShortcutsModal } from './components/ShortcutsModal';
import { LoadingScreen } from './components/LoadingScreen';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MobileAddSheet } from './components/MobileAddSheet';

interface AppProps {
  loadingDurationMs?: number;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

export function App({ loadingDurationMs = 900 }: AppProps = {}) {
  const {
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
  } = useTodoStore();

  const [activeView, setActiveView] = useState<SmartView | 'list'>('today');
  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortBy>('manual');
  const [expandedTodoId, setExpandedTodoId] = useState<string | null>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [dragSourceId, setDragSourceId] = useState<string | null>(null);
  const [dragTargetId, setDragTargetId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(loadingDurationMs > 0);
  const [isFadingOut, setIsFadingOut] = useState(false);

  const quickAddRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (loadingDurationMs <= 0) return undefined;
    const fadeDelay = Math.max(0, loadingDurationMs - 220);
    const fadeTimer = window.setTimeout(() => setIsFadingOut(true), fadeDelay);
    const doneTimer = window.setTimeout(() => setIsLoading(false), loadingDurationMs);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [loadingDurationMs]);

  const todayStr = getTodayDateString();

  const counts = useMemo(
    () => getViewCounts(data.todos, data.lists, todayStr),
    [data.todos, data.lists, todayStr]
  );

  // If a selected list was deleted, fall back to All Tasks
  useEffect(() => {
    if (
      activeView === 'list' &&
      selectedListId &&
      !data.lists.some((l) => l.id === selectedListId)
    ) {
      setActiveView('all');
      setSelectedListId(null);
    }
  }, [activeView, selectedListId, data.lists]);

  const visibleTodos = useMemo(() => {
    const filtered = filterTodos(data.todos, {
      view: selectedTag ? 'all' : activeView,
      selectedListId: selectedTag ? null : selectedListId,
      searchQuery,
      priorityFilter,
      statusFilter: selectedTag ? 'active' : statusFilter,
      tagFilter: selectedTag,
      todayStr,
    });
    return sortTodos(filtered, sortBy);
  }, [
    data.todos,
    activeView,
    selectedListId,
    selectedTag,
    searchQuery,
    priorityFilter,
    statusFilter,
    sortBy,
    todayStr,
  ]);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        if (!isEditableElement(e.target) && undoEntry) {
          e.preventDefault();
          undo();
        }
        return;
      }

      if (e.key === 'Escape') {
        if (isShortcutsOpen) {
          setIsShortcutsOpen(false);
        } else if (isMobileSheetOpen) {
          setIsMobileSheetOpen(false);
        } else if (isMobileSidebarOpen) {
          setIsMobileSidebarOpen(false);
        } else if (expandedTodoId) {
          setExpandedTodoId(null);
        } else if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
        return;
      }

      if (isEditableElement(e.target)) return;

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        quickAddRef.current?.focus();
      } else if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    expandedTodoId,
    isMobileSheetOpen,
    isMobileSidebarOpen,
    isShortcutsOpen,
    undo,
    undoEntry,
  ]);

  const handleSelectSmartView = (view: SmartView) => {
    setActiveView(view);
    setSelectedListId(null);
    setSelectedTag(null);
  };

  const handleSelectList = (listId: string) => {
    setActiveView('list');
    setSelectedListId(listId);
    setSelectedTag(null);
  };

  const handleExportJson = () => {
    const json = exportDataToJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `taskflow-backup-${todayStr}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (jsonText: string) => {
    const result = importDataFromJson(jsonText);
    if (!result.ok) {
      setImportError(result.error ?? 'Failed to import JSON.');
    } else {
      setImportError(null);
    }
  };

  const activeListObj =
    activeView === 'list' && selectedListId
      ? data.lists.find((l) => l.id === selectedListId) ?? null
      : null;

  const headerTitle = selectedTag
    ? `#${selectedTag}`
    : activeView === 'today'
    ? 'Today'
    : activeView === 'upcoming'
    ? 'Upcoming'
    : activeView === 'completed'
    ? 'Completed'
    : activeView === 'list' && activeListObj
    ? activeListObj.name
    : 'All Tasks';

  const formattedToday = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    priorityFilter !== 'all' ||
    (statusFilter !== 'all' && (activeView === 'all' || activeView === 'list')) ||
    Boolean(selectedTag);

  const clearAllFilters = () => {
    setSearchQuery('');
    setPriorityFilter('all');
    setStatusFilter('all');
    setSelectedTag(null);
  };

  const toggleQuickTheme = () => {
    const isCurrentlyDark =
      document.documentElement.getAttribute('data-theme') === 'dark';
    setTheme(isCurrentlyDark ? 'light' : 'dark');
  };

  const isDarkThemeActive =
    data.theme === 'dark' ||
    (data.theme === 'system' &&
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  if (isLoading) {
    return <LoadingScreen isFadingOut={isFadingOut} />;
  }

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        selectedListId={selectedListId}
        selectedTag={selectedTag}
        lists={data.lists}
        counts={counts}
        theme={data.theme}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onSelectSmartView={handleSelectSmartView}
        onSelectList={handleSelectList}
        onSelectTag={(tag) => setSelectedTag(tag)}
        onAddList={addList}
        onDeleteList={deleteList}
        onChangeTheme={setTheme}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
      />

      <main className="main-workspace">
        <div className="workspace-container">
          <header className="workspace-header">
            <div className="header-left">
              <button
                type="button"
                className="icon-btn mobile-only"
                onClick={() => setIsMobileSidebarOpen(true)}
                aria-label="Open navigation menu"
              >
                <Menu size={20} />
              </button>
              <div className="header-titles">
                <div className="header-title-row">
                  {activeListObj && !selectedTag && (
                    <span
                      className="header-list-dot"
                      style={{ backgroundColor: activeListObj.color }}
                      aria-hidden="true"
                    />
                  )}
                  <h1 className="workspace-title">{headerTitle}</h1>
                  {selectedTag && (
                    <button
                      type="button"
                      className="pill-btn"
                      onClick={() => setSelectedTag(null)}
                    >
                      Clear tag ×
                    </button>
                  )}
                </div>
                <p className="workspace-subtitle">
                  {activeView === 'today' && !selectedTag
                    ? `${formattedToday} · ${counts.today} ${
                        counts.today === 1 ? 'task' : 'tasks'
                      }${counts.overdue > 0 ? ` (${counts.overdue} overdue)` : ''}`
                    : `${visibleTodos.length} ${
                        visibleTodos.length === 1 ? 'task' : 'tasks'
                      } shown`}
                </p>
              </div>
            </div>

            <div className="header-mobile-actions mobile-only">
              <button
                type="button"
                className={`icon-btn ${
                  isMobileSearchOpen || hasActiveFilters ? 'icon-btn--active' : ''
                }`}
                onClick={() => setIsMobileSearchOpen((prev) => !prev)}
                aria-expanded={isMobileSearchOpen || hasActiveFilters}
                aria-label="Toggle search and filters"
              >
                <Search size={19} />
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={toggleQuickTheme}
                aria-label={isDarkThemeActive ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {isDarkThemeActive ? <Sun size={19} /> : <Moon size={19} />}
              </button>
            </div>
          </header>

          {importError && (
            <div className="alert-banner" role="alert">
              <span>{importError}</span>
              <button
                type="button"
                className="icon-btn icon-btn--xs"
                onClick={() => setImportError(null)}
                aria-label="Dismiss error"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {activeView !== 'completed' && (
            <div className="desktop-quick-add">
              <QuickAddBar
                inputRef={quickAddRef}
                lists={data.lists}
                activeView={activeView}
                selectedListId={selectedListId}
                onAddTodo={addTodo}
              />
            </div>
          )}

          <div
            className={`toolbar-wrapper ${
              isMobileSearchOpen || hasActiveFilters ? 'toolbar-wrapper--open' : ''
            }`}
          >
            <Toolbar
              searchInputRef={searchInputRef}
              searchQuery={searchQuery}
              priorityFilter={priorityFilter}
              statusFilter={statusFilter}
              sortBy={sortBy}
              activeView={selectedTag ? 'all' : activeView}
              completedCount={counts.completed}
              onSearchChange={setSearchQuery}
              onPriorityFilterChange={setPriorityFilter}
              onStatusFilterChange={setStatusFilter}
              onSortChange={setSortBy}
              onClearCompleted={clearCompleted}
            />
          </div>

          <section className="task-list-section" aria-label="Tasks">
            {visibleTodos.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon" aria-hidden="true">
                  <CheckCheck size={28} />
                </div>
                {hasActiveFilters ? (
                  <>
                    <h2 className="empty-title">No matching tasks</h2>
                    <p className="empty-copy">
                      Try adjusting your search query or clearing active filters.
                    </p>
                    <button
                      type="button"
                      className="btn btn--secondary"
                      onClick={clearAllFilters}
                    >
                      Clear filters
                    </button>
                  </>
                ) : data.todos.length === 0 ? (
                  <>
                    <h2 className="empty-title">Your task list is empty</h2>
                    <p className="empty-copy">
                      Add your first task above, or load a few example tasks to explore.
                    </p>
                    <button
                      type="button"
                      className="btn btn--secondary"
                      onClick={resetSampleData}
                    >
                      <Sparkles size={15} />
                      Load sample tasks
                    </button>
                  </>
                ) : activeView === 'today' ? (
                  <>
                    <h2 className="empty-title">You’re all caught up for today</h2>
                    <p className="empty-copy">
                      Add a task scheduled for today above or check Upcoming.
                    </p>
                  </>
                ) : activeView === 'completed' ? (
                  <>
                    <h2 className="empty-title">No completed tasks yet</h2>
                    <p className="empty-copy">
                      Finished tasks will appear here so you can track progress.
                    </p>
                  </>
                ) : (
                  <>
                    <h2 className="empty-title">No tasks in this view</h2>
                    <p className="empty-copy">
                      Use the composer above to create a task right here.
                    </p>
                  </>
                )}
              </div>
            ) : (
              <div className="task-list">
                {visibleTodos.map((todo, idx) => (
                  <TaskRow
                    key={todo.id}
                    todo={todo}
                    lists={data.lists}
                    canReorder={sortBy === 'manual'}
                    canMoveUp={sortBy === 'manual' && idx > 0}
                    canMoveDown={
                      sortBy === 'manual' && idx < visibleTodos.length - 1
                    }
                    isExpanded={expandedTodoId === todo.id}
                    onToggleExpand={() =>
                      setExpandedTodoId((prev) =>
                        prev === todo.id ? null : todo.id
                      )
                    }
                    onToggleComplete={toggleTodo}
                    onUpdateTodo={updateTodo}
                    onDeleteTodo={deleteTodo}
                    onMoveUp={() => {
                      if (idx > 0) {
                        reorderTodos(todo.id, visibleTodos[idx - 1].id);
                      }
                    }}
                    onMoveDown={() => {
                      if (idx < visibleTodos.length - 1) {
                        reorderTodos(todo.id, visibleTodos[idx + 1].id);
                      }
                    }}
                    onAddSubtask={addSubtask}
                    onToggleSubtask={toggleSubtask}
                    onDeleteSubtask={deleteSubtask}
                    onSelectTag={(tag) =>
                      setSelectedTag((prev) => (prev === tag ? null : tag))
                    }
                    onDragStart={(id) => setDragSourceId(id)}
                    onDragOver={(e, id) => {
                      e.preventDefault();
                      if (dragTargetId !== id) setDragTargetId(id);
                    }}
                    onDrop={(targetId) => {
                      if (dragSourceId && dragSourceId !== targetId) {
                        reorderTodos(dragSourceId, targetId);
                      }
                      setDragSourceId(null);
                      setDragTargetId(null);
                    }}
                    onDragEnd={() => {
                      setDragSourceId(null);
                      setDragTargetId(null);
                    }}
                    isDragTarget={
                      dragTargetId === todo.id && dragSourceId !== todo.id
                    }
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      {activeView !== 'completed' && (
        <button
          type="button"
          className="mobile-fab mobile-only"
          onClick={() => setIsMobileSheetOpen(true)}
          aria-label="Add new task"
        >
          <Plus size={24} strokeWidth={2.5} />
        </button>
      )}

      <MobileBottomNav
        activeView={activeView}
        selectedTag={selectedTag}
        counts={counts}
        onSelectSmartView={handleSelectSmartView}
        onOpenListsDrawer={() => setIsMobileSidebarOpen(true)}
      />

      <MobileAddSheet
        isOpen={isMobileSheetOpen}
        lists={data.lists}
        activeView={activeView}
        selectedListId={selectedListId}
        onClose={() => setIsMobileSheetOpen(false)}
        onAddTodo={addTodo}
      />

      <UndoToast
        entry={undoEntry}
        onUndo={undo}
        onDismiss={dismissUndo}
      />

      <ShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />
    </div>
  );
}

export default App;
