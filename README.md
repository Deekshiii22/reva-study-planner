# Study Planner

A responsive, frontend-only student study planner dashboard for creating, organizing, and tracking study sessions. Study sessions are stored locally in the browser's `localStorage`, so no backend server, login, or API key is required.

## Key Features

- **Session Management (CRUD):** Create, view, edit, and delete study sessions with an accessible delete confirmation dialog.
- **Core Session Fields:** Track title, subject, study date, optional start time, duration in minutes, priority (`Low`, `Medium`, `High`), notes, and completion status.
- **Inline Form Validation:** Validates required fields, date/time formats, and duration limits with clear inline error feedback.
- **Dashboard Summary & Filtering:** Displays live counts for total, completed, and upcoming sessions alongside `All`, `Today`, `Upcoming`, and `Completed` filters, a dynamic subject dropdown, and text search across titles, subjects, and notes.
- **Chronological Sorting & Status Clarity:** Automatically sorts sessions by date and start time and clearly indicates completed and overdue sessions.
- **Local Persistence:** Automatically saves and restores all study sessions in `localStorage` across page refreshes.

## Technology Stack

- **React 19**
- **TypeScript**
- **Vite**
- **Plain CSS** (`src/index.css`)
- **Lucide React** (icons)

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the development server:

   ```bash
   npm run dev
   ```

3. Build for production (optional):

   ```bash
   npm run build
   ```
