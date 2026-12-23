import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { keys: ['N'], description: 'Focus quick-add task input' },
  { keys: ['/', 'Ctrl + K'], description: 'Focus task search' },
  { keys: ['Ctrl + Z'], description: 'Undo last delete or completion' },
  { keys: ['Esc'], description: 'Close modal, collapse task, or blur input' },
];

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-title"
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="shortcuts-title">Keyboard Shortcuts</h2>
          <button
            type="button"
            className="icon-btn icon-btn--sm"
            onClick={onClose}
            aria-label="Close shortcuts dialog"
          >
            <X size={16} />
          </button>
        </div>
        <ul className="shortcuts-list">
          {SHORTCUTS.map((item) => (
            <li key={item.description} className="shortcut-row">
              <span>{item.description}</span>
              <span className="shortcut-keys">
                {item.keys.map((k) => (
                  <kbd key={k} className="kbd">
                    {k}
                  </kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>
        <p className="modal-tip">
          Tip: Switch sort to <strong>Manual order</strong> to drag and reorder tasks directly.
        </p>
      </div>
    </div>
  );
};
