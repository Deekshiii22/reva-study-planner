import { Search, X } from 'lucide-react';
import type { SessionFilter } from '../types/study';

interface FilterOption {
  value: SessionFilter;
  label: string;
  count: number;
}

interface FilterToolbarProps {
  activeFilter: SessionFilter;
  onFilterChange: (filter: SessionFilter) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedSubject: string;
  onSubjectChange: (subject: string) => void;
  subjects: string[];
  counts: Record<SessionFilter, number>;
}

export function FilterToolbar({
  activeFilter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  selectedSubject,
  onSubjectChange,
  subjects,
  counts,
}: FilterToolbarProps) {
  const filterOptions: FilterOption[] = [
    { value: 'all', label: 'All', count: counts.all },
    { value: 'today', label: 'Today', count: counts.today },
    { value: 'upcoming', label: 'Upcoming', count: counts.upcoming },
    { value: 'completed', label: 'Completed', count: counts.completed },
  ];

  return (
    <section className="toolbar" aria-label="Filter and search study sessions">
      <div className="filter-tabs" role="group" aria-label="Session status filter">
        {filterOptions.map((option) => {
          const isActive = activeFilter === option.value;
          return (
            <button
              key={option.value}
              type="button"
              className={`filter-tab${isActive ? ' filter-tab-active' : ''}`}
              aria-pressed={isActive}
              onClick={() => onFilterChange(option.value)}
            >
              <span>{option.label}</span>
              <span className="filter-count">{option.count}</span>
            </button>
          );
        })}
      </div>

      <div className="toolbar-inputs">
        <div className="search-field">
          <label htmlFor="session-search" className="sr-only">
            Search study sessions
          </label>
          <Search className="search-icon" size={16} aria-hidden="true" />
          <input
            id="session-search"
            type="search"
            className="text-input search-input"
            placeholder="Search title, subject, or notes"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
          />
          {searchQuery ? (
            <button
              type="button"
              className="search-clear-btn"
              aria-label="Clear search"
              onClick={() => onSearchChange('')}
            >
              <X size={15} aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="subject-field">
          <label htmlFor="subject-filter" className="sr-only">
            Filter by subject
          </label>
          <select
            id="subject-filter"
            className="select-input"
            value={selectedSubject}
            onChange={(event) => onSubjectChange(event.target.value)}
          >
            <option value="all">All subjects</option>
            {subjects.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
}
