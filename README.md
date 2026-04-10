# Robinhood - Open Source Trading Journal

A full-featured, open source trading journal inspired by TradeZella. Track your trades, analyze performance, and improve your trading with powerful analytics and reporting.

## Features

### Core
- **Trade Entry** - Manual trade logging with full entry/exit details, risk management fields
- **CSV Import** - Import trades from 5 brokers: Interactive Brokers, MetaTrader, Tradovate, ThinkorSwim, or generic CSV
- **Trade Log** - Sortable, paginated table with customizable columns and column visibility toggle
- **Trade Detail** - Full trade breakdown with P&L, risk/reward, executions, tags, and notes

### Dashboard
- **Stat Cards** - Net P&L, Win Rate, Profit Factor, Avg Win, Avg Loss, Total Trades
- **Equity Curve** - Cumulative P&L over time
- **Running P&L** - Per-trade P&L bar chart
- **Win/Loss Distribution** - Donut chart breakdown
- **P&L by Hour** - Identify your best and worst trading hours
- **View Modes** - Toggle between Dollars, Percentage, R-Multiple, Ticks, or Pips

### Calendar
- **Month Grid** - Color-coded daily P&L heatmap with click-to-expand trade details
- **Year Heatmap** - GitHub-style contribution grid showing your entire year at a glance

### Journal
- **Daily Journal** - Pre-market plan, watchlist, "What I Did Great", mistakes, reinforcements, recap
- **Mood Tracking** - Rate your mental state each day
- **Trade Integration** - Auto-linked to that day's trades and P&L

### Tags & Categories
- **Custom Tags** - Create tag categories (Setup, Mistake, Condition, Mental State, Lifestyle)
- **Tag Picker** - Multi-select with search, grouped by category
- **Tag Manager** - Full CRUD in settings

### Coming Soon (Phase 2 & 3)
- Analytics Engine (30+ metrics)
- Reports (Symbol, Day/Time, Tags, Risk, Playbook, Calendar)
- Robinhood Score (0-100 composite trading rating)
- Playbook/Strategy documentation
- Rich text Notebook with PDF export
- Multi-account support with prop firm tracking
- Progress tracker with goals, rules, and streaks
- Global filter bar across all views
- Trade screenshots with annotations

## Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router, Server Actions, Turbopack)
- **Database**: [Neon PostgreSQL](https://neon.tech/) + [Drizzle ORM](https://orm.drizzle.team/)
- **Auth**: [Better Auth](https://www.better-auth.com/) (email/password)
- **UI**: [shadcn/ui](https://ui.shadcn.com/) + [Tailwind CSS](https://tailwindcss.com/)
- **Charts**: [Recharts](https://recharts.org/)
- **Tables**: [TanStack Table](https://tanstack.com/table)
- **State**: [Zustand](https://zustand.docs.pmnd.rs/) (persisted filters + preferences)
- **Validation**: [Zod](https://zod.dev/) + [React Hook Form](https://react-hook-form.com/)
- **CSV Parsing**: [Papa Parse](https://www.papaparse.com/)
- **Precision Math**: [decimal.js](https://mikemcl.github.io/decimal.js/)

## Getting Started

### Prerequisites
- Node.js 20+
- pnpm
- A [Neon](https://neon.tech/) database (free tier works)

### Setup

```bash
# Clone
git clone https://github.com/savagemechanic/robinhood.git
cd robinhood

# Install
pnpm install

# Configure environment
cp .env.example .env.local
# Edit .env.local with your Neon DATABASE_URL and BETTER_AUTH_SECRET

# Push schema to database
pnpm db:push

# Run dev server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) and register an account.

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | Neon PostgreSQL connection string |
| `BETTER_AUTH_SECRET` | Yes | Auth secret (`openssl rand -hex 32`) |
| `BETTER_AUTH_URL` | Yes | App URL (default: `http://localhost:3000`) |
| `GOOGLE_CLIENT_ID` | No | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | No | Google OAuth client secret |

### Scripts

```bash
pnpm dev          # Start dev server (Turbopack)
pnpm build        # Production build
pnpm db:push      # Push Drizzle schema to database
pnpm db:studio    # Open Drizzle Studio (visual DB browser)
pnpm lint         # ESLint
```

## Database Schema

17 tables covering:
- Auth (user, session, account, verification - Better Auth managed)
- Trading accounts (live, paper, prop firm)
- Trades + trade executions (partial fills)
- Tags (categories + tags + trade_tags junction)
- Journal entries (structured daily journal)
- Playbooks + trade_playbooks junction
- Notebooks (rich text notes)
- Goals, rules, progress logs
- Trade screenshots
- Score snapshots (Robinhood Score history)

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (auth)/             # Login, register
│   ├── (dashboard)/        # All authenticated pages
│   └── api/auth/           # Better Auth handler
├── actions/                # Server Actions
├── components/             # React components by feature
├── db/
│   ├── schema/             # Drizzle schema files
│   └── queries/            # Read-only query functions
├── lib/                    # Utilities, auth, CSV parsers
├── stores/                 # Zustand stores
└── validations/            # Zod schemas
```

## License

MIT

## Contributing

Contributions welcome! Please open an issue first to discuss what you'd like to change.
