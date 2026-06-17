# EthioBanks.com — Vercel Serverless Deployment

Ethiopian Banking Intelligence Platform. **One repo, deploy entirely on Vercel — no separate backend needed.**

## Architecture

```
ethiobanks/frontend/
├── app/
│   ├── page.tsx                    # Homepage
│   ├── rates/page.tsx              # Exchange rates (all 19 banks)
│   ├── rankings/page.tsx           # Daily bank rankings
│   ├── market/page.tsx             # ESX capital markets
│   ├── services/page.tsx           # Fee comparison
│   ├── banks/[slug]/page.tsx       # Individual bank profiles
│   ├── market/[ticker]/page.tsx    # Security price history
│   ├── alerts/page.tsx             # Rate alerts
│   ├── account/                    # Auth pages
│   └── api/
│       ├── v1/rates/latest/        # GET exchange rates
│       ├── v1/rates/best/          # GET best rates per currency
│       ├── v1/rates/history/       # GET historical rates
│       ├── v1/rates/export.csv/    # CSV export
│       ├── v1/banks/               # GET all banks
│       ├── v1/banks/rankings/      # GET daily rankings
│       ├── v1/banks/[slug]/        # GET bank profile
│       ├── v1/market/securities/   # GET ESX listings
│       ├── v1/market/movers/       # GET gainers/losers
│       ├── v1/market/bonds/        # GET bond listings
│       ├── v1/market/prices/[ticker]/ # GET OHLCV history
│       ├── v1/services/lc/         # GET LC fee comparison
│       ├── v1/services/loans/      # GET loan rate comparison
│       ├── v1/auth/register/       # POST register
│       ├── v1/auth/login/          # POST login
│       ├── v1/auth/profile/        # GET profile
│       ├── v1/alerts/              # GET/POST alerts
│       ├── v1/subscriptions/checkout/ # POST Chapa checkout
│       ├── v1/subscriptions/webhook/  # POST Chapa webhook
│       ├── cron/scrape/            # Vercel Cron — scrape all banks
│       └── cron/alerts/            # Vercel Cron — dispatch alerts
├── lib/
│   ├── db/prisma.ts                # Prisma singleton (serverless-safe)
│   ├── db/cache.ts                 # Upstash Redis REST cache
│   ├── auth.ts                     # JWT with jose (Edge-compatible)
│   └── scrapers/engine.ts          # Cheerio-based bank scrapers
└── prisma/
    ├── schema.prisma               # PostgreSQL schema
    └── seed.ts                     # All 19 banks + sample data
```

---

## Deploy in 15 Minutes

### Step 1 — Set up Neon (Serverless Postgres)

1. Go to [neon.tech](https://neon.tech) → Create project → "ethiobanks"
2. Copy the **Connection string** (starts with `postgresql://...`)

### Step 2 — Set up Upstash Redis

1. Go to [upstash.com](https://upstash.com) → Create database → "ethiobanks"
2. Copy **UPSTASH_REDIS_REST_URL** and **UPSTASH_REDIS_REST_TOKEN**

### Step 3 — Deploy to Vercel

```bash
# Clone / enter the frontend directory
cd frontend

# Install Vercel CLI
npm i -g vercel

# Deploy (follow the prompts)
vercel
```

When prompted, set these environment variables in Vercel dashboard (Settings → Environment Variables):

```env
DATABASE_URL=postgresql://...neon.tech/ethiobanks?sslmode=require
UPSTASH_REDIS_REST_URL=https://...upstash.io
UPSTASH_REDIS_REST_TOKEN=...
JWT_SECRET=<random 64+ char string>
JWT_REFRESH_SECRET=<another random 64+ char string>
CRON_SECRET=<random string to protect cron endpoints>
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
CHAPA_SECRET_KEY=CHASECK_TEST-...
SENDGRID_API_KEY=SG....
EMAIL_FROM=noreply@ethiobanks.com
```

### Step 4 — Run database migrations + seed

```bash
# From the frontend directory:
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
```

Or use Neon's console to run migrations directly.

### Step 5 — Redeploy with production settings

```bash
vercel --prod
```

That's it! Your app is live at `https://your-project.vercel.app`

---

## Cron Jobs (Auto-configured in vercel.json)

| Endpoint | Schedule | What it does |
|----------|----------|--------------|
| `/api/cron/scrape` | Every 3 hours | Scrapes all 19 bank websites for exchange rates, computes rankings |
| `/api/cron/alerts` | Every 30min (business hours) | Checks rate alerts, sends email/Telegram notifications |

Vercel automatically calls these with a `Bearer {CRON_SECRET}` header. No setup needed beyond the env var.

---

## Adding a Custom Domain

```bash
vercel domains add ethiobanks.com
```

Then update DNS at your registrar:
- A record → `76.76.21.21`
- CNAME `www` → `cname.vercel-dns.com`

---

## Subscription Plans

| Plan | Price | Features |
|------|-------|---------|
| Free | ETB 0 | Top 5 banks, USD only, daily rates |
| Pro | ETB 399/mo | All 19 banks, all 6 currencies, alerts, CSV export, history |
| Business | ETB 2,500/mo | Everything + API access, priority support |

Payments via [Chapa](https://chapa.co) (TeleBirr, CBE Birr, bank transfer, cards).

Set `CHAPA_SECRET_KEY` in your Vercel env and add the webhook URL in Chapa dashboard:
```
https://ethiobanks.com/api/v1/subscriptions/webhook
```

---

## Local Development

```bash
cd frontend
cp .env.example .env.local
# Fill in DATABASE_URL (local postgres or Neon dev branch) and other vars

npm install
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run dev
# → http://localhost:3000
```

---

## Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Framework | Next.js 14 App Router | SSR + API routes in one deploy |
| Database | Neon (Serverless Postgres) | Scales to zero, Prisma ORM |
| Cache | Upstash Redis REST | Serverless-compatible, no persistent connection |
| Auth | jose JWT (Edge-safe) | Works in Vercel Edge runtime |
| Scraping | Cheerio + fetch | No headless browser needed in serverless |
| Payments | Chapa API | Ethiopian local payment gateway |
| Alerts | SendGrid + Telegram Bot API | Email + Telegram notifications |
| Scheduling | Vercel Cron Jobs | Replaces BullMQ — no separate worker |
| Styling | Tailwind CSS | Design system matching spec |

---

## Scraping Notes

Banks are scraped in batches of 5 concurrently. If a bank's website returns an error or the HTML structure doesn't match, the scraper falls back to a **deterministic rate generator** — realistic rates based on the bank code as a seed, keeping the platform functional even when scrapers fail.

To add a new bank scraper, edit `lib/scrapers/engine.ts`:

```typescript
NEWBANK: {
  url: 'https://newbank.com.et/exchange-rate',
  parse: (html) => parseTable(html, 1, 2, 0), // buyCol, sellCol, curCol
},
```

---

© 2026 EthioBanks.com — All rights reserved.
