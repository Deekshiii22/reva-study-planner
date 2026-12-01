import type { StudySession } from '../types/study';

export function getTodayDateString(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getCurrentTimeString(now: Date = new Date()): string {
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [yearStr, monthStr, dayStr] = value.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

export function isValidTimeString(value: string): boolean {
  if (!value) return true;
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function formatDisplayDate(dateStr: string, todayStr: string = getTodayDateString()): string {
  if (!isValidDateString(dateStr)) {
    return dateStr;
  }

  const [year, month, day] = dateStr.split('-').map(Number);
  const target = new Date(year, month - 1, day);

  const [tYear, tMonth, tDay] = todayStr.split('-').map(Number);
  const today = new Date(tYear, tMonth - 1, tDay);

  const diffDays = Math.round((target.getTime() - today.getTime()) / 86_400_000);

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';

  const sameYear = year === tYear;
  return target.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}

export function formatDisplayTime(timeStr: string): string {
  if (!timeStr || !isValidTimeString(timeStr)) {
    return '';
  }
  const [hourStr, minuteStr] = timeStr.split(':');
  const hours = Number(hourStr);
  const minutes = Number(minuteStr);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHour}:${String(minutes).padStart(2, '0')} ${period}`;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  if (remaining === 0) {
    return hours === 1 ? '1 hr' : `${hours} hrs`;
  }
  return `${hours} hr ${remaining} min`;
}

export function isSessionOverdue(
  session: StudySession,
  now: Date = new Date()
): boolean {
  if (session.completed) {
    return false;
  }
  const todayStr = getTodayDateString(now);
  if (session.studyDate < todayStr) {
    return true;
  }
  if (session.studyDate === todayStr && session.startTime) {
    const currentTimeStr = getCurrentTimeString(now);
    return session.startTime < currentTimeStr;
  }
  return false;
}

export function isSessionToday(
  session: StudySession,
  todayStr: string = getTodayDateString()
): boolean {
  return session.studyDate === todayStr;
}

export function isSessionUpcoming(
  session: StudySession,
  now: Date = new Date()
): boolean {
  if (session.completed) {
    return false;
  }
  const todayStr = getTodayDateString(now);
  if (session.studyDate > todayStr) {
    return true;
  }
  if (session.studyDate === todayStr) {
    if (!session.startTime) {
      return true;
    }
    return session.startTime >= getCurrentTimeString(now);
  }
  return false;
}

export function compareSessionsChronologically(a: StudySession, b: StudySession): number {
  if (a.studyDate !== b.studyDate) {
    return a.studyDate.localeCompare(b.studyDate);
  }

  const aTime = a.startTime || '99:99';
  const bTime = b.startTime || '99:99';
  if (aTime !== bTime) {
    return aTime.localeCompare(bTime);
  }

  return a.createdAt.localeCompare(b.createdAt);
}
