import React, { useEffect } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { UndoEntry } from '../hooks/useTodoStore';

interface UndoToastProps {
  entry: UndoEntry | null;
  onUndo: () => void;
  onDismiss: () => void;
}

export const UndoToast: React.FC<UndoToastProps> = ({
  entry,
  onUndo,
  onDismiss,
}) => {
  useEffect(() => {
    if (!entry) return undefined;
    const timer = window.setTimeout(onDismiss, 6000);
    return () => window.clearTimeout(timer);
  }, [entry, onDismiss]);

  if (!entry) return null;

  return (
    <div className="toast" role="status" aria-live="polite">
      <span className="toast-message">{entry.message}</span>
      <button type="button" className="toast-undo-btn" onClick={onUndo}>
        <RotateCcw size={13} />
        Undo
      </button>
      <button
        type="button"
        className="icon-btn icon-btn--xs toast-close"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        <X size={14} />
      </button>
    </div>
  );
};
