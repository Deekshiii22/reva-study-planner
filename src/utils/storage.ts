import type { Priority, StudySession } from '../types/study';

const STORAGE_KEY = 'study-planner.sessions.v1';

const VALID_PRIORITIES: ReadonlySet<Priority> = new Set(['Low', 'Medium', 'High']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function sanitizeSession(raw: unknown): StudySession | null {
  if (!isRecord(raw)) return null;

  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id : null;
  const title = typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : null;
  const studyDate =
    typeof raw.studyDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.studyDate)
      ? raw.studyDate
      : null;

  if (!id || !title || !studyDate) {
    return null;
  }

  const subject = typeof raw.subject === 'string' ? raw.subject.trim() : '';
  const startTime =
    typeof raw.startTime === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(raw.startTime)
      ? raw.startTime
      : '';
  const durationRaw = Number(raw.durationMinutes);
  const durationMinutes =
    Number.isFinite(durationRaw) && durationRaw >= 1 ? Math.round(durationRaw) : 45;
  const priority: Priority = VALID_PRIORITIES.has(raw.priority as Priority)
    ? (raw.priority as Priority)
    : 'Medium';
  const notes = typeof raw.notes === 'string' ? raw.notes : '';
  const completed = Boolean(raw.completed);
  const createdAt =
    typeof raw.createdAt === 'string' && raw.createdAt ? raw.createdAt : new Date().toISOString();
  const updatedAt =
    typeof raw.updatedAt === 'string' && raw.updatedAt ? raw.updatedAt : createdAt;

  return {
    id,
    title,
    subject,
    studyDate,
    startTime,
    durationMinutes,
    priority,
    notes,
    completed,
    createdAt,
    updatedAt,
  };
}

export function loadSessions(): StudySession[] {
  try {
    const serialized = window.localStorage.getItem(STORAGE_KEY);
    if (!serialized) {
      return [];
    }
    const parsed: unknown = JSON.parse(serialized);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .map(sanitizeSession)
      .filter((item): item is StudySession => item !== null);
  } catch {
    return [];
  }
}

export function saveSessions(sessions: StudySession[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    return true;
  } catch {
    return false;
  }
}

export function createSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `session-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
