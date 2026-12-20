# OpsBoard | Engineering Issue Tracker

A focused MERN application for engineering teams to report, assign, prioritize, track and resolve bugs, incidents, tasks and improvements in a shared workspace. The objective is to make operational issues visible and actionable without needing a complex enterprise ticketing system.

## Features

- Overview: issue counts, resolution rate and active critical issues.
- Issue register: create, inspect/edit, delete with confirmation and update status inline.
- Four priorities, four categories, optional assignee, search by title/description/assignee/category/ID, combined filters and sorting.
- Workflow: Open → In Progress → Resolved; resolved issues must be reopened before progressing again. Open can also be resolved directly. Resolution timestamps are maintained by the API.
- Persistent MongoDB records; frontend and backend validation; field-level errors, loading, empty and failure states; responsive layout.
- Sample data, unit tests, real-database integration test and GitHub Actions CI configuration.

## Technology stack

| Layer | Technology |
| --- | --- |
| UI | React 18, Vite, CSS, Lucide icons |
| API | Node.js, Express 4, REST |
| Data | MongoDB, Mongoose 8 |
| Tests | Node test runner, native fetch |
| Tooling | npm workspaces, concurrently, GitHub Actions |

## Architecture

```mermaid
flowchart LR
  U[Browser] --> R[React components]
  R --> A[API client / fetch]
  A --> E[Express routes]
  E --> C[Controllers]
  C --> V[Validation and workflow rules]
  C --> M[Mongoose models]
  M --> D[(MongoDB)]
  E --> H[Central error middleware]
```

The frontend owns filters and display state. The server owns validation, workflow rules and persistence. Controllers only accept explicitly allowed fields; Mongoose schema constraints provide a second validation layer. `optimisticConcurrency` prevents two overlapping database saves from silently overwriting each other, but does not provide full client-side version checking.

```text
opsboard/
  client/
    src/components/       Issue form and register table
    src/lib/              API client and pure UI utilities
    src/App.jsx           Dashboard, data loading and workflows
    src/styles.css        Responsive styles
    test/                 Frontend utility tests
  server/
    src/config/           MongoDB connection
    src/domain/           Validation and status rules
    src/models/           Mongoose schema
    src/controllers/      CRUD handlers
    src/routes/           REST routing
    src/middleware/       Error handling
    src/app.js            Express app factory
    src/index.js          Startup and graceful shutdown
    src/seed.js           Optional demo data
    test/                 Unit and database integration tests
  docs/                   Code0 activity guide and test checklist
  .github/workflows/      CI configuration
```

## Installation and setup

Prerequisites: Node.js 22 LTS (or compatible Node >=20.19), npm, and a running local MongoDB instance or MongoDB Atlas cluster. Git is needed for publishing. Open the extracted `opsboard` folder in VS Code.

From the root:

```sh
npm install
```

Copy the environment template (PowerShell):

```powershell
Copy-Item server/.env.example server/.env
```

On macOS/Linux: `cp server/.env.example server/.env`.

Edit `server/.env` with the MongoDB connection string. For local MongoDB, the default is `mongodb://127.0.0.1:27017/opsboard`. For Atlas, use the connection string supplied by your own cluster, replace credentials, specify the database name `opsboard`, and authorize your IP address. Never commit `.env` or real credentials. The test URI must point to a separate database whose name ends with `_test`.

### Run

```sh
npm run seed    # optional; inserts demo issues only if the collection is empty
npm run dev     # starts API and React together
```

Open http://localhost:5173. API health: http://localhost:5000/api/health. Vite proxies `/api` to port 5000 in development; if you change the API port, update the Vite proxy. For separate deployment, configure `VITE_API_URL` in the client and `CLIENT_ORIGIN` in the server; rebuild the frontend.

```sh
npm test                  # dependency-free unit tests
npm run test:integration  # requires installed dependencies and test MongoDB
npm run build             # creates client/dist
```

## REST API

All paths use the `/api` prefix. Successful issue responses use `{ "data": ... }`; errors use `{ "message": "...", "errors": {...} }` when field errors exist.

| Method | Path | Behavior |
| --- | --- | --- |
| GET | /api/health | Database readiness (200 or 503) |
| GET | /api/issues | All issues, newest first |
| GET | /api/issues/:id | One issue |
| POST | /api/issues | Create (201) |
| PATCH | /api/issues/:id | Partial update (200) |
| DELETE | /api/issues/:id | Delete (204) |

Example POST body:

```json
{
  "title": "API gateway failure",
  "description": "Requests return intermittent 502 errors.",
  "assignee": "Aarav",
  "priority": "Critical",
  "category": "Incident",
  "status": "Open"
}
```

Title: 3–100 characters; description: 10–2000; assignee: 0–60. Valid enum values are shown in the UI. Unknown fields are rejected. Missing or invalid input returns 400, missing resources 404, invalid transitions or overlapping writes 409, oversized JSON 413 and unexpected server errors 500. IDs are MongoDB ObjectIds; short issue codes in the UI are display labels, not unique identifiers.

## Demonstration

Short demo workflow (run the actual app and record it before submission):

1. Open the seeded dashboard and show total/open/in-progress/resolved counts.
2. Create an issue, first submitting invalid fields to demonstrate validation.
3. Assign the issue, change its priority and move it to In Progress, then Resolved.
4. Search for its title, filter by priority/status and reopen it.
5. Refresh the page to demonstrate persistence, then delete the issue.
6. Show the test output and the MongoDB collection.

Add actual screenshots to `docs/screenshots/` and link them here, or replace this section with a short recording link. No screenshots or recordings are claimed until captured from a running application.

## AI development experience: Code0

The required Code0 extension must be used in VS Code: [Code0](https://marketplace.visualstudio.com/items?itemName=frigga.code0). The initial scaffold was generated with ChatGPT. Code0 has not yet been run in this environment; do not represent proposed activities as completed. Use the [Code0 activity guide](docs/CODE0.md), perform 3–5 real tasks, independently review the results, and replace the pending activity log below with your actual experience before submission.

| Activity | Actual Code0 assistance | Independent verification | Final outcome |
| --- | --- | --- | --- |
| Pending | Not yet performed | Pending | Pending |

## Testing and known limitations

See [verification checklist](docs/TESTING.md) for test evidence, manual workflows and pending integration checks. The application is intentionally single-workspace, with no authentication, authorization, audit history, pagination or real-time collaboration. Do not deploy it publicly with sensitive data. Client-side search and sorting suit small datasets; larger deployments require API pagination and server-side filtering. Assignees are free-text labels, not user accounts. Hard deletion has no undo. The API uses a fixed CORS origin, which is not a security boundary. Concurrent stale browser edits are not fully prevented. No load testing or production security audit was performed.
