# API

All routes are under the `/api` prefix.

## Public

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/health` | Process liveness |
| GET | `/api/ready` | Postgres + Redis reachable |

## Authenticated

Bearer token = Supabase access token from the logged-in user.

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/issues` | List (search, filters, sort, page) |
| POST | `/api/issues` | Create |
| GET | `/api/issues/:id` | Get one |
| PATCH | `/api/issues/:id` | Update |
| PATCH | `/api/issues/:id/resolve` | Mark resolved |
| DELETE | `/api/issues/:id` | Delete (204) |
| GET | `/api/dashboard` | Aggregate counts |
| POST | `/api/issues/import` | Upload CSV, enqueue job |
| GET | `/api/issues/import/:jobId` | Import job status |

Non-production: OpenAPI/Swagger at `/docs` on the API host.
