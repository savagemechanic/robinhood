# Robinhood — Open Source Trading Journal

## Overview
TradeZella-inspired open source trading journal. Tracks trades, analytics, daily journals, playbooks, and reports. Single Next.js app with Neon PostgreSQL via Drizzle ORM.

## Stack
- **Framework**: Next.js (App Router, Server Actions, Turbopack)
- **Database**: Neon PostgreSQL + Drizzle ORM
- **Auth**: Better Auth (email/password)
- **UI**: shadcn/ui + Tailwind CSS + Recharts + TanStack Table
- **State**: Zustand (persisted filters + preferences)
- **Validation**: Zod + React Hook Form

## Commands
```bash
pnpm dev                    # Start dev server (Turbopack)
pnpm build                  # Production build
pnpm db:push                # Push Drizzle schema to Neon
pnpm db:studio              # Drizzle Studio (visual DB browser)
```

## Architecture
- `src/db/schema/` — Drizzle schema files (one per domain) + `enums.ts` + `relations.ts`
- `src/db/index.ts` — Proxy-pattern lazy DB singleton
- `src/db/queries/` — Read-only query functions
- `src/actions/` — Server Actions (mutations)
- `src/lib/analytics/` — Pure metric functions + Robinhood Score
- `src/lib/csv/` — CSV parsers + broker-specific mappers
- `src/stores/` — Zustand stores (filter-store, preferences-store)
- `src/validations/` — Zod schemas
- `src/components/` — React components organized by feature

## Conventions
- Drizzle schema: separate files per domain, enums in `enums.ts`, relations in `relations.ts`
- DB singleton: Proxy pattern (see `src/db/index.ts`)
- IDs: uuid with `defaultRandom()`
- Timestamps: `withTimezone: true` on all timestamp columns
- Server Actions: auth check → validate → mutate → revalidate
- P&L stored in dollars; view modes (%, R, ticks, pips) are display-only conversions
