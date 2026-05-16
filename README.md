# Espresso AI Issue Log

Espresso AI Issue Log is a full-stack clinical trial issue tracking application. It is built as an npm workspace/Turborepo monorepo with a React frontend, a NestJS API, shared UI primitives, and shared domain types.

The application is focused on authenticated issue management: users can create, review, filter, sort, resolve, delete, import, and monitor clinical trial site issues.

## Project Structure

- `apps/frontend` - React 19 + Vite application with client-side routing.
- `apps/server` - NestJS API with Supabase auth, Drizzle ORM, PostgreSQL, Redis, and BullMQ.
- `packages/ui` - Shared UI component library used by the frontend.
- `packages/types` - Shared TypeScript and Zod domain types.

## Features

### Authentication

- Supabase email/password authentication.
- Protected application routes.
- Auth initialization state so protected pages do not flash or redirect too early.
- Stale API session handling: `401` responses clear local auth and redirect users back to login.
- Login redirects users back to the originally requested URL, including search params and hash.

### Issue Management

- Create issues from a side sheet form.
- Edit existing issues from each table row.
- The same issue drawer/form component is intentionally reused for both create and edit flows to avoid duplicating validation, layout, and submit behavior.
- Resolve open or in-progress issues from the row actions.
- Delete issues with an acknowledgement modal before the destructive action runs.
- Row actions are ordered as delete, edit, resolve.
- Explicit issue IDs and row numbers are shown in the issue table.
- Form validation is handled by Zod on the frontend and DTO validation on the backend.
- Severity selection uses accessible, dark-mode-friendly visual buttons.

### Search, Filtering, Sorting, And Pagination

- Debounced text search across issue title and description.
- Multi-select status filters: `open`, `in_progress`, `resolved`.
- Multi-select severity filters: `minor`, `major`, `critical`.
- Server-side pagination with a fixed page size in the frontend.
- Server-side sorting by supported issue columns.
- URL-driven filter state so filtered issue views can be shared or restored.
- Invalid URL params are sanitized before requests are sent.

### Dashboard

- Dashboard summary cards for issue counts by status.
- Dashboard summary cards for issue counts by severity.
- Total issue count.
- Automatic refresh interval.
- Manual refresh action.
- Issue mutations and CSV imports invalidate dashboard data so counts stay fresh.

### CSV Import

- CSV upload from the issue page.
- Asynchronous import processing with Redis and BullMQ.
- Supabase Storage is used as temporary upload storage.
- Import progress polling in the frontend.
- Processed, total, failed row counts, and row-level validation errors are displayed.
- Completed and failed import summaries remain visible until dismissed.
- Uploads are guarded to prevent duplicate active imports.
- Invalid CSV rows are skipped and reported instead of crashing the whole import.

### User Experience

- Dark mode support through the shared UI/theme layer.
- Toast notifications for successful and failed operations.
- Pointer cursor styling for interactive buttons, icons, labels, links, and trigger controls.
- Visible error and retry states for issue and dashboard requests.
- Disabled and pending states for destructive or in-flight actions.

## Frontend Architecture

The frontend lives in `apps/frontend`.

Primary libraries:

- React 19
- Vite
- React Router
- TanStack Query
- TanStack Table
- Zustand
- React Hook Form
- Zod
- Supabase JS
- Tailwind CSS through the shared UI package

Why this frontend stack:

- **React + Vite**: React is a good fit for a form-and-table-heavy UI, and Vite keeps the assignment fast to develop and easy to build as static assets. If this grew, React still scales well with route-level code splitting and a mature ecosystem.
- **React Router**: the app has a small number of client-side pages and needs protected routes, redirects, and URL-driven filter state.
- **TanStack Query**: issue lists, dashboard counts, mutations, and import status are server state. React Query handles caching, loading/error states, polling, and invalidation without pushing API data into global client state.
- **TanStack Table**: the issues table needs typed columns, server-side sorting, row rendering, and room to grow without hand-rolling table state.
- **Zustand**: used only for small client state that is not server data, such as auth/session mirrors and active import UI state. This keeps global state lightweight.
- **React Hook Form + Zod**: gives fast form handling with schema validation that can share concepts with backend validation.
- **Shared UI/Tailwind**: keeps the UI consistent while avoiding a large design-system investment for a time-boxed assignment.

