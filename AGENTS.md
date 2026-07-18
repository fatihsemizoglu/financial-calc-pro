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

## Feature Roadmap

### ✅ Phase 1 — Completed (8 items)

1. ✅ Redis zorunlu yap — `profiles: ["with-redis"]` kaldırıldı, Redis her zaman başlıyor
2. ✅ Admin paneli 2FA (TOTP) — speakeasy + qrcode ile 5 endpoint, yönetim UI'ı
3. ✅ Çoklu dil (i18n) — react-i18next, TR/EN çeviriler, LanguageSwitcher
4. ✅ Swagger/OpenAPI — swagger-jsdoc, `/api-docs` dokümantasyon
5. ✅ GitHub Actions CI/CD — quality → test → build pipeline
6. ✅ PWA/Service Worker — production SW registration, dev cleanup
7. ✅ Tesseract.js OCR — lazy-load ile çalışıyor, değişiklik gerekmedi
8. ✅ Legacy HTML — 127 standalone HTML dosyası `archive/` klasörüne taşındı

### ✅ Phase 2 — TCMB EVDS Entegrasyonu (Completed)

- [x] `.env.example` → TCMB_EVDS_API_KEY eklendi
- [x] `shared/schema.ts` → EVDS tip tanımları (EvdsSeries, EvdsDataPoint, EVDS_FREQUENCIES, KNOWN_EVDS_SERIES)
- [x] `server/routes/tcmb-evds.ts` → Proxy endpoint (/api/tcmb-evds/series, /api/tcmb-evds/data, /api/tcmb-evds/series-info)
- [x] `server/routes.ts` → registerTcmbEvdsRoutes kaydı
- [x] `client/src/lib/api.ts` → db.evds.getSeriesInfo(), db.evds.getData()
- [x] `client/src/lib/apiQueries.ts` → useEvdsSeriesInfo, useEvdsData hooks
- [x] `client/src/pages/TCMBEvdsPage.tsx` → EVDS veri görüntüleme sayfası (grafik + tablo + CSV)
- [x] Navigasyon → Header2026, Footer2026 eklendi
- [x] Route → /tcmb-evds (App.tsx PublicRouter)

### 📋 Phase 3 — Sıradaki Özellikler (Öncelik Sırası)

1. AI Destekli Akıllı Yorum — Hesaplama sonuçlarına yapay zeka yorumu (Türkiye'de ilk)
2. PDF/Excel Çıktı — Profesyonel rapor çıktısı
3. URL ile Paylaşma — Hesaplama durumunu URL'de kodlayıp paylaşma
4. Yan Yana Karşılaştırma — İki farklı senaryoyu aynı ekranda karşılaştırma
5. Monte Carlo Simülasyonu — Binlerce rastgele senaryo ile olasılık dağılımı
6. İlgili Hesaplamalar Akışı
7. Gömülebilir Widget (iframe)
8. Otomatik Yasal Güncelleme Bildirimi
9. Excel/CSV Toplu Veri Girişi
10. Scroll-Based Wizard UI
11. Kamuya Açık API
12. TÜİK/Resmi İstatistik Görselleştirme
13. BES Simülasyonu (derinleştirilmiş)
14. Çoklu Dil (EN/AZ/DE) — mevcut
