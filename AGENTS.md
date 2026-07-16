# AGENTS.md — FinancialCalcPro

## Project Overview

FinancialCalcPro is a fullstack financial calculation platform built with React + Vite + Express + Supabase.

## Tech Stack

- **Frontend:** React 18, Vite 5, TypeScript, wouter (router), TanStack Query, Tailwind + shadcn/ui
- **Backend:** Express 4, TypeScript, Winston logger, Zod validation
- **Database:** Supabase (PostgreSQL) with RLS
- **Deployment:** Docker, Vercel (serverless `api/index.ts`)

## Commands

### Development

```bash
npm run dev              # Start dev server (Express + Vite on port 5555)
npm run dev:hot          # Start with hot reload
npm run dev:client       # Vite client only
```

### Build

```bash
npm run build            # Build client (Vite) + server (esbuild)
npm run build:client     # Build client only
npm run build:server     # Build server only
```

### Quality

```bash
npm run check            # TypeScript typecheck (tsc --noEmit)
npm run lint             # ESLint (max-warnings 500)
npm run lint:fix         # ESLint with auto-fix
npm run format           # Prettier format all files
npm run format:check     # Prettier check
npm run bundle:budget    # Check bundle size budget
```

### Testing

```bash
npx vitest run           # Run unit tests (vitest)
npx vitest --ui          # Run with UI
npm run test:e2e         # Playwright e2e tests (requires server running)
npm run test:e2e:headed  # Playwright e2e tests (headed mode)
```

### Database

```bash
npm run db:geoip-check     # Check GeoIP database
npm run db:geoip-download  # Download GeoIP database
```

### Other

```bash
npm run vapid:generate   # Generate VAPID keys for push notifications
npm run generate:og      # Generate Open Graph images
```

## Project Structure

```
client/src/          # Frontend React app (pages, components, hooks, lib, contexts)
server/              # Backend Express app
  routes/            # API route handlers (17 files)
  lib/               # Middleware, auth, caching, logger, realtime
  storage/           # Data access layer (Supabase/PostgREST)
  migrations/        # SQL migrations
shared/              # Shared types and schemas (Zod)
api/index.ts         # Vercel serverless function (all /api/* routes)
supabase/            # Supabase config and migrations
```

## Conventions

- Use `logger` (Winston) instead of `console.*` in server code
- All admin routes require `requireRole('admin')` (or appropriate roles)
- Use `asyncHandler` wrapper for async route handlers
- Validate input with Zod schemas from `@shared/schema`
- Use `runWithServiceRole` for operations that need to bypass RLS
- Sanitize HTML with DOMPurify before `dangerouslySetInnerHTML`
- Follow existing TypeScript strict mode conventions
- Run `npm run check` and `npm run lint` before committing
