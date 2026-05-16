#!/usr/bin/env bash
# Run on EC2 from repo root after apps/server/.env and apps/frontend/.env exist.
# See deploy/DEPLOY.md

set -euo pipefail

cd "$(dirname "$0")/.."

if [ ! -f apps/server/.env ]; then
  echo "Create apps/server/.env first (cp apps/server/.env.example)"
  exit 1
fi

if [ ! -f apps/frontend/.env ]; then
  echo "Create apps/frontend/.env first (cp apps/frontend/.env.example)"
  exit 1
fi

if ! grep -q '^VITE_API_URL=.' apps/frontend/.env; then
  echo "Set VITE_API_URL=http://YOUR_EC2_IP:3001 in apps/frontend/.env before running this script."
  exit 1
fi

public_ip() {
  curl -sf --max-time 1 http://169.254.169.254/latest/meta-data/public-ipv4 2>/dev/null \
    || hostname -I | awk '{print $1}'
}

echo "==> Postgres + Redis"
if docker compose version >/dev/null 2>&1; then
  COMPOSE="docker compose"
elif sudo docker compose version >/dev/null 2>&1; then
  COMPOSE="sudo docker compose"
elif command -v docker-compose >/dev/null 2>&1; then
  COMPOSE="docker-compose"
else
  echo "Docker Compose not found. Install the compose plugin (see deploy/DEPLOY.md)."
  exit 1
fi
$COMPOSE up -d

echo "==> Wait for Postgres"
for _ in $(seq 1 30); do
  if $COMPOSE exec -T postgres pg_isready -U postgres >/dev/null 2>&1; then
    break
  fi
  sleep 2
done

echo "==> Install + build"
npm install
npm run build

echo "==> Migrate"
npm --workspace apps/server run db:migrate

echo "==> Start API on port 3001"
pkill -f "apps/server/dist/main.js" 2>/dev/null || true
pkill -f "node dist/main.js" 2>/dev/null || true
(
  cd apps/server
  nohup npm run start:prod > /tmp/trial-issues-api.log 2>&1 &
)

echo "==> Serve frontend on port 80"
pkill -f "vite preview" 2>/dev/null || true
sudo nohup npm --workspace apps/frontend run preview -- --host 0.0.0.0 --port 80 \
  > /tmp/trial-issues-web.log 2>&1 &

sleep 3
IP="$(public_ip)"
echo ""
echo "Done."
echo "  App:  http://${IP}/"
echo "  API:  http://${IP}:3001/api/health"
echo "  Logs: tail -f /tmp/trial-issues-api.log /tmp/trial-issues-web.log"
