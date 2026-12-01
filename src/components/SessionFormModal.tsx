import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type {
  Priority,
  StudySession,
  StudySessionFormValues,
  StudySessionValidationErrors,
} from '../types/study';
import { getTodayDateString, isValidDateString, isValidTimeString } from '../utils/date';

interface SessionFormModalProps {
  isOpen: boolean;
  editingSession: StudySession | null;
  existingSubjects: string[];
  onClose: () => void;
  onSave: (values: {
    title: string;
    subject: string;
    studyDate: string;
    startTime: string;
    durationMinutes: number;
    priority: Priority;
    notes: string;
  }) => void;
}

function getInitialFormValues(editingSession: StudySession | null): StudySessionFormValues {
  if (editingSession) {
    return {
      title: editingSession.title,
      subject: editingSession.subject,
      studyDate: editingSession.studyDate,
      startTime: editingSession.startTime,
      durationMinutes: String(editingSession.durationMinutes),
      priority: editingSession.priority,
      notes: editingSession.notes,
    };
  }

  return {
    title: '',
    subject: '',
    studyDate: getTodayDateString(),
    startTime: '',
    durationMinutes: '45',
    priority: 'Medium',
    notes: '',
  };
}

function validateForm(values: StudySessionFormValues): StudySessionValidationErrors {
  const errors: StudySessionValidationErrors = {};

  if (!values.title.trim()) {
    errors.title = 'Please enter a session title.';
  } else if (values.title.trim().length > 120) {
    errors.title = 'Title must be 120 characters or fewer.';
  }

  if (!values.studyDate.trim() || !isValidDateString(values.studyDate)) {
    errors.studyDate = 'Please select a valid study date.';
  }

  if (values.startTime && !isValidTimeString(values.startTime)) {
    errors.startTime = 'Please enter a valid time (HH:MM).';
  }

  const trimmedDuration = values.durationMinutes.trim();
  const parsedDuration = Number(trimmedDuration);
  if (
    !trimmedDuration ||
    !Number.isInteger(parsedDuration) ||
    parsedDuration < 1 ||
    parsedDuration > 720
  ) {
    errors.durationMinutes = 'Enter a whole number between 1 and 720 minutes.';
  }

  return errors;
}

export function SessionFormModal({
  isOpen,
  editingSession,
  existingSubjects,
  onClose,
  onSave,
}: SessionFormModalProps) {
  const [values, setValues] = useState<StudySessionFormValues>(() =>
    getInitialFormValues(editingSession)
  );
  const [errors, setErrors] = useState<StudySessionValidationErrors>({});
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setValues(getInitialFormValues(editingSession));
    setErrors({});
    const timer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [isOpen, editingSession]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const isEditing = editingSession !== null;

  const updateField = <K extends keyof StudySessionFormValues>(
    field: K,
    nextValue: StudySessionFormValues[K]
  ) => {
    setValues((prev) => {
      const updated = { ...prev, [field]: nextValue };
      if (field in errors) {
        const revalidated = validateForm(updated);
        setErrors((prevErrors) => ({
          ...prevErrors,
          [field]: revalidated[field as keyof StudySessionValidationErrors],
        }));
      }
      return updated;
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateForm(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      title: values.title.trim(),
      subject: values.subject.trim(),
      studyDate: values.studyDate,
      startTime: values.startTime.trim(),
      durationMinutes: Number(values.durationMinutes.trim()),
      priority: values.priority,
      notes: values.notes.trim(),
    });
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="session-modal-title"
      >
        <div className="modal-header">
          <h2 id="session-modal-title" className="modal-title">
            {isEditing ? 'Edit Study Session' : 'Add Study Session'}
          </h2>
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form className="session-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="session-title" className="form-label">
              Session title <span className="required-mark">*</span>
            </label>
            <input
              ref={titleInputRef}
              id="session-title"
              type="text"
              className={`text-input${errors.title ? ' input-error' : ''}`}
              placeholder="e.g., Chapter 4 Problem Set"
              value={values.title}
              maxLength={120}
              aria-required="true"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'session-title-error' : undefined}
              onChange={(event) => updateField('title', event.target.value)}
            />
            {errors.title ? (
              <p id="session-title-error" className="field-error" role="alert">
                {errors.title}
              </p>
            ) : null}
          </div>

          <div className="form-row-two">
            <div className="form-field">
              <label htmlFor="session-subject" className="form-label">
                Subject
              </label>
              <input
                id="session-subject"
                type="text"
                list="subject-suggestions"
                className="text-input"
                placeholder="e.g., Calculus"
                maxLength={60}
                value={values.subject}
                onChange={(event) => updateField('subject', event.target.value)}
              />
              {existingSubjects.length > 0 ? (
                <datalist id="subject-suggestions">
                  {existingSubjects.map((subject) => (
                    <option key={subject} value={subject} />
                  ))}
                </datalist>
              ) : null}
            </div>

            <div className="form-field">
              <label htmlFor="session-priority" className="form-label">
                Priority
              </label>
              <select
                id="session-priority"
                className="select-input"
                value={values.priority}
                onChange={(event) => updateField('priority', event.target.value as Priority)}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>

          <div className="form-row-three">
            <div className="form-field">
              <label htmlFor="session-date" className="form-label">
                Study date <span className="required-mark">*</span>
              </label>
              <input
                id="session-date"
                type="date"
                className={`text-input${errors.studyDate ? ' input-error' : ''}`}
                value={values.studyDate}
                aria-required="true"
                aria-invalid={Boolean(errors.studyDate)}
                aria-describedby={errors.studyDate ? 'session-date-error' : undefined}
                onChange={(event) => updateField('studyDate', event.target.value)}
              />
              {errors.studyDate ? (
                <p id="session-date-error" className="field-error" role="alert">
                  {errors.studyDate}
                </p>
              ) : null}
            </div>

            <div className="form-field">
              <label htmlFor="session-time" className="form-label">
                Start time <span className="optional-label">(optional)</span>
              </label>
              <input
                id="session-time"
                type="time"
                className={`text-input${errors.startTime ? ' input-error' : ''}`}
                value={values.startTime}
                aria-invalid={Boolean(errors.startTime)}
                aria-describedby={errors.startTime ? 'session-time-error' : undefined}
                onChange={(event) => updateField('startTime', event.target.value)}
              />
              {errors.startTime ? (
                <p id="session-time-error" className="field-error" role="alert">
                  {errors.startTime}
                </p>
              ) : null}
            </div>

            <div className="form-field">
              <label htmlFor="session-duration" className="form-label">
                Duration (min) <span className="required-mark">*</span>
              </label>
              <input
                id="session-duration"
                type="number"
                min={1}
                max={720}
                step={5}
                className={`text-input${errors.durationMinutes ? ' input-error' : ''}`}
                value={values.durationMinutes}
                aria-required="true"
                aria-invalid={Boolean(errors.durationMinutes)}
                aria-describedby={
                  errors.durationMinutes ? 'session-duration-error' : undefined
                }
                onChange={(event) => updateField('durationMinutes', event.target.value)}
              />
              {errors.durationMinutes ? (
                <p id="session-duration-error" className="field-error" role="alert">
                  {errors.durationMinutes}
                </p>
              ) : null}
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="session-notes" className="form-label">
              Notes <span className="optional-label">(optional)</span>
            </label>
            <textarea
              id="session-notes"
              className="textarea-input"
              rows={3}
              maxLength={600}
              placeholder="Topics to cover, page numbers, or practice goals"
              value={values.notes}
              onChange={(event) => updateField('notes', event.target.value)}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {isEditing ? 'Save Changes' : 'Add Study Session'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
