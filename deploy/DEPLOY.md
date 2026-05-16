# Deploy to AWS EC2 (t3.micro demo)

Manual deploy: copy the repo, configure `.env`, run one script. HTTP only (no domain / SSL).

## 1. Launch EC2

- **Amazon Linux 2023** or **Ubuntu 24.04**, **t3.micro**
- Security group: **22** (SSH, your IP), **80** (HTTP), **3001** (API)
- Install on the instance (once) — **Amazon Linux**:

```bash
sudo dnf update -y
sudo dnf install -y docker git
sudo systemctl enable --now docker
sudo usermod -aG ec2-user docker
# Log out and back in so docker group applies

sudo dnf remove -y nodejs npm 2>/dev/null || true
curl -fsSL https://rpm.nodesource.com/setup_24.x | sudo bash -
sudo dnf install -y nodejs
```

## 2. Copy project

```bash
# From your laptop (or git clone on the server)
scp -i key.pem -r . ubuntu@EC2_IP:~/trial-issues
```

## 3. Environment files

```bash
cd ~/trial-issues
cp apps/server/.env.example apps/server/.env
cp apps/frontend/.env.example apps/frontend/.env
```

Edit **`apps/server/.env`** (replace `EC2_IP` with your public IP):

```env
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/trial_issues
REDIS_URL=redis://127.0.0.1:6379
API_PORT=3001
NODE_ENV=production
CORS_ORIGIN=http://EC2_IP
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_STORAGE_BUCKET=csv-uploads
```

Edit **`apps/frontend/.env`** (set `VITE_API_URL` **before** build):

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_URL=http://EC2_IP:3001
```

## 4. Supabase

Dashboard → **Authentication → URL configuration**:

- Site URL: `http://EC2_IP`
- Redirect URLs: `http://EC2_IP/**`

Ensure storage bucket `csv-uploads` exists (or match `SUPABASE_STORAGE_BUCKET`).

## 5. Run

```bash
bash deploy/manual.sh
```

This runs `docker compose up -d`, `npm install`, `npm run build`, migrations, starts the API (`:3001`) and frontend preview (`:80`).

- App: `http://EC2_IP/`
- API health: `http://EC2_IP:3001/api/health`

## 6. Tear down

Terminate the EC2 instance and release any Elastic IP. Optional: pause/delete Supabase project.

## Troubleshooting

```bash
tail -f /tmp/trial-issues-api.log /tmp/trial-issues-web.log
docker compose ps
docker compose logs postgres redis
```

If the UI cannot reach the API: confirm `VITE_API_URL` was set before `npm run build`, then re-run `bash deploy/manual.sh`.
