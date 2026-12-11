# Cited

**A multi-tenant RAG knowledge base for healthcare and legal teams.** Upload documents, ask questions in plain language, and get answers drawn **only** from your files. Every claim links to its source, and every citation is checked against what was actually retrieved. If the documents don’t contain the answer, Cited says so instead of making one up. Each organization sees only its own documents.

```
cited/
├── backend/   Node + Express + TypeScript + Sequelize (PostgreSQL + pgvector)
├── client/    Next.js (App Router) + React 19 + Tailwind v4 + TanStack Query (feature-based)
└── docker/    Local Postgres with pgvector (dev + test databases)
```

## Requirements

- Node 20.19+
- Docker (for Postgres with pgvector), or your own PostgreSQL 15+ with the `vector` extension

## 1. Database

```bash
npm run db:up             # pgvector/pgvector:pg17 on localhost:5544 (creates `cited` and `cited_test`)
```

## 2. Backend

```bash
cd backend
cp .env.example .env      # set JWT_SECRET: `openssl rand -hex 32`
npm install
npm run db:setup          # migrations + two demo organizations
npm run dev               # http://localhost:4000
```

| Script | What it does |
| --- | --- |
| `npm run db:migrate` / `db:migrate:undo` | Apply / revert the last migration |
| `npm run db:seed` | Seed the demo organizations and users |
| `npm test` | Integration tests against the `cited_test` database |
| `npm run lint` / `typecheck` | ESLint / TypeScript |
| `npm run build && npm start` | Production build |

## 3. Client

```bash
cd client
cp .env.example .env
npm install
npm run dev               # http://localhost:3000 (proxies /api → :4000)
```

## Demo workspaces

The seed creates two organizations that share nothing. The sign-in screen offers one-click access to each:

| Organization | Industry | Accounts (password: `DEMO_PASSWORD`, default `demo-password`) |
| --- | --- | --- |
| Northwind Health | Healthcare | `dr.patel@northwind.health` (admin), `nurse.kim@northwind.health` |
| Harbor & Vale LLP | Legal | `m.okafor@harborvale.law` (admin), `l.brennan@harborvale.law` |

## Tenancy & auth model

- Every user belongs to exactly one organization. The session (httpOnly JWT cookie) carries the user and organization IDs, and `requireAuth` re-checks both against the database on **every** request.
- The tenant comes from the server-side session, **never** from client input. Handlers read it via `getRequestContext(req)`, and every query is scoped by `organizationId`.
- Unknown emails and wrong passwords return the same error and take the same time, so attackers can’t tell which accounts exist. Deactivated users lose access immediately.

## API

| Method | Path | Access |
| --- | --- | --- |
| GET | `/api/health` | public |
| POST | `/api/auth/login` `{ email, password }` | public (rate-limited) |
| GET | `/api/auth/me` | signed in |
| POST | `/api/auth/logout` | any |
| GET | `/api/organization/members` | signed in (own organization only) |
