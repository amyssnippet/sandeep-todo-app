import React from 'react';
import {
  CalendarClock,
  CheckCircle2,
  FolderKanban,
  Layers,
  SunMedium,
} from 'lucide-react';
import { SmartView } from '../types/todo';
import { ViewCounts } from '../utils/taskFilters';

interface MobileBottomNavProps {
  activeView: SmartView | 'list';
  selectedTag: string | null;
  counts: ViewCounts;
  onSelectSmartView: (view: SmartView) => void;
  onOpenListsDrawer: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeView,
  selectedTag,
  counts,
  onSelectSmartView,
  onOpenListsDrawer,
}) => {
  const isListsActive =
    (activeView === 'list' || selectedTag !== null);

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      <button
        type="button"
        className={`bottom-nav-btn ${
          activeView === 'today' && !selectedTag ? 'bottom-nav-btn--active' : ''
        }`}
        onClick={() => onSelectSmartView('today')}
      >
        <span className="bottom-nav-icon-wrap">
          <SunMedium size={20} />
          {counts.today > 0 && (
            <span
              className={`bottom-nav-badge ${
                counts.overdue > 0 ? 'bottom-nav-badge--danger' : ''
              }`}
            >
              {counts.today > 99 ? '99+' : counts.today}
            </span>
          )}
        </span>
        <span>Today</span>
      </button>

      <button
        type="button"
        className={`bottom-nav-btn ${
          activeView === 'upcoming' && !selectedTag
            ? 'bottom-nav-btn--active'
            : ''
        }`}
        onClick={() => onSelectSmartView('upcoming')}
      >
        <span className="bottom-nav-icon-wrap">
          <CalendarClock size={20} />
          {counts.upcoming > 0 && (
            <span className="bottom-nav-badge">
              {counts.upcoming > 99 ? '99+' : counts.upcoming}
            </span>
          )}
        </span>
        <span>Upcoming</span>
      </button>

      <button
        type="button"
        className={`bottom-nav-btn ${
          activeView === 'all' && !selectedTag ? 'bottom-nav-btn--active' : ''
        }`}
        onClick={() => onSelectSmartView('all')}
      >
        <span className="bottom-nav-icon-wrap">
          <Layers size={20} />
        </span>
        <span>All</span>
      </button>

      <button
        type="button"
        className={`bottom-nav-btn ${
          activeView === 'completed' && !selectedTag
            ? 'bottom-nav-btn--active'
            : ''
        }`}
        onClick={() => onSelectSmartView('completed')}
      >
        <span className="bottom-nav-icon-wrap">
          <CheckCircle2 size={20} />
        </span>
        <span>Done</span>
      </button>

      <button
        type="button"
        className={`bottom-nav-btn ${
          isListsActive ? 'bottom-nav-btn--active' : ''
        }`}
        onClick={onOpenListsDrawer}
      >
        <span className="bottom-nav-icon-wrap">
          <FolderKanban size={20} />
        </span>
        <span>Lists</span>
      </button>
    </nav>
  );
};