State management is intentionally split:

- TanStack Query owns server state such as issue lists, dashboard counts, import status, and issue mutations.
- Zustand owns small client state such as the current Supabase session and active import UI state.
- URL search params own issue list filter/sort/page state.

Important frontend paths:

- `apps/frontend/src/router.tsx` - Route definitions and protected app layout.
- `apps/frontend/src/App.tsx` - App providers and Supabase auth bootstrap.
- `apps/frontend/src/lib/api.ts` - API client wrappers.
- `apps/frontend/src/lib/axios.ts` - Axios instance with auth token and `401` handling.
- `apps/frontend/src/lib/query-client.ts` - TanStack Query defaults.
- `apps/frontend/src/store/auth.store.ts` - Auth/session state.
- `apps/frontend/src/store/app.store.ts` - Import UI state.
- `apps/frontend/src/pages/IssuesPage.tsx` - Issue list page.
- `apps/frontend/src/pages/DashboardPage.tsx` - Dashboard page.
- `apps/frontend/src/components/issues` - Issue table, filters, forms, sheets, badges, and actions.
- `apps/frontend/src/components/import` - CSV upload and import progress UI.

## Backend Architecture

The backend lives in `apps/server`.

Primary libraries:

- NestJS
- Drizzle ORM
- PostgreSQL
- Supabase JS
- BullMQ
- Redis
- class-validator/class-transformer
- Joi env validation
- Pino logging
- Helmet and compression

Why this backend stack:

- **NestJS**: the project needs validation, guards, controllers, services, modules, and a clear API boundary. Nest gives structure quickly without inventing an architecture from scratch.
- **PostgreSQL**: issues are relational records with filtering, sorting, counts, and future reporting needs. Postgres is reliable for the assignment and would remain a strong production choice.
- **Drizzle ORM**: keeps the schema and queries in TypeScript while staying close to SQL. It is lighter than heavier ORMs and works well when the data model is simple but should remain explicit.
- **Supabase Auth/Storage**: chosen for speed and end-to-end functionality. Supabase Auth avoids building auth from scratch, and Supabase Storage gives a simple place for temporary CSV uploads. In a fully AWS-native version, these could be replaced by Cognito and S3.
- **BullMQ + Redis**: CSV import is background work. BullMQ keeps upload requests quick, supports progress polling, and gives a path to retries or larger imports later.
- **class-validator/class-transformer + Joi**: DTO validation protects the API boundary, while Joi validates required environment variables at startup.

The API uses:

- Global `ValidationPipe` with whitelisting and transformation.
- Global throttling guard.
- Global Supabase auth guard, with `@Public()` for public routes.
- Global HTTP exception filter for consistent error responses.
- Swagger docs in non-production environments.

Important backend paths:

- `apps/server/src/main.ts` - Nest bootstrap, validation, CORS, Swagger, security middleware.
- `apps/server/src/app.module.ts` - Root module wiring.
- `apps/server/src/config/env.validation.ts` - Environment validation.
- `apps/server/src/db/schema.ts` - Drizzle database schema.
- `apps/server/src/database/database.module.ts` - Global Drizzle provider.
- `apps/server/src/auth` - Supabase service and auth module.
- `apps/server/src/common/guards/jwt-auth.guard.ts` - Supabase token validation guard.
- `apps/server/src/issues` - Issue CRUD, list filtering, sorting, and pagination.
- `apps/server/src/dashboard` - Dashboard aggregate counts.
- `apps/server/src/import` - CSV upload, queueing, import processor, and status polling.
- `apps/server/src/health/health.controller.ts` - `health` and dependency readiness routes.

## API Surface

All API routes are served under the `/api` global prefix.

Public routes:

