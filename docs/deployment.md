# Deployment (demo)

**App:** http://13.61.9.85/  
**API health:** http://13.61.9.85:3001/api/health

This is a single **EC2 t3.micro** on Amazon Linux 2023. Not how I'd run production; it's the smallest thing that shows the full stack working.

## What's on the server

1. `git clone` the repo to `~/trial-issues`
2. `apps/server/.env` and `apps/frontend/.env` with production values (`CORS_ORIGIN` and `VITE_API_URL` must use the public IP **before** `npm run build`)
3. `bash deploy/manual.sh` from the repo root

That script:

- Starts **Postgres + Redis** with `docker compose` (same compose file as local)
- Runs `npm install`, `npm run build`, `db:migrate`
- API: `npm run start:prod` in the background on port **3001**
- Frontend: Vite **preview** on port **80** (built static assets, not a separate CDN)

Supabase still handles login and CSV upload storage. The database on EC2 is plain Postgres in Docker, not Supabase Postgres.

Operational commands and troubleshooting: **[deploy/DEPLOY.md](../deploy/DEPLOY.md)**

## Supabase auth for the demo URL

In the Supabase dashboard, **Authentication → URL configuration**:

- Site URL: `http://13.61.9.85`
- Redirect URLs: include `http://13.61.9.85/**` (and keep localhost entries if you still develop locally)

Without that, register/login from the public site will fail even if the app is up.

## Why not S3 / RDS / ElastiCache?

Time and cost for a trial submission. One box mirrors how I develop locally, stays in free tier, and avoids wiring CloudFront, RDS, Secrets Manager, and a pipeline. The tradeoff is no HTTPS, no redundancy, secrets in `.env` on disk, and Vite preview instead of a proper static host.

## Disclaimer

Demo only. HTTP, no backups, no autoscaling, everything on one small instance. Don't put sensitive production data here.

## If this were production

- Frontend on S3 + CloudFront (HTTPS via ACM)
- API on ECS/Beanstalk/Lambda behind an ALB
- RDS for Postgres, ElastiCache for Redis
- Secrets in Secrets Manager, deploy via CI/CD
- CloudWatch logs and alarms
- Optional: Cognito + S3 instead of Supabase
