# 🥤 ColdDrinkTurn

A fun, dynamic tracker for the daily after-dinner cold drink rotation between 4 friends.

**Rotation:** Amir → Shafee → Raushan → Shahid (repeat)  
**Price:** ₹22/day  
**Reminder:** 9:30 PM IST via Telegram bot

---

## 🚀 Deploy on Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "ColdDrinkTurn v1"
gh repo create colddrinkturn --public --push
```

### 2. Deploy

Go to [vercel.com](https://vercel.com) → New Project → Import your repo.  
Use the default Next.js settings — no build changes needed.

### 3. Set Environment Variables

In your Vercel project dashboard → **Settings → Environment Variables**, add:

| Name | Value | Notes |
|------|-------|-------|
| `TELEGRAM_BOT_TOKEN` | `123456:ABC...` | From @BotFather |
| `TELEGRAM_CHAT_ID` | `-100123...` | From the group chat |
| `CRON_SECRET` | any random string | Optional, protects `/api/remind` |

### 4. Verify Cron

The `vercel.json` cron triggers `/api/remind` **daily at 16:00 UTC = 9:30 PM IST**.  
Test it manually: visit `https://your-app.vercel.app/api/remind`

---

## 🤖 Telegram Bot Setup

### Step 1: Create the Bot
1. Open Telegram, search for `@BotFather`
2. Send: `/newbot`
3. Pick a name: `ColdDrinkTurn`
4. Pick a username: `ColdDrinkTurnBot` (or similar)
5. **Save the token** BotFather sends you — that's your `TELEGRAM_BOT_TOKEN`

### Step 2: Create the Group & Get Chat ID
1. Create a Telegram group with all 4 friends
2. Add your bot to the group by searching its `@username` in "Add Members"
3. Send a test message in the group (e.g. `hello`)
4. Visit in your browser:  
   `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates`
5. Look for `"chat":{"id":-100...}` — that number is your `TELEGRAM_CHAT_ID`

### Step 3: Test
Visit `https://your-app.vercel.app/api/remind` — the bot should message the group.

---

## 💻 Local Development

```bash
npm install
cp .env.local.example .env.local
# Edit .env.local with your real bot token + chat ID
npm run dev
# Open http://localhost:3000
```

---

## 🔐 Friend PINs (hardcoded)

| Friend | PIN |
|--------|-----|
| Amir | `1111` |
| Shafee | `2222` |
| Raushan | `3333` |
| Shahid | `4444` |

Change them in `src/components/LoginModal.tsx` and `src/app/api/login/route.ts`.

---

## 🧱 Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Styling:** Tailwind CSS 3 — Coca-Cola inspired theme (`#F40009` red + Pacifico/Sacramento fonts)
- **Database:** SQLite via `better-sqlite3` (file: `data/colddrinkturn.db`)
- **Reminders:** Telegram Bot API
- **Cron:** Vercel Cron Jobs (vercel.json)
- **Hosting:** Vercel

---

## 📁 Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── remind/route.ts     # Cron + manual reminder trigger
│   │   ├── mark-done/route.ts  # Mark today as done
│   │   ├── login/route.ts      # PIN auth endpoint
│   │   └── history/route.ts    # Full dashboard data
│   ├── layout.tsx
│   ├── page.tsx                # Main page (server component)
│   ├── globals.css             # Coca-Cola theme styles
│   ├── loading.tsx             # Load skeleton
│   └── error.tsx               # Error boundary
├── components/
│   ├── HeroSection.tsx
│   ├── CountdownTimer.tsx      # Client: live countdown to 9:30 PM
│   ├── WeeklyCalendar.tsx      # Client: 7-day rotation grid
│   ├── MarkDoneButton.tsx      # Client: mark-as-done UI
│   ├── MarkDoneClient.tsx      # Client: wiring (fetch + state)
│   ├── LoginModal.tsx          # Client: PIN keyboard modal
│   ├── RunningTotals.tsx       # Server: per-person totals
│   └── HistoryLog.tsx          # Server: past entries log
└── lib/
    ├── rotation.ts             # Core logic — payer computation
    ├── storage.ts              # SQLite CRUD layer
    └── telegram.ts             # Bot message sender
```

---

## ⚠️ Vercel Note

`better-sqlite3` writes to the filesystem, which is **ephemeral on Vercel serverless**.  
For production persistence, after Vercel deploys, consider:

1. **Turso** — serverless SQLite with Vercel integration: [www.turso.tech](https://turso.tech)
2. **Vercel Postgres** — managed PostgreSQL on Vercel Marketplace
3. **Vercel Blob** — store a JSON snapshot periodically

The SQLite file at `data/colddrinkturn.db` works perfectly for local development and  
will accumulate data across API route invocations during a single deployment window.