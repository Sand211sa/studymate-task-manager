# StudyMate Task Manager

StudyMate is a beginner-friendly study task manager built with **HTML, CSS, and vanilla JavaScript**. It has a responsive dashboard, works without an account, and stores tasks in the browser using LocalStorage.

No packages, paid APIs, external fonts, or external services are required.

## Features

- Add a task with a subject and description
- See helpful validation messages for empty or very short inputs
- Mark a task as completed or move it back to pending
- Delete tasks
- View total, completed, and pending task counts
- Filter tasks by All, Pending, or Done
- See overall completion progress
- Keep tasks after refreshing or reopening the browser with LocalStorage
- Use the dashboard on desktop, tablet, and mobile screens

## Project structure

```text
studymate-task-manager/
├── index.html   # Page structure and dashboard content
├── style.css    # Styling, layout, and responsive breakpoints
├── script.js    # Task behavior, validation, and LocalStorage
└── README.md    # Project documentation
```

## How to run the project

### Option 1: Open the HTML file (easiest)

1. Open the `studymate-task-manager` folder.
2. Double-click `index.html`.
3. The app will open in your default web browser.

There is no installation or build step.

### Option 2: Use a local development server

If you already have Python installed, open a terminal in the project folder and run:

```bash
py -m http.server 8000
```

On macOS or Linux, you may need:

```bash
python3 -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000) in your browser. Press `Ctrl+C` in the terminal to stop the server.

## How to use StudyMate

1. Enter a **subject**, such as `Mathematics`.
2. Enter a **task description**, such as `Review chapter 4 and answer ten questions`.
3. Click **Add study task**.
4. Select a task's checkbox to mark it as completed. Select it again to make it pending.
5. Click the trash icon to delete a task.
6. Use **All**, **Pending**, and **Done** to filter the list.

The statistics and progress indicator update automatically.

## Form validation

The app checks that:

- The subject is not empty and contains at least 2 characters.
- The description is not empty and contains at least 5 characters.
- The subject is no longer than 40 characters.
- The description is no longer than 240 characters.

Whitespace at the beginning and end is removed before a task is saved. Errors appear next to the relevant field.

## How LocalStorage works here

Tasks are stored as JSON under this key:

```text
studymate-tasks
```

Whenever you add, complete, reopen, or delete a task, JavaScript updates the saved copy. When the page loads, the app reads that copy and displays the tasks again.

Tasks are specific to the browser and browser profile you use. They do not sync between devices. Clearing the browser's site data can remove them, and private/incognito windows may not keep them after the window closes.

## Code guide for beginners

- **`index.html`** contains the sidebar, statistics cards, task form, filters, task list, and empty state.
- **`style.css`** uses CSS Grid for the main layout, Flexbox for components, custom properties for colors, and media queries for smaller screens.
- **`script.js`** keeps all tasks in one array. Functions such as `addTask`, `renderTasks`, `updateStats`, and `saveTasks` each handle one job.

Task text is added to the page with `textContent`, so text entered by a user is displayed as text rather than interpreted as HTML.
