export type Priority = 'Low' | 'Medium' | 'High';

export type SessionFilter = 'all' | 'today' | 'upcoming' | 'completed';

export interface StudySession {
  id: string;
  title: string;
  subject: string;
  studyDate: string; // YYYY-MM-DD
  startTime: string; // HH:MM or empty string
  durationMinutes: number;
  priority: Priority;
  notes: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StudySessionFormValues {
  title: string;
  subject: string;
  studyDate: string;
  startTime: string;
  durationMinutes: string;
  priority: Priority;
  notes: string;
}

export interface StudySessionValidationErrors {
  title?: string;
  studyDate?: string;
  startTime?: string;
  durationMinutes?: string;
}
