# Task Manager

A full-stack Task Manager application built with **React** (frontend) and **Node.js + Express** (backend).

---

## Features

- **Create** tasks with a title
- **View** all tasks in a clean list
- **Mark** tasks as completed / incomplete (toggle checkbox)
- **Edit** task titles inline (double-click or the edit button)
- **Delete** tasks
- **Filter** tasks by: All / Incomplete / Completed
- Loading and error states throughout
- Two seed tasks pre-loaded so the UI is never empty on first run

---

## Project Structure

```
task-manager/
├── backend/
│   ├── src/
│   │   ├── index.js          # Entry point
│   │   ├── app.js            # Express app, middleware, routes
│   │   ├── routes/
│   │   │   └── tasks.js      # All /tasks endpoints
│   │   └── store/
│   │       └── tasks.js      # In-memory data store + CRUD helpers
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── index.js          # React entry point
│   │   ├── App.js            # Root component, state, API calls
│   │   ├── api.js            # Fetch wrapper for all API calls
│   │   ├── index.css         # All styles (dark utilitarian theme)
│   │   └── components/
│   │       ├── AddTaskForm.js
│   │       └── TaskItem.js
│   ├── public/
│   │   └── index.html
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml
└── README.md
```

---

## Quick Start — Local Development

### Prerequisites
- Node.js 18+
- npm 9+

### 1. Start the Backend

```bash
cd backend
npm install
npm start
# API running at http://localhost:5000
```

For auto-reload during development:
```bash
npm run dev
```

### 2. Start the Frontend

```bash
cd frontend
npm install
npm start
# UI running at http://localhost:3000
```

The `"proxy": "http://localhost:5000"` in `frontend/package.json` forwards `/tasks` requests to the backend automatically in development.

---

## Quick Start — Docker

```bash
# From the project root
docker-compose up --build
```

- Frontend → http://localhost:3000  
- Backend API → http://localhost:5000

---

## API Reference

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| GET | `/tasks` | — | List all tasks |
| GET | `/tasks?status=completed` | — | Filter by status (`completed` / `incomplete`) |
| POST | `/tasks` | `{ "title": "string" }` | Create a task |
| PATCH | `/tasks/:id` | `{ "completed": bool }` or `{ "title": "string" }` | Update a task |
| DELETE | `/tasks/:id` | — | Delete a task |

### Example Requests

```bash
# Get all tasks
curl http://localhost:5000/tasks

# Create a task
curl -X POST http://localhost:5000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Buy groceries"}'

# Mark as completed
curl -X PATCH http://localhost:5000/tasks/<id> \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'

# Delete a task
curl -X DELETE http://localhost:5000/tasks/<id>
```

---

## Assumptions & Trade-offs

| Decision | Reasoning |
|----------|-----------|
| **In-memory storage** | Assignment explicitly allows it. No database setup overhead; tasks reset on server restart. |
| **No auth** | Out of scope for a 1–2 hour exercise. |
| **UUID for IDs** | Collision-free, no sequential enumeration risk. |
| **Single-file CSS** | Keeps styling co-located and easy to scan for a small project. |
| **React (CRA)** | Fast setup, widely understood. No need for Next.js SSR here. |
| **CORS open** | Acceptable for a dev/demo environment. Restrict `origin` in production. |
| **Error handling** | Covers 400 validation, 404 not-found, and a global 500 handler on the backend. Frontend shows inline and banner errors. |

---

## Bonus Items Completed

- [x] Filter tasks by completed / incomplete status
- [x] Edit an existing task title (inline)
- [x] Docker setup (Dockerfile for both services + docker-compose)
