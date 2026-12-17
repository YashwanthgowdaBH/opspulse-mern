# OpsPulse — Cloud Service Health & Incident Management Tracker

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) application built for engineering and DevOps teams to track monitored cloud services, triage active incidents, log root-cause analyses, and monitor Mean Time to Resolution (MTTR).

---

## Problem Statement

Fast-moving cloud engineering teams often lose context when production incidents are tracked across scattered chat threads and ad-hoc spreadsheets. **OpsPulse** provides a focused operational workspace where engineers can:
- Maintain a live registry of monitored microservices and infrastructure components across `production`, `staging`, and `development`.
- Report, filter, assign, and triage incidents by severity (`SEV1`–`SEV4`) and workflow status (`open` → `investigating` → `identified` → `resolved`).
- Record timestamped investigation notes in an automated audit timeline and calculate MTTR across resolved incidents.

---

## Features & Functionality

- **Engineer Authentication (JWT + bcrypt):**
  - Register new engineer accounts, sign in securely, and restore authenticated sessions via `/api/auth/me`.
  - One-click demo credential pre-fill on the login screen for quick evaluation.
- **Monitored Service Registry:**
  - Create, edit, and delete cloud services with environment tags, owner teams, health endpoint URLs, and uptime percentages.
  - Inline status switching (`operational`, `degraded`, `outage`, `maintenance`).
  - Relational integrity guard preventing deletion of services that still have linked incidents (`409 Conflict`).
- **Incident Triage & Activity Timeline:**
  - Open new incidents linked to a monitored service.
  - Search and filter incidents by keyword, status, severity, and affected service.
  - Update workflow state, severity, assignee, and root cause summary with automatic audit timeline entries.
  - Post custom engineer investigation notes directly onto an incident timeline.
- **Operational Metrics Dashboard:**
  - Live KPI cards showing Operational Services ratio, Active Incidents (including `SEV1`/`SEV2` count), Resolved Incidents, and Average MTTR (in minutes).
- **Input Validation & Centralized Error Handling:**
  - Request validation with **Zod** (`body` and `params`) returning structured field-level `400` errors.
  - Centralized Express error middleware normalizing Mongoose `ValidationError`, `CastError`, duplicate keys (`409`), and JWT errors (`401`).

---

## Technologies Used

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, Lucide React Icons, Custom Responsive CSS |
| **Backend** | Node.js (ESM), Express.js, Helmet, CORS, Morgan, Zod |
| **Database** | MongoDB, Mongoose ODM |
| **Auth & Security** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| **Testing** | Node.js Built-in Test Runner (`node --test`), Supertest, Vitest, React Testing Library |

---

## Application Architecture

```text
┌───────────────────────────┐       HTTP/JSON (JWT Bearer)       ┌──────────────────────────────┐
│   React + Vite Frontend   │  ────────────────────────────────▶ │   Express.js REST API        │
│   (client/, port 5173)    │  ◀──────────────────────────────── │   (server/, port 5000)       │
└───────────────────────────┘                                    └──────────────┬───────────────┘
                                                                                │ Mongoose ODM
                                                                                ▼
                                                                 ┌──────────────────────────────┐
                                                                 │   MongoDB (opspulse DB)      │
                                                                 │   users, services, incidents │
                                                                 └──────────────────────────────┘
```

### Project Structure

```text
.
├── client/                     # React.js + Vite SPA
│   ├── src/
│   │   ├── api/client.js       # Centralized fetch wrapper & endpoint helpers
│   │   ├── components/         # UI components & modals (Auth, Navbar, Stats, Services, Incidents)
│   │   ├── context/            # AuthContext for JWT session state
│   │   ├── styles/app.css      # Dark observability theme & responsive grid
│   │   └── test/               # Vitest + React Testing Library specs
│   └── vite.config.js
├── server/                     # Node.js + Express REST API
│   ├── src/
│   │   ├── config/             # Environment config & Mongoose connection helpers
│   │   ├── constants/          # Shared enums for schemas and Zod validators
│   │   ├── controllers/        # Auth, Service, and Incident business logic
│   │   ├── middleware/         # JWT protect guard, Zod validate, centralized errorHandler
│   │   ├── models/             # User, Service, and Incident Mongoose schemas
│   │   ├── routes/             # Modular Express routers (/health, /auth, /services, /incidents)
│   │   ├── utils/              # AppError and asyncHandler
│   │   ├── validators/         # Zod request schemas
│   │   ├── app.js              # Express app factory
│   │   ├── server.js           # HTTP server bootstrap & graceful shutdown
│   │   └── seed.js             # Idempotent seed script for demo services & incidents
│   └── tests/api.test.js       # End-to-end API integration tests against real MongoDB
└── package.json                # Root orchestration scripts (dev, seed, test, build)
```

