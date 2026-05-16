# Local setup

## Prerequisites

- Node.js 20+
- npm (lockfile targets 11.x; close enough is fine)
- Docker (for Postgres and Redis)
- A Supabase project (auth + storage bucket for CSV uploads)

## Environment files

Copy the examples and fill in your Supabase dashboard values:

```bash
cp apps/server/.env.example apps/server/.env
cp apps/frontend/.env.example apps/frontend/.env
```

**Backend** (`apps/server/.env`) — minimum for local:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/trial_issues
REDIS_URL=redis://localhost:6379
API_PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_STORAGE_BUCKET=csv-uploads
```

**Frontend** (`apps/frontend/.env`):

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_URL=http://localhost:3001
```

For local auth to work, add your dev URL in Supabase under **Authentication → URL configuration** (e.g. `http://localhost:5173` and `http://localhost:5173/**`).

## Run

```bash
npm install
docker compose up -d
npm --workspace apps/server run db:migrate
npm run dev
```

Postgres starts empty. If you skip `db:migrate`, list/create issue routes can 500 even when `/api/ready` says the DB is up.

Optional seed:

```bash
npm --workspace apps/server run db:seed
```

## CSV import format

Upload from the Issues page. Expected columns:

| Column | Required | Notes |
|--------|----------|--------|
| `title` | yes | |
| `description` | yes | |
| `site` | no | |
| `severity` | yes | `minor`, `major`, `critical` |
| `status` | no | `open`, `in_progress`, `resolved` |
| `createdAt` | yes | used as issue created timestamp |

Bad rows are skipped and shown in the import progress UI. Example file: `issues.csv` in the repo root.

## Useful commands

Root:

```bash
npm run dev          # frontend + API (turbo)
npm run build
npm run lint
npm run typecheck
```

Frontend only:

```bash
npm --workspace apps/frontend run dev
npm --workspace apps/frontend run test
```

Backend only:

```bash
npm --workspace apps/server run dev
npm --workspace apps/server run test
npm --workspace apps/server run db:migrate
npm --workspace apps/server run db:studio
npm --workspace apps/server run db:seed
```

## Notes

- Postgres and Redis must be running for the API.
- Swagger is at `/docs` when `NODE_ENV` is not `production`.
- `/api/health` = process up. `/api/ready` = can talk to Postgres and Redis (does not check migrations).
- Tests exist but aren't the focus: `npm --workspace apps/frontend run test` and `npm --workspace apps/server run test`.