- `GET /api/health` - Basic process liveness.
- `GET /api/ready` - Dependency readiness for PostgreSQL and Redis.

Authenticated routes:

- `GET /api/issues` - List issues with search, filters, sorting, and pagination.
- `POST /api/issues` - Create an issue.
- `GET /api/issues/:id` - Fetch a single issue.
- `PATCH /api/issues/:id` - Update an issue.
- `PATCH /api/issues/:id/resolve` - Mark an issue as resolved.
- `DELETE /api/issues/:id` - Delete an issue and return `204 No Content`.
- `GET /api/dashboard` - Get aggregate dashboard counts.
- `POST /api/issues/import` - Upload a CSV and enqueue import processing.
- `GET /api/issues/import/:jobId` - Poll import status.

## User Flows

Short versions of the main application flows:

- **Register**: `RegisterPage` -> Supabase Auth -> React Router redirect.
- **Login**: `LoginPage` -> Supabase Auth -> Zustand auth state -> protected route.
- **Protected API request**: Axios bearer token -> HTTP -> NestJS `JwtAuthGuard` -> Supabase Auth token check -> controller.
- **Dashboard**: `DashboardPage` -> React Query -> `GET /api/dashboard` -> NestJS -> Drizzle -> PostgreSQL.
- **Browse issues**: `IssuesPage` + `IssueFilters` + `IssuesDataTable` -> React Query -> `GET /api/issues` -> NestJS -> Drizzle -> PostgreSQL.
- **Create issue**: `IssueSheet` + `IssueForm` -> `POST /api/issues` -> NestJS DTO validation -> Drizzle insert -> PostgreSQL -> React Query invalidation.
- **Edit issue**: `IssueActions` + `IssueSheet` + `IssueForm` -> `PATCH /api/issues/:id` -> NestJS DTO validation -> Drizzle update -> PostgreSQL.
- **Resolve issue**: `IssueActions` -> `PATCH /api/issues/:id/resolve` -> NestJS -> Drizzle update -> PostgreSQL.
- **Delete issue**: `IssueActions` + `DeleteIssueDialog` -> `DELETE /api/issues/:id` -> NestJS -> Drizzle delete -> PostgreSQL.
- **Import CSV**: `ImportButton` -> `POST /api/issues/import` -> NestJS + Multer -> Supabase Storage -> BullMQ -> Redis -> `ImportProcessor` -> Drizzle batch inserts -> PostgreSQL -> `ImportProgress` polling.
- **Refresh/retry**: page refresh buttons -> React Query `refetch` -> HTTP -> NestJS -> PostgreSQL.
- **Health checks**: `GET /api/health` and `GET /api/ready` -> NestJS -> PostgreSQL and Redis readiness checks.

## Database Schema

The backend stores issues in a single PostgreSQL table:

- `issues`
  - `id` - serial primary key.
  - `title` - `varchar(255)`, required.
  - `description` - `text`, required.
  - `site` - `varchar(100)`, required, defaults to an empty string.
  - `severity` - enum: `minor`, `major`, `critical`.
  - `status` - enum: `open`, `in_progress`, `resolved`, defaults to `open`.
  - `created_at` - timestamp with timezone, defaults to `now()`.
  - `updated_at` - timestamp with timezone, defaults to `now()`.

The schema is defined in `apps/server/src/db/schema.ts`; migrations are generated under `apps/server/src/db/migrations`.

## Validation

Validation happens at multiple layers:

- Frontend forms use Zod schemas and React Hook Form.
- `CreateIssueDto` validates required create payload fields.
- `UpdateIssueDto` rejects invalid and `null` update values before they reach the database.
- `IssueQueryDto` validates search, multi-status filters, multi-severity filters, sort fields, sort order, page, and limit.
- CSV rows are parsed against the shared issue schema and row errors are reported in import progress.

## Local Development

### Prerequisites

- Node.js `>=20`
- npm `11.12.1` or compatible
- Docker Desktop or another Docker Compose runtime
- Supabase project credentials

### Setup

