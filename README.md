# Daymark

**A calm, local-first task planner that helps you make room for what matters.**

Daymark is a responsive todo app built with semantic HTML, CSS, and vanilla JavaScript. It keeps the interface focused while making everyday task management feel clear and lightweight.

## Features

- Add tasks with low, medium, or high priority
- Mark tasks complete and remove individual tasks
- Filter by all tasks, today, upcoming, or completed
- Sort unfinished work by priority or newest first
- Track daily progress and completion totals
- Automatically save tasks in browser local storage
- Responsive layout, keyboard-friendly controls, and reduced-motion support

## Run locally

Open `index.html` in a browser. No build step or dependencies are required.

## Implementation notes

- Tasks are stored under the `daymark-tasks-v1` local storage key.
- Task rows are created with DOM APIs, and user-entered titles are assigned with `textContent`.
- The app is organized as a small, dependency-free single page project so it is easy to run and review.

## Next steps

- Add editable task descriptions and due dates
- Add automated coverage for filtering, sorting, and persistence
- Add optional cloud sync and account support

## Portfolio summary

Daymark demonstrates responsive UI work, accessible interaction patterns, state management, browser persistence, and a clean dependency-free front end. A useful next portfolio step is to publish a live demo and add screenshots of the desktop and mobile layouts.
