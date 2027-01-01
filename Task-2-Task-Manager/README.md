# Task 2 — TaskFlow Task Manager

A responsive, browser-based task manager created for the **Datheon Full Stack Web Development Internship**. TaskFlow helps users organise personal, study, work and project tasks, track deadlines and monitor completion progress.

## Live demo

Not deployed yet. After enabling GitHub Pages or deploying the folder to Netlify, add the public URL here.

## Features

- Create, edit, complete, reopen and delete tasks
- Task categories: Personal, Study, Work and Project
- High, Medium and Low priority labels
- Due dates and overdue-task indicators
- Optional browser notification reminders (page must remain open)
- Search by task title, description or category
- Filter by status or category
- Sort by newest, oldest, due date or priority
- Dashboard statistics for total, active, completed and overdue tasks
- Productivity progress indicator and upcoming deadlines
- Light and dark themes
- Export tasks as CSV or JSON
- Automatic persistence with browser localStorage
- Responsive layout and keyboard shortcut Ctrl/Cmd + K for search

## Tech stack

- HTML5 — semantic page structure
- CSS3 — responsive layout, themes and UI styling
- Vanilla JavaScript — task logic and interactions
- Web Storage API — local persistence
- Notifications API — optional in-page reminder notifications

## Run locally

No build tools or package installation are required.

1. Download or clone this repository.
2. Open `Task-2-Task-Manager/index.html` in a modern browser, or use VS Code Live Server.
3. Add tasks and refresh the page to verify localStorage persistence.

## Project structure

```text
Task-2-Task-Manager/
├── index.html
├── styles.css
├── app.js
└── README.md
```

## Data and privacy

Tasks and theme preferences are stored in the current browser using localStorage. They are not synchronised to a server and are not automatically shared between devices. Clearing browser site data can remove saved tasks. Use CSV or JSON export to keep a backup.

## Reminder limitations

Browser reminders require notification permission and this page to remain open. Browsers may throttle background tabs, and reminders are not guaranteed when the browser is closed. This is not a server-side or push-notification service.

## Accessibility and compatibility

The interface includes labelled form controls, keyboard-operable buttons, focus styles, a live task-list region and reduced-motion support. Use a recent version of Chrome, Edge, Firefox or Safari.

## Author

**Bhavya Shah**  
GitHub: [Bhavyashah-06](https://github.com/Bhavyashah-06)  
LinkedIn: [Bhavya Shah](https://www.linkedin.com/in/bhavya-shah2006/)

---

Part of the Datheon Full Stack Web Development Internship project submissions.
