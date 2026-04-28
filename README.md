# ResQLink – Disaster Relief Task Coordination Portal

A full-stack NGO coordinator dashboard for managing disaster relief tasks and volunteers in real time.

## Tech Stack

- **Frontend:** React 18, Tailwind CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB + Mongoose

---

## Project Structure

```
resqlink/
├── frontend/               # React app
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── StatsCards.jsx
│   │   │   ├── TaskCard.jsx
│   │   │   ├── VolunteerSidebar.jsx
│   │   │   ├── CreateTaskModal.jsx
│   │   │   └── RegisterVolunteerModal.jsx
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   ├── tailwind.config.js
│   └── postcss.config.js
│
└── backend/
    ├── server.js
    ├── seed.js
    ├── stats.aggregate.js      ← aggregation pipeline (not inlined in route)
    ├── models/
    │   ├── Task.js
    │   └── Volunteer.js
    ├── routes/
    │   ├── tasks.js
    │   ├── volunteers.js
    │   └── stats.js
    └── package.json
```

---

## Prerequisites

- Node.js >= 16
- MongoDB running locally on `mongodb://localhost:27017`  
  *(or update `MONGO_URI` in `backend/.env`)*

---

## Setup & Run

### 1. Backend

```bash
cd backend
npm install
```

Copy and configure environment:

```bash
cp .env.example .env
# Edit .env if your MongoDB URI differs
```

Seed the database with sample data:

```bash
node seed.js
```

Expected output:
```
Connected to MongoDB
Cleared existing data
Seeded successfully
MongoDB disconnected
```

Start the backend server:

```bash
npm run dev        # with nodemon (auto-reload)
# or
npm start          # plain node
```

Server runs on **http://localhost:5000**

---

### 2. Frontend

```bash
cd frontend
npm install
npm start
```

App runs on **http://localhost:3000**

The `"proxy": "http://localhost:5000"` in `frontend/package.json` automatically proxies `/api/*` requests to the backend.

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | Get all tasks (supports `?priority=critical`) |
| POST | `/api/tasks` | Create a new task |
| PATCH | `/api/tasks/:id/status` | Cycle status: pending → active → completed |
| DELETE | `/api/tasks/:id` | Delete a task |
| POST | `/api/tasks/:id/assign` | Assign a volunteer to a task |
| GET | `/api/volunteers` | Get all volunteers |
| POST | `/api/volunteers` | Register a new volunteer |
| GET | `/api/stats` | Get dashboard stats (via aggregation pipeline) |

---

## Features

- **Dashboard stats** — Live counts: Active Tasks, Critical Tasks, Total Volunteers, Completed Today
- **Task lifecycle** — Cycle status Pending → Active → Completed → Pending
- **Priority system** — Critical (red), High (yellow), Medium (green) with colored borders and badges
- **Volunteer assignment** — Dropdown shows only available, unassigned volunteers
- **Real-time filters** — Filter by priority tab + live search (title, case-insensitive, non-mutating)
- **Task deletion** — Animated removal (opacity + max-height), state updated correctly
- **Form validation** — Title (min 5 chars), Description (max 200 chars with live counter)
- **Volunteer registration** — With email uniqueness check (409 Conflict)
- **MongoDB aggregation** — Stats computed via `$facet` pipeline in `stats.aggregate.js`
