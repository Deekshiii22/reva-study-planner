import { BookOpen, CalendarPlus } from 'lucide-react';

interface EmptyStateProps {
  variant: 'no-sessions' | 'no-matches';
  onAddSession: () => void;
  onResetFilters: () => void;
}

export function EmptyState({
  variant,
  onAddSession,
  onResetFilters,
}: EmptyStateProps) {
  if (variant === 'no-sessions') {
    return (
      <section className="empty-state" aria-label="Empty study schedule">
        <div className="empty-icon-wrap" aria-hidden="true">
          <BookOpen size={24} strokeWidth={1.75} />
        </div>
        <h2 className="empty-title">No study sessions planned yet</h2>
        <p className="empty-copy">
          Create your first study session with a subject, date, and duration to keep
          your coursework organized.
        </p>
        <button type="button" className="btn-primary" onClick={onAddSession}>
          <CalendarPlus size={16} aria-hidden="true" />
          <span>Add Study Session</span>
        </button>
      </section>
    );
  }

  return (
    <section className="empty-state" aria-label="No matching study sessions">
      <h2 className="empty-title">No matching study sessions</h2>
      <p className="empty-copy">
        Try adjusting your search text, subject selection, or status filter to view
        your planned sessions.
      </p>
      <button type="button" className="btn-secondary" onClick={onResetFilters}>
        Reset filters
      </button>
    </section>
  );
}
