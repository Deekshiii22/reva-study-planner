interface SummaryStripProps {
  totalCount: number;
  completedCount: number;
  upcomingCount: number;
}

export function SummaryStrip({
  totalCount,
  completedCount,
  upcomingCount,
}: SummaryStripProps) {
  return (
    <section className="summary-strip" aria-label="Study session summary">
      <div className="summary-cell">
        <span className="summary-label">Total sessions</span>
        <strong className="summary-value">{totalCount}</strong>
      </div>
      <div className="summary-cell">
        <span className="summary-label">Completed</span>
        <strong className="summary-value summary-value-completed">{completedCount}</strong>
      </div>
      <div className="summary-cell">
        <span className="summary-label">Upcoming</span>
        <strong className="summary-value summary-value-upcoming">{upcomingCount}</strong>
      </div>
    </section>
  );
}
