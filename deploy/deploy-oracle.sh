#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/var/www/dreamcgi-web"

echo "==> Installing dependencies & building Dream CGI..."
cd "$APP_DIR"
pnpm install --frozen-lockfile || pnpm install
pnpm build

echo "==> Installing systemd service & Nginx config..."
sudo cp "$APP_DIR/deploy/dreamcgi.service" /etc/systemd/system/dreamcgi.service
sudo cp "$APP_DIR/deploy/nginx-dreamcgi.conf" /etc/nginx/sites-available/dreamcgi.conf
sudo ln -sf /etc/nginx/sites-available/dreamcgi.conf /etc/nginx/sites-enabled/dreamcgi.conf

sudo systemctl daemon-reload
sudo systemctl enable dreamcgi
sudo systemctl restart dreamcgi
sudo nginx -t && sudo systemctl reload nginx

echo "==> Deployed! Verify local health:"
curl -sS http://127.0.0.1:4000/api/health
echo ""
