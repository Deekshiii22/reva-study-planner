import { useEffect, useMemo, useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { EmptyState } from './components/EmptyState';
import { FilterToolbar } from './components/FilterToolbar';
import { SessionFormModal } from './components/SessionFormModal';
import { SessionItem } from './components/SessionItem';
import { SummaryStrip } from './components/SummaryStrip';
import type { Priority, SessionFilter, StudySession } from './types/study';
import {
  compareSessionsChronologically,
  getTodayDateString,
  isSessionToday,
  isSessionUpcoming,
} from './utils/date';
import { createSessionId, loadSessions, saveSessions } from './utils/storage';

export default function App() {
  const [sessions, setSessions] = useState<StudySession[]>(() => loadSessions());
  const [activeFilter, setActiveFilter] = useState<SessionFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [storageWarning, setStorageWarning] = useState(false);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<StudySession | null>(null);
  const [deletingSession, setDeletingSession] = useState<StudySession | null>(null);

  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const saved = saveSessions(sessions);
    setStorageWarning(!saved);
  }, [sessions]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const todayStr = getTodayDateString(now);

  const subjects = useMemo(() => {
    const unique = new Set<string>();
    for (const session of sessions) {
      if (session.subject.trim()) {
        unique.add(session.subject.trim());
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [sessions]);

  useEffect(() => {
    if (selectedSubject !== 'all' && !subjects.includes(selectedSubject)) {
      setSelectedSubject('all');
    }
  }, [subjects, selectedSubject]);

  const counts = useMemo<Record<SessionFilter, number>>(() => {
    let today = 0;
    let upcoming = 0;
    let completed = 0;

    for (const session of sessions) {
      if (isSessionToday(session, todayStr)) {
        today += 1;
      }
      if (isSessionUpcoming(session, now)) {
        upcoming += 1;
      }
      if (session.completed) {
        completed += 1;
      }
    }

    return {
      all: sessions.length,
      today,
      upcoming,
      completed,
    };
  }, [sessions, todayStr, now]);

  const visibleSessions = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return sessions
      .filter((session) => {
        if (activeFilter === 'today' && !isSessionToday(session, todayStr)) {
          return false;
        }
        if (activeFilter === 'upcoming' && !isSessionUpcoming(session, now)) {
          return false;
        }
        if (activeFilter === 'completed' && !session.completed) {
          return false;
        }

        if (selectedSubject !== 'all' && session.subject !== selectedSubject) {
          return false;
        }

        if (normalizedQuery) {
          const matchesTitle = session.title.toLowerCase().includes(normalizedQuery);
          const matchesSubject = session.subject.toLowerCase().includes(normalizedQuery);
          const matchesNotes = session.notes.toLowerCase().includes(normalizedQuery);
          if (!matchesTitle && !matchesSubject && !matchesNotes) {
            return false;
          }
        }

        return true;
      })
      .sort(compareSessionsChronologically);
  }, [sessions, activeFilter, selectedSubject, searchQuery, todayStr, now]);

  const openCreateModal = () => {
    setEditingSession(null);
    setIsFormOpen(true);
  };

  const openEditModal = (session: StudySession) => {
    setEditingSession(session);
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);
    setEditingSession(null);
  };

  const handleSaveSession = (values: {
    title: string;
    subject: string;
    studyDate: string;
    startTime: string;
    durationMinutes: number;
    priority: Priority;
    notes: string;
  }) => {
    const timestamp = new Date().toISOString();

    if (editingSession) {
      setSessions((prev) =>
        prev.map((item) =>
          item.id === editingSession.id
            ? {
                ...item,
                ...values,
                updatedAt: timestamp,
              }
            : item
        )
      );
    } else {
      const nextSession: StudySession = {
        id: createSessionId(),
        ...values,
        completed: false,
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      setSessions((prev) => [...prev, nextSession]);
    }

    closeFormModal();
  };

  const handleToggleComplete = (id: string) => {
    const timestamp = new Date().toISOString();
    setSessions((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              completed: !item.completed,
              updatedAt: timestamp,
            }
          : item
      )
    );
  };

  const handleConfirmDelete = (id: string) => {
    setSessions((prev) => prev.filter((item) => item.id !== id));
    setDeletingSession(null);
  };

  const handleResetFilters = () => {
    setActiveFilter('all');
    setSearchQuery('');
    setSelectedSubject('all');
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <h1 className="brand-title">Study Planner</h1>

          <button type="button" className="btn-primary" onClick={openCreateModal}>
            <CalendarPlus size={16} aria-hidden="true" />
            <span>Add Study Session</span>
          </button>
        </div>
      </header>

      <main className="app-main">
        {storageWarning ? (
          <div className="storage-warning" role="alert">
            Unable to save changes to browser storage. Available storage may be full or
            restricted.
          </div>
        ) : null}

        <SummaryStrip
          totalCount={counts.all}
          completedCount={counts.completed}
          upcomingCount={counts.upcoming}
        />

        <FilterToolbar
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedSubject={selectedSubject}
          onSubjectChange={setSelectedSubject}
          subjects={subjects}
          counts={counts}
        />

        <section className="sessions-section" aria-label="Study sessions">
          {sessions.length === 0 ? (
            <EmptyState
              variant="no-sessions"
              onAddSession={openCreateModal}
              onResetFilters={handleResetFilters}
            />
          ) : visibleSessions.length === 0 ? (
            <EmptyState
              variant="no-matches"
              onAddSession={openCreateModal}
              onResetFilters={handleResetFilters}
            />
          ) : (
            <ul className="session-list">
              {visibleSessions.map((session) => (
                <SessionItem
                  key={session.id}
                  session={session}
                  todayStr={todayStr}
                  onToggleComplete={handleToggleComplete}
                  onEdit={openEditModal}
                  onRequestDelete={setDeletingSession}
                />
              ))}
            </ul>
          )}
        </section>
      </main>

      <SessionFormModal
        isOpen={isFormOpen}
        editingSession={editingSession}
        existingSubjects={subjects}
        onClose={closeFormModal}
        onSave={handleSaveSession}
      />

      <DeleteConfirmModal
        session={deletingSession}
        onCancel={() => setDeletingSession(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
