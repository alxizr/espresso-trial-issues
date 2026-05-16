# Espresso AI Issue Log

Clinical trial issue tracker: sign in, manage issues (CRUD, filters, dashboard), import rows from CSV. Monorepo with React frontend, NestJS API, Postgres, Redis, Supabase for auth and file uploads.

**Live demo:** http://13.61.9.85/  
**API health:** http://13.61.9.85:3001/api/health

## Quick start (local)

You need Node 20+, Docker, and Supabase keys in `.env` files (see `.env.example` in each app).

```bash
npm install
cp apps/server/.env.example apps/server/.env
cp apps/frontend/.env.example apps/frontend/.env
# fill in Supabase values, then:
docker compose up -d
npm --workspace apps/server run db:migrate
npm run dev
```

Frontend: http://localhost:5173 · API: http://localhost:3001 · Swagger (dev): http://localhost:3001/docs

Sample data: create an issue in the UI or upload `issues.csv` from the repo root.

Full setup, env vars, and scripts: **[docs/local-setup.md](docs/local-setup.md)**

## What's in the repo

| Path | What |
|------|------|
| `apps/frontend` | React + Vite UI |
| `apps/server` | NestJS API, Drizzle, imports |
| `packages/ui` | Shared components |
| `packages/types` | Shared types / Zod |
| `deploy/` | EC2 deploy script + runbook |

## How it's built (short version)

- **Postgres + Drizzle** for issues. I wanted a normal Postgres database and an ORM that isn't locked to one host. Started with Supabase Postgres on the free tier; it was too slow, so local/Docker Postgres is the default.
- **Redis + BullMQ** for async CSV imports. Tried Upstash free tier; it kept dropping connections, so Redis runs next to the app (Docker locally, same on the demo EC2).
- **Supabase** for email/password auth and temporary CSV storage in object storage, not for the main database.
- **Demo hosting:** one small EC2 box, same idea as local dev. Not production-grade. Details in **[docs/deployment.md](docs/deployment.md)**.

## More docs

- **[docs/local-setup.md](docs/local-setup.md)** — prerequisites, env, migrations, CSV format, npm scripts
- **[docs/features.md](docs/features.md)** — what the app actually does
- **[docs/api.md](docs/api.md)** — HTTP routes
- **[docs/architecture.md](docs/architecture.md)** — stack choices, request flows, schema, where to look in the code
- **[docs/deployment.md](docs/deployment.md)** — live demo setup and limitations
- **[deploy/DEPLOY.md](deploy/DEPLOY.md)** — step-by-step EC2 commands