### Key API Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API and MongoDB connection health check |
| `POST` | `/api/auth/register` | Public | Register engineer account and receive JWT |
| `POST` | `/api/auth/login` | Public | Authenticate and receive JWT |
| `GET` | `/api/auth/me` | Bearer | Get current user profile |
| `GET` | `/api/services` | Bearer | List monitored services |
| `POST` | `/api/services` | Bearer | Register a new service |
| `PATCH` | `/api/services/:id` | Bearer | Update service metadata or status |
| `DELETE` | `/api/services/:id` | Bearer | Delete service (blocked if incidents exist) |
| `GET` | `/api/incidents/stats` | Bearer | Aggregated service, incident, and MTTR metrics |
| `GET` | `/api/incidents` | Bearer | Filter/search incidents (`q`, `status`, `severity`, `serviceId`) |
| `POST` | `/api/incidents` | Bearer | Open a new incident with initial timeline event |
| `PATCH` | `/api/incidents/:id` | Bearer | Update incident status, severity, assignee, or root cause |
| `POST` | `/api/incidents/:id/timeline` | Bearer | Append an engineer note to incident timeline |
| `DELETE` | `/api/incidents/:id` | Bearer | Delete an incident |

---

## Setup & Installation Instructions

### Prerequisites
- **Node.js** v20+ and **npm** v10+
- **MongoDB** (local Community Server running on `mongodb://127.0.0.1:27017` or a MongoDB Atlas connection string)

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment Variables
Copy the example environment file for the backend:
```bash
cp server/.env.example server/.env
```
Edit `server/.env` if needed (default connects to `mongodb://127.0.0.1:27017/opspulse` on port `5000`).

### 3. Seed Sample Data (Recommended)
Ensure MongoDB is running, then populate the demo engineer account, 5 cloud services, and 4 realistic incidents:
```bash
npm run seed
```
Demo account created by seed:
- **Email:** `engineer@opspulse.dev`
- **Password:** `OpsPulse123!`

---

## Running the Application

Start both the Express API (`http://localhost:5000`) and React frontend (`http://localhost:5173`) concurrently:
```bash
npm run dev
```

Or run them separately:
```bash
npm run dev:server
npm run dev:client
```

### Running Tests & Production Build
```bash
# Run backend API integration tests + frontend React tests
npm test

# Build React frontend for production
npm run build
```

---

## Testing & Known Limitations

### What Is Tested
- **Backend Integration Suite (`server/tests/api.test.js`):** Spins up an isolated `mongod` instance (or connects to `MONGO_TEST_URI`) and verifies `/api/health`, registration/login/JWT protection, Zod field-level validation errors, service CRUD + relational delete protection (`409`), incident lifecycle transitions, timeline notes, search filtering, and MTTR statistics aggregation.
- **Frontend Component Suite (`client/src/test/App.test.jsx`):** Verifies authentication view switching, demo credential autofill, authenticated dashboard rendering, KPI cards, and service/incident lists.

### Known Limitations
- **Manual Service Health Status:** Service health statuses (`operational`, `degraded`, `outage`, `maintenance`) are updated by engineers rather than actively polled by an automated background cron/probe worker.
- **Single-Workspace Multi-Tenancy:** All authenticated engineers share one operational workspace without per-organization isolation.
- **Real-Time Push:** Dashboard refreshes on user actions or manual refresh rather than WebSocket/SSE push updates.

---

## Screenshots / Demonstration

> Add screenshots of your running application here before submitting:
> - `docs/screenshots/login.png` — Sign-in screen with demo credentials helper
> - `docs/screenshots/dashboard.png` — Operational KPIs, service grid, and incident queue
> - `docs/screenshots/incident-triage.png` — Incident detail modal with timeline updates

---

## AI Development Experience (Code0 VS Code Extension)

> **Action required before submission:** Open this repository in VS Code with the [Code0 Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) installed, run the 3–5 development/review activities below using Code0, independently verify each output against the running app and tests, and replace the verification notes below with your exact observations.

1. **Architecture & Schema Review (`server/src/models/`):**
   - *How Code0 helped:* Used Code0 to review the relationship between `Service` and `Incident` schemas and embedded `timeline` subdocuments.
   - *Independent verification:* Verified indexes (`status`, `severity`, `createdAt`) and tested `409` delete protection when linked incidents exist.
   - *Outcome:* Clean relational integrity between services and incidents without orphaned incident records.

2. **API Validation & Error Normalization (`server/src/validators/schemas.js`, `server/src/middleware/errorHandler.js`):**
   - *How Code0 helped:* Assisted in refining Zod schemas and mapping Mongoose `CastError`, `ValidationError`, and duplicate key (`11000`) codes to consistent JSON responses.
   - *Independent verification:* Ran `npm run test:server` and confirmed invalid URLs, short descriptions, and duplicate emails return `400`/`409` with structured details.
   - *Outcome:* Predictable error payloads consumed cleanly by the React UI.

3. **Frontend Triage Workflow (`client/src/components/IncidentDetailModal.jsx`):**
   - *How Code0 helped:* Helped structure the triage modal state transitions (`open` → `investigating` → `identified` → `resolved`) and timeline note submission.
   - *Independent verification:* Tested status updates end-to-end in the browser and verified `resolvedAt` and MTTR KPI updates in MongoDB.
   - *Outcome:* Seamless engineer workflow from incident creation to root-cause documentation.

4. **Automated Integration & UI Testing (`server/tests/api.test.js`, `client/src/test/App.test.jsx`):**
   - *How Code0 helped:* Assisted in structuring end-to-end Supertest scenarios and React Testing Library mocks.
   - *Independent verification:* Executed `npm test` and verified all assertions pass against a real local MongoDB test instance.
   - *Outcome:* High confidence across authentication, CRUD, filtering, and analytics workflows.
