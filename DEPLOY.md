# Deployment Guide — Hourlyplace

Target: **VPS** (Ubuntu 22.04+) · **PM2** · **Nginx** · **No Docker**

---

## 1. Server Prerequisites

```bash
# Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
sudo apt-get install -y nodejs

# pnpm (required)
corepack enable && corepack prepare pnpm@latest --activate
# OR
npm install -g pnpm

# PostgreSQL
sudo apt-get install -y postgresql postgresql-contrib

# Nginx
sudo apt-get install -y nginx
```

## 2. Database Setup

```bash
sudo -u postgres psql
```

```sql
CREATE DATABASE hourlyplace;
CREATE USER hourlyplace_user WITH ENCRYPTED PASSWORD 'your_strong_password';
GRANT ALL PRIVILEGES ON DATABASE hourlyplace TO hourlyplace_user;
\c hourlyplace
GRANT ALL ON SCHEMA public TO hourlyplace_user;
\q
```

## 3. Deploy the Application

```bash
# As a non-root user (e.g. deploy)
cd /var/www
git clone <your-repo-url> hourlyplace
cd hourlyplace

# Install dependencies
pnpm install

# Configure environment
cp .env.example .env
# Edit .env with production values (DB, JWT, SMTP, Cloudinary, VAPID)
nano .env
```

### .env (production)

```env
# Database
DATABASE_URL="postgresql://hourlyplace_user:your_strong_password@localhost:5432/hourlyplace?schema=public"

# Port
PORT=3000

# Mail
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="hourlyplace@gmail.com"
SMTP_PASS="your-app-password"
SMTP_FROM="Hourlyplace <hourlyplace@gmail.com>"

# JWT
JWT_SECRET="generate-a-random-64-char-string"

# Cloudinary
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"

# VAPID (generate with: npx web-push generate-vapid-keys)
NEXT_PUBLIC_VAPID_PUBLIC_KEY="your-public-key"
VAPID_PRIVATE_KEY="your-private-key"
VAPID_SUBJECT="mailto:hourlyplace@gmail.com"
```

## 4. Database Migration

```bash
# Push the schema directly (for production — migrations are applied from schema)
pnpm prisma db push

# Generate the Prisma client
pnpm prisma generate
```

> **No migration files needed.** `prisma db push` syncs your database schema directly from `prisma/schema.prisma`. This is the recommended approach for production when you manage schema changes through the single source of truth (the schema file).

## 5. Build

```bash
pnpm build
```

This generates:
- `prisma generate` (Prisma client)
- `next build` (Next.js standalone build → `.next/standalone/`)

### Standalone Output

The build produces a self-contained directory at `.next/standalone/` which includes:
- `server.js` — the production server entry point
- `.env` — copied from the project root during build
- `node_modules/` — only the production dependencies needed at runtime

**Important**: Static files (images, CSS, JS chunks) are **not** in standalone by default. Copy them:

```bash
cp -r .next/static .next/standalone/.next/static
cp -r public .next/standalone/public
```

## 6. PM2 Process Manager

```bash
# Install PM2
npm install -g pm2

# Start the app
pm2 start .next/standalone/server.js --name hourlyplace -- -p 3000

# Save the PM2 process list (auto-restart on reboot)
pm2 save
pm2 startup
```

### PM2 Commands

```bash
pm2 status               # Check status
pm2 logs hourlyplace     # View logs
pm2 restart hourlyplace  # Restart
pm2 stop hourlyplace     # Stop
pm2 delete hourlyplace   # Remove from PM2
```

## 7. Nginx Reverse Proxy

Create `/etc/nginx/sites-available/hourlyplace`:

```nginx
server {
    listen 80;
    server_name hourlyplace.com www.hourlyplace.com;

    # Redirect HTTP → HTTPS (optional, use certbot for auto-HTTPS)
    location / {
        return 301 https://$host$request_uri;
    }
}

server {
    listen 443 ssl http2;
    server_name hourlyplace.com www.hourlyplace.com;

    # SSL (use certbot to generate)
    ssl_certificate /etc/letsencrypt/live/hourlyplace.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/hourlyplace.com/privkey.pem;

    # Security headers
    add_header Strict-Transport-Security "max-age=63072000" always;
    add_header X-Content-Type-Options nosniff;
    add_header X-Frame-Options DENY;

    # Proxy to Next.js
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Increase body size for image uploads
    client_max_body_size 10M;
}
```

Enable and restart:

```bash
sudo ln -s /etc/nginx/sites-available/hourlyplace /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### SSL with Certbot

```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d hourlyplace.com -d www.hourlyplace.com
```

## 8. Update & Redeploy

```bash
cd /var/www/hourlyplace

# Pull latest code
git pull origin main

# Install any new dependencies
pnpm install

# Run migrations if schema changed
pnpm prisma db push

# Rebuild
pnpm build

# Copy static files
cp -r .next/static .next/standalone/.next/static
cp -r public .next/standalone/public

# Restart PM2
pm2 restart hourlyplace
```

## 9. Troubleshooting

| Issue | Fix |
|---|---|
| `port is already in use` | `lsof -i :3000` then `kill -9 <PID>` or change `PORT` in `.env` |
| `ECONNREFUSED` on database | Check PostgreSQL is running: `sudo systemctl status postgresql` |
| `.env not loaded` | Make sure `.env` exists in `.next/standalone/` or pass `DOTENV_CONFIG_PATH=../.env` |
| Static assets 404 | Run the `cp -r` commands from step 5 |
| Permission denied | Ensure `deploy` user owns the directory: `sudo chown -R deploy:deploy /var/www/hourlyplace` |

## 10. Architecture Overview

```
Browser
  ↓ HTTPS (443)
Nginx (reverse proxy)
  ↓ HTTP (127.0.0.1:3000)
PM2 (process manager)
  ↓
server.js (Next.js standalone)
  ↓
PostgreSQL (localhost:5432)
```

All services run on the same VPS. Static assets and image uploads go through Nginx directly when configured.
