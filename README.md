# Crude Oil Alert Agent

Agentic web console and Vercel-ready backend that surfaces high-intensity crude oil headlines and pushes actionable alerts into a Telegram group.

## Features

- Scores crude oil headlines for intensity using keyword and price-action heuristics
- Preview mode to inspect upcoming alerts without touching Telegram
- One-click dispatch to Telegram, including optional forum thread targeting
- Hourly autonomous runs via `vercel.json` cron configuration
- Tailwind-powered operator dashboard built with Next.js App Router

## Prerequisites

- Node.js 18+
- Telegram bot token with permission to post in your target group
- News API key (compatible with [newsapi.org](https://newsapi.org))

## Setup

1. Install dependencies and copy the environment template:

   ```bash
   cd app
   npm install
   cp .env.example .env.local
   ```

2. Populate `.env.local`:

   ```ini
   NEWS_API_KEY=...
   TELEGRAM_BOT_TOKEN=...
   TELEGRAM_CHAT_ID=...
   TELEGRAM_THREAD_ID=... # optional
   ```

   - `TELEGRAM_CHAT_ID` can be retrieved by adding your bot to the group and calling the Telegram `getUpdates` API.
   - `TELEGRAM_THREAD_ID` is only required for topic-enabled supergroups.

3. Launch the console locally:

   ```bash
   npm run dev
   ```

4. Use the dashboard at `http://localhost:3000` to dry-run or dispatch alerts.

## Deploying to Vercel

The project root for deployment is the `app/` directory. After setting the same environment variables inside Vercel, deploy with:

```bash
cd app
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-c971ad4d
```

`vercel.json` configures an hourly cron hitting `/api/dispatch`. Remove or adjust the schedule if you prefer manual operation.

## API Endpoint

- `POST /api/dispatch`
  - Body: `{ "limit": number (1-10), "dryRun": boolean }`
  - Returns article metadata, message previews in dry-run, and Telegram dispatch status on live runs.

## Testing & Linting

```bash
npm run lint
npm run build
```

Both commands should succeed before shipping changes.

## Project Layout

```
.
├── README.md                # Project-level guide
└── app/                     # Next.js application root
    ├── src/app/api/dispatch # Telegram dispatcher API route
    ├── src/components       # Client UI components
    ├── src/lib              # News scoring and Telegram helpers
    └── vercel.json          # Hourly cron configuration
```
