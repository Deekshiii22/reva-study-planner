import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { StudySession } from '../types/study';

interface DeleteConfirmModalProps {
  session: StudySession | null;
  onCancel: () => void;
  onConfirm: (id: string) => void;
}

export function DeleteConfirmModal({
  session,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!session) return;
    const timer = window.setTimeout(() => {
      cancelButtonRef.current?.focus();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [session]);

  useEffect(() => {
    if (!session) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [session, onCancel]);

  if (!session) {
    return null;
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <div
        className="modal-panel modal-panel-compact"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        aria-describedby="delete-modal-desc"
      >
        <div className="modal-header">
          <h2 id="delete-modal-title" className="modal-title">
            Delete study session
          </h2>
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Close dialog"
            onClick={onCancel}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <p id="delete-modal-desc" className="confirm-copy">
          Are you sure you want to delete <strong>{session.title}</strong>? This action
          cannot be undone.
        </p>

        <div className="modal-footer">
          <button
            ref={cancelButtonRef}
            type="button"
            className="btn-secondary"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn-danger"
            onClick={() => onConfirm(session.id)}
          >
            Delete Session
          </button>
        </div>
      </div>
    </div>
  );
}
