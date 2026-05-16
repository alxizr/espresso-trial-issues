# Architecture

## Why these pieces

**Postgres + Drizzle**  
Issues are relational data (filter, sort, counts). Drizzle keeps schema and queries in TypeScript without tying you to Supabase or AWS. I first pointed `DATABASE_URL` at Supabase Postgres; the free tier was noticeably slow, so the app defaults to Postgres in Docker (or on the demo EC2 instance).

**Redis + BullMQ**  
CSV import runs in the background so the upload request returns quickly. I tried Upstash on the free tier; connections were flaky and jobs failed often. Redis next to the app fixed that for this project.

**Supabase**  
Auth and a storage bucket for uploaded CSVs. I did not use Supabase as the system of record for issues. In a bigger AWS deployment you'd likely swap to Cognito + S3; the Drizzle layer would stay similar.

**NestJS**  
Controllers, guards, modules, and DTO validation without inventing folder structure from scratch.

**React + Vite**  
Forms and tables; fast dev and a simple static build.

**TanStack Query**  
Server state: issues list, dashboard, mutations, import polling.

**Zustand**  
Small client-only state: auth mirror, import UI flags. Not for API data.

**URL search params**  
Issue list filters, sort, and page live in the URL.

## Request paths (typical)

**Login**  
`LoginPage` → Supabase → token in Zustand → protected routes.

**API call**  
Axios adds bearer token → `JwtAuthGuard` validates with Supabase → controller → Drizzle → Postgres.

**Import CSV**  
Upload → API stores file in Supabase Storage → BullMQ job → worker reads CSV → valid rows inserted → frontend polls job status.

## Backend layout

| Area | Path |
|------|------|
| Bootstrap, CORS, Swagger | `apps/server/src/main.ts` |
| Modules | `apps/server/src/app.module.ts` |
| Env validation | `apps/server/src/config/env.validation.ts` |
| Schema | `apps/server/src/db/schema.ts` |
| Migrations | `apps/server/src/db/migrations/` |
| Auth guard | `apps/server/src/common/guards/jwt-auth.guard.ts` |
| Issues CRUD | `apps/server/src/issues/` |
| Dashboard | `apps/server/src/dashboard/` |
| Import queue | `apps/server/src/import/` |
| Health | `apps/server/src/health/` |

Global behavior: validation pipe (whitelist + transform), rate limit guard, Supabase auth guard (`@Public()` on health/ready), HTTP exception filter, Pino logging, Helmet + compression.

## Frontend layout

| Area | Path |
|------|------|
| Routes | `apps/frontend/src/router.tsx` |
| Providers + auth bootstrap | `apps/frontend/src/App.tsx` |
| API helpers | `apps/frontend/src/lib/api.ts`, `axios.ts` |
| Auth store | `apps/frontend/src/store/auth.store.ts` |
| Issues UI | `apps/frontend/src/components/issues/` |
| Import UI | `apps/frontend/src/components/import/` |
| Pages | `apps/frontend/src/pages/` |

## Database

Single table `issues`:

- `id` (serial)
- `title`, `description`, `site`
- `severity`: `minor` | `major` | `critical`
- `status`: `open` | `in_progress` | `resolved` (default `open`)
- `created_at`, `updated_at`

Defined in `apps/server/src/db/schema.ts`.

## Validation layers

1. Frontend: Zod + React Hook Form  
2. API: `CreateIssueDto`, `UpdateIssueDto`, `IssueQueryDto`  
3. CSV rows: shared Zod-style rules; errors collected per row in the import job

## Errors and logging

- 400 for bad input, 401 for auth, 404 for missing issues
- JSON error shape from the global filter
- Frontend: form errors, retry banners, toasts

For a real production app you'd add request IDs, centralized logs/metrics, and alerts on failed imports and dependency outages. Right now it's enough for the assignment.