1. Install dependencies.

```bash
npm install
```

2. Copy environment files.

```bash
cp apps/frontend/.env.example apps/frontend/.env
cp apps/server/.env.example apps/server/.env
```

3. Fill in Supabase values.

Frontend:

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_URL=http://localhost:3001
```

Backend:

```bash
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_STORAGE_BUCKET=csv-uploads
```

4. Start local infrastructure.

```bash
docker compose up -d
```

This starts PostgreSQL on `localhost:5432` and Redis on `localhost:6379`.

For local development, set `DATABASE_URL` and `REDIS_URL` in `apps/server/.env` to the Docker values shown in `apps/server/.env.example`. Supabase env vars are still required for auth and CSV storage.

5. Run database migrations.

```bash
npm --workspace apps/server run db:migrate
```

Local Docker Postgres starts empty. This step creates the `issues` table and must be run on first setup, after recreating Docker volumes, or when switching `DATABASE_URL` from Supabase Postgres to local Postgres. Without it, authenticated API routes such as `GET /api/issues` can return `500` even though `GET /api/ready` still reports the database as reachable.

Optional sample data:

```bash
npm --workspace apps/server run db:seed
```

6. Start the app.

```bash
npm run dev
```

The frontend runs through Vite and the backend runs through Nest watch mode.

## Scripts

Root scripts:

- `npm run dev` - Run all workspace dev tasks through Turborepo.
- `npm run build` - Build all workspaces through Turborepo.
- `npm run lint` - Run workspace lint tasks.
- `npm run format` - Run workspace format tasks.
- `npm run typecheck` - Run workspace type checks.

Frontend scripts:

- `npm --workspace apps/frontend run dev`
- `npm --workspace apps/frontend run build`
- `npm --workspace apps/frontend run lint`
- `npm --workspace apps/frontend run typecheck`
- `npm --workspace apps/frontend run test`

Backend scripts:

- `npm --workspace apps/server run dev`
- `npm --workspace apps/server run build`
- `npm --workspace apps/server run test`
- `npm --workspace apps/server run test:e2e`
- `npm --workspace apps/server run db:generate`
- `npm --workspace apps/server run db:migrate`
- `npm --workspace apps/server run db:studio`
- `npm --workspace apps/server run db:seed`

## CSV Import Format

CSV files should include columns that match the issue create payload:

- `title` - required.
- `description` - required.
- `site` - optional.
- `severity` - required: `minor`, `major`, or `critical`.
- `status` - optional: `open`, `in_progress`, or `resolved`.
- `createdAt` - required date value used as the issue creation timestamp.

Invalid rows are skipped and surfaced in the import progress UI.

## AWS Deployment Plan

The application is not currently deployed. Deployment can be added later with a practical, low-cost AWS setup for the assignment, while keeping a clear path to a more production-grade AWS-native architecture. Not every AWS service listed here is free-tier eligible, so the exact setup should be chosen based on current AWS pricing and account eligibility.

### Recommended AWS Shape

- **Frontend**: build `apps/frontend` with Vite and host the static files on S3 behind CloudFront. S3/CloudFront is low-cost, but usage should still be checked against the current AWS free-tier terms.
- **Backend API**: deploy `apps/server` as a Node process on Elastic Beanstalk or a small EC2 instance. A small EC2 instance is usually the simplest free-tier-friendly option.
- **Database**: use Amazon RDS for PostgreSQL if the account is eligible for the RDS free tier. Otherwise, use a small self-managed Postgres instance on EC2 for lower cost during the assignment.
- **Redis / queue**: ElastiCache Redis is the production-friendly AWS option, but it is not generally the best free-tier choice. For strict free-tier constraints, use a small EC2-hosted Redis instance or temporarily simplify CSV imports to run synchronously.
- **Object storage**: the current implementation uses Supabase Storage for temporary CSV uploads. An AWS-native version would use S3 presigned uploads or direct backend upload to S3.
- **Authentication**: the current implementation uses Supabase Auth. An AWS-native version could use Amazon Cognito, but Supabase Auth is kept here because it is fast to set up and keeps the assignment implementation focused.
- **Monitoring and logs**: send API logs to CloudWatch, monitor `/api/health` and `/api/ready`, and add alerts for failed imports, repeated API errors, or unavailable database/Redis dependencies.

### Deployment Steps

1. Build and upload the frontend.

```bash
npm --workspace apps/frontend run build
aws s3 sync apps/frontend/dist s3://<frontend-bucket-name> --delete
```

2. Configure CloudFront.

- Point CloudFront at the S3 bucket.
- Configure SPA fallback so unknown routes serve `index.html`.
- Set `VITE_API_URL` at build time to the deployed API URL.

3. Provision backend infrastructure.

- Create an RDS PostgreSQL database.
- Create Redis if keeping BullMQ-based async imports.
- Configure security groups so the API can reach Postgres and Redis.

4. Deploy the NestJS API.

- Set environment variables from `apps/server/.env.example`.
- Run migrations before or during deployment:

```bash
npm --workspace apps/server run db:migrate
```

- Start the API with:

```bash
npm --workspace apps/server run start:prod
```

5. Configure runtime environment.

Required API values:

- `DATABASE_URL`
- `REDIS_URL`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_STORAGE_BUCKET`
- `CORS_ORIGIN`
- `NODE_ENV=production`

