# Dream CGI (`www.dreamcgi.com`)

Morphic-inspired AI Filmmaking Academy, Digital PDF Playbook Store, and Google Flow Prompt Vault built with **React 19 + Vite + TypeScript + Tailwind CSS + Motion + Express + Razorpay**.

## Features

- **Morphic-Inspired Obsidian Cinema UI**: Deep `#09090B` studio canvas, handwritten director script accents (`Caveat`), glassmorphic controls, interactive **Flow Canvas / Prompt Lab / Scene Compose** studio preview, and smooth scroll choreography.
- **Interactive Google Flow Prompt Vault**: Modular camera-blocked prompts engineered for Google Flow & Veo with locked/unlocked views, instant one-click copy, and lens/lighting director notes.
- **Downloadable PDF Playbooks & Courses**: Real server-generated PDF 1.4 downloads protected by HMAC-signed tokens.
- **Razorpay Checkout Integration**: Server-authoritative INR pricing, coupon support (`DREAM20` / `FLOW10`), Razorpay Order creation, HMAC-SHA256 signature verification, payment capture check, and webhook handler (`/api/razorpay/webhook`). Includes a safe Preview Mode when Razorpay keys are not yet configured.

## Local Development

```bash
cp .env.example .env
pnpm install
pnpm build
pnpm start
```

For hot-reloading client + API simultaneously:
```bash
pnpm dev        # API on :4000
pnpm dev:client # Vite on :5173 (proxies /api -> :4000)
```

## Deploying to Oracle Cloud (`www.dreamcgi.com`)

1. Point DNS `A` records for `dreamcgi.com` and `www.dreamcgi.com` to your Oracle VM public IP (`161.118.190.96`).
2. Ensure VCN Security List & VM firewall (`iptables`/`ufw`) allow TCP ports `80` and `443`.
3. Clone on your Oracle VM into `/var/www/dreamcgi-web`, add your live `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` in `.env`, and run:
   ```bash
   bash deploy/deploy-oracle.sh
   sudo certbot --nginx -d dreamcgi.com -d www.dreamcgi.com
   ```
