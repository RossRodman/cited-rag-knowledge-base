# Cited

**A multi-tenant RAG knowledge base for healthcare and legal teams.** Upload documents, ask questions in plain language, and get answers drawn **only** from your files. Every claim links to its source, and every citation is checked against what was actually retrieved. If the documents don’t contain the answer, Cited says so instead of making one up. Each organization sees only its own documents.

```
cited/
├── backend/          Node + Express + TypeScript + Sequelize (PostgreSQL + pgvector)
│   ├── src/ingestion/  Parsers, chunker, embedding providers, indexing queue
│   └── demo-documents/ Fictional healthcare & legal library used by the seed
├── client/           Next.js (App Router) + React 19 + Tailwind v4 + TanStack Query (feature-based)
└── docker/           Local Postgres with pgvector (dev + test databases)
```

## Requirements

- Node 20.19+
- Docker (for Postgres with pgvector), or your own PostgreSQL 15+ with the `vector` extension
- No API keys: embeddings run locally by default

## 1. Database

```bash
npm run db:up             # pgvector/pgvector:pg17 on localhost:5544 (creates `cited` and `cited_test`)
```

## 2. Backend

```bash
cd backend
cp .env.example .env      # set JWT_SECRET: `openssl rand -hex 32`
npm install
npm run db:setup          # migrations + two demo organizations with indexed document libraries
npm run dev               # http://localhost:4000
```

| Script | What it does |
| --- | --- |
| `npm run db:migrate` / `db:migrate:undo` | Apply / revert the last migration |
| `npm run db:seed` | Seed the demo organizations, users and document libraries |
| `npm run documents:reindex` | Re-embed every document (after switching embedding provider) |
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

The seed creates two organizations that share nothing, each with a small library of **fictional** documents (a sepsis protocol, an anticoagulation formulary and a hand-hygiene policy for the clinic; a master services agreement, a litigation-hold procedure and a data-protection policy for the law firm). The sign-in screen offers one-click access to each:

| Organization | Industry | Accounts (password: `DEMO_PASSWORD`, default `demo-password`) |
| --- | --- | --- |
| Northwind Health | Healthcare | `dr.patel@northwind.health` (admin), `nurse.kim@northwind.health` |
| Harbor & Vale LLP | Legal | `m.okafor@harborvale.law` (admin), `l.brennan@harborvale.law` |

The first seed downloads the local embedding model (~33 MB) into `backend/.cache/models`; after that, indexing runs offline.

## Document ingestion

1. **Upload:** PDF, DOCX, TXT or Markdown, up to 10 files at a time (20 MB each by default). The type is checked from the file’s content, not only its extension, and the same file can’t be added twice to one library.
2. **Parse:** PDFs page by page (so citations can point to a page), DOCX with its headings preserved, Markdown and plain text as-is.
3. **Chunk:** split at section headings, then at sentence boundaries, into passages of ~1,000 characters. Neighbouring passages overlap by a sentence or two, and a sentence broken by a page break is joined back together. Running footers such as “Page 2 of 5” are dropped.
4. **Embed and index:** each passage (with its heading) becomes a 384-dimension vector in pgvector (HNSW index), plus a weighted `tsvector` for exact-term search.

Indexing runs in a background queue inside the API; the database status (`queued → processing → ready | failed`) is the source of truth, so interrupted work resumes after a restart.

| `EMBEDDINGS_PROVIDER` | Model | Needs |
| --- | --- | --- |
| `local` (default) | `bge-small-en-v1.5`, quantized, runs in-process | nothing |
| `openai` | `text-embedding-3-small` at 384 dimensions | `OPENAI_API_KEY` |

Every chunk records the model that embedded it, so vectors from different models are never compared.

## Tenancy & auth model

- Every user belongs to exactly one organization. The session (httpOnly JWT cookie) carries the user and organization IDs, and `requireAuth` re-checks both against the database on **every** request.
- The tenant comes from the server-side session, **never** from client input. Handlers read it via `getRequestContext(req)`, and every query is scoped by `organizationId`.
- Documents and chunks carry `organization_id`; every lookup is by `(organization_id, id)`, so another tenant’s document is simply “not found” (404), never “forbidden”.
- Admins can delete or retry any document in their organization; members only the ones they uploaded.
- Uploaded files are served back with a sandboxing `Content-Security-Policy`, so a file can never run as a page on the app’s origin.
- Unknown emails and wrong passwords return the same error and take the same time, so attackers can’t tell which accounts exist. Deactivated users lose access immediately.

## API

| Method | Path | Access |
| --- | --- | --- |
| GET | `/api/health` | public |
| POST | `/api/auth/login` `{ email, password }` | public (rate-limited) |
| GET | `/api/auth/me` | signed in |
| POST | `/api/auth/logout` | any |
| GET | `/api/organization/members` | signed in (own organization only) |
| GET | `/api/documents?page&limit&search&status=ready\|indexing\|failed` | signed in |
| POST | `/api/documents` (multipart, field `files`) | signed in |
| GET | `/api/documents/stats` | signed in |
| GET | `/api/documents/:id` (with indexed passages) | signed in |
| GET | `/api/documents/:id/file` | signed in |
| POST | `/api/documents/:id/retry` | admin or uploader |
| DELETE | `/api/documents/:id` | admin or uploader |

All `/api/documents` routes are scoped to the caller’s organization.
