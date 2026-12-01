import { AlertCircle, Check, CheckCircle2, Pencil, Trash2 } from 'lucide-react';
import type { StudySession } from '../types/study';
import {
  formatDisplayDate,
  formatDisplayTime,
  formatDuration,
  isSessionOverdue,
} from '../utils/date';

interface SessionItemProps {
  session: StudySession;
  todayStr: string;
  onToggleComplete: (id: string) => void;
  onEdit: (session: StudySession) => void;
  onRequestDelete: (session: StudySession) => void;
}

export function SessionItem({
  session,
  todayStr,
  onToggleComplete,
  onEdit,
  onRequestDelete,
}: SessionItemProps) {
  const overdue = isSessionOverdue(session);
  const formattedDate = formatDisplayDate(session.studyDate, todayStr);
  const formattedTime = formatDisplayTime(session.startTime);
  const formattedDuration = formatDuration(session.durationMinutes);

  const priorityClass =
    session.priority === 'High'
      ? 'priority-high'
      : session.priority === 'Medium'
        ? 'priority-medium'
        : 'priority-low';

  return (
    <li
      className={`session-item${session.completed ? ' session-item-completed' : ''}${
        overdue ? ' session-item-overdue' : ''
      }`}
    >
      <article className="session-article">
        <button
          type="button"
          className={`complete-toggle${session.completed ? ' complete-toggle-checked' : ''}`}
          aria-pressed={session.completed}
          aria-label={
            session.completed
              ? `Reopen "${session.title}"`
              : `Mark "${session.title}" as completed`
          }
          onClick={() => onToggleComplete(session.id)}
        >
          <span className="complete-box" aria-hidden="true">
            {session.completed ? <Check size={14} strokeWidth={2.5} /> : null}
          </span>
        </button>

        <div className="session-body">
          <div className="session-title-row">
            <h3 className={`session-title${session.completed ? ' session-title-completed' : ''}`}>
              {session.title}
            </h3>

            {overdue ? (
              <span className="status-indicator status-overdue">
                <AlertCircle size={14} aria-hidden="true" />
                <span>Overdue</span>
              </span>
            ) : null}

            {session.completed ? (
              <span className="status-indicator status-completed">
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>Completed</span>
              </span>
            ) : null}
          </div>

          <div className="session-meta">
            {session.subject ? (
              <>
                <span className="meta-subject">{session.subject}</span>
                <span className="meta-sep" aria-hidden="true">
                  ·
                </span>
              </>
            ) : null}

            <time dateTime={session.studyDate} className="meta-mono">
              {formattedDate}
            </time>

            {formattedTime ? (
              <>
                <span className="meta-sep" aria-hidden="true">
                  ·
                </span>
                <span className="meta-mono">{formattedTime}</span>
              </>
            ) : null}

            <span className="meta-sep" aria-hidden="true">
              ·
            </span>
            <span className="meta-mono">{formattedDuration}</span>

            <span className="meta-sep" aria-hidden="true">
              ·
            </span>
            <span className={priorityClass}>{session.priority} priority</span>
          </div>

          {session.notes.trim() ? (
            <p className="session-notes">{session.notes}</p>
          ) : null}
        </div>

        <div className="session-actions">
          <button
            type="button"
            className="action-btn"
            aria-label={`Edit "${session.title}"`}
            onClick={() => onEdit(session)}
          >
            <Pencil size={15} aria-hidden="true" />
            <span>Edit</span>
          </button>

          <button
            type="button"
            className="action-btn action-btn-danger"
            aria-label={`Delete "${session.title}"`}
            onClick={() => onRequestDelete(session)}
          >
            <Trash2 size={15} aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>
      </article>
    </li>
  );
}
