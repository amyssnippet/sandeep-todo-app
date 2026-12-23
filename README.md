# Sandeep App — Focused Todo List App

A mobile-friendly, keyboard-accessible Todo List application built with React, TypeScript, and Vite.

## Features

- **Startup Loading Screen**: Branded **Sandeep App** splash screen with smooth transition.
- **Mobile & Phone Ready**: Responsive drawer, touch-friendly controls, safe-area support, iOS anti-zoom input sizing, and LAN network binding (`npm run dev`).

- **Smart Views**: Today (including overdue reminders), Upcoming, All Tasks, and Completed.
- **Custom Lists**: Preconfigured `Inbox`, `Personal`, and `Work` lists plus custom color-coded lists.
- **Task Details & Subtasks**: Expand any task to edit notes, due dates, priority (`High`, `Medium`, `Low`, `None`), tags, and interactive subtask checklists.
- **Search, Filter & Sort**: Instant search across titles, notes, tags, and subtasks; filter by status, priority, or tag; sort manually (with drag-and-drop), by due date, priority, or newest first.
- **Undo & Persistence**: Automatic `localStorage` persistence, one-click Undo toast for completions/deletions, and JSON backup import/export.
- **Light / Dark / System Theme**: Smooth theme switching in the sidebar footer.
- **Keyboard Shortcuts**:
  - `N` — Focus quick-add task input
  - `/` or `Ctrl+K` — Focus search
  - `Ctrl+Z` — Undo last deletion or completion
  - `Esc` — Close modal or collapse active task

## Getting Started

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start the Vite development server
- `npm run build` — Typecheck (`tsc -b`) and build production bundle into `dist/`
- `npm run preview` — Preview the production build locally
- `npm test` — Run the Vitest test suite