Required frontend build values:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_API_URL`

6. Add basic operations coverage.

- Stream API logs to CloudWatch Logs.
- Track request failures, import failures, and dependency readiness checks.
- Add alarms for repeated `5xx` responses, failed imports, or unhealthy `/api/ready` checks.

### Deployment Best Practices

- Keep secrets in AWS Systems Manager Parameter Store or Secrets Manager, not in source control.
- Run database migrations as a controlled deployment step.
- Use HTTPS for both CloudFront and the API.
- Restrict CORS to the deployed frontend origin.
- Monitor `/api/health` for process liveness and `/api/ready` for dependency readiness.
- Add structured request IDs so frontend errors, API logs, and backend dependency failures can be traced together.
- Map database, storage, and queue failures to stable application error responses instead of leaking infrastructure details.
- Add CI/CD later to run build, lint, and tests before deployment.

### Production Trade-Offs

For the assignment, Supabase Auth and Storage keep the project simple and working end-to-end. If this became a larger AWS-native product, the main production changes would be:

- Replace Supabase Auth with Cognito or a dedicated identity provider.
- Replace Supabase Storage with S3.
- Add tenant/user ownership to issues.
- Add database indexes for filter/sort/search-heavy workflows.
- Add structured request IDs, CloudWatch logs, metrics, dashboards, and alerts.
- Add clearer operational error handling for database, storage, Redis, and queue failures.
- Move Redis to managed ElastiCache or another managed Redis-compatible service.

## Operational Notes

- PostgreSQL and Redis are required for local backend development.
- Supabase credentials are required for authentication and CSV storage.
- The API exposes Swagger docs outside production at `/docs`.
- `GET /api/health` is a lightweight liveness endpoint.
- `GET /api/ready` checks database and Redis connectivity only; it does not verify that migrations have been applied.
- Frontend production builds may warn about large chunks; code splitting is a future optimization.

## Error Handling And Logging

The current implementation includes assignment-level error handling: backend DTO validation returns `400` responses for bad input, the API normalizes exceptions into JSON responses, auth failures return `401`, missing resources return `404`, and the frontend shows form validation messages, retry banners, and toast notifications for failed operations.

For production, I would add stronger observability and error mapping: structured logs with request correlation IDs, CloudWatch logs and metrics, clearer database/storage/queue error responses, alerts for failed imports or API dependency issues, and stable application error codes that the frontend can render consistently.

## Current Test Status

The repository has frontend Vitest and backend Jest wiring. Test coverage is intentionally not the main focus of the current cleanup work, but the app-specific commands are available:

```bash
npm --workspace apps/frontend run test
npm --workspace apps/server run test
```
