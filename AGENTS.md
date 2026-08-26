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

### ✅ Phase 1 — Completed (6 items)

1. ✅ Redis zorunlu yap — `profiles: ["with-redis"]` kaldırıldı, Redis her zaman başlıyor
2. ✅ Admin paneli 2FA (TOTP) — speakeasy + qrcode ile 5 endpoint, yönetim UI'ı
3. ✅ Swagger/OpenAPI — swagger-jsdoc, `/api-docs` dokümantasyon
4. ✅ GitHub Actions CI/CD — quality → test → build pipeline
5. ✅ PWA/Service Worker — production SW registration, dev cleanup
6. ✅ Legacy HTML — 127 standalone HTML dosyası `archive/` klasörüne taşındı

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

### ✅ Phase 3 — Tamamlanan Özellikler (14/14)

1. ✅ PDF/Excel Çıktı — `excelExport.ts` + `pdfExport.ts` + ShareCard "Excel/PDF" butonları
2. ✅ URL ile Paylaşma — `shareState.ts` (base64url encode/decode) + `?d=` param + ShareCard "Bağlantı" butonu
3. ❌ Monte Carlo Simülasyonu — **kaldırıldı** (monteCarlo.ts + test + MonteCarloPage.tsx (/monte-carlo) + e2e spec silindi)
4. ✅ İlgili Hesaplamalar Akışı — `RelatedCalculations.tsx` + CalculationDetail "Diğer Hesaplama Araçları" bölümü
5. ✅ Gömülebilir Widget (iframe) — `EmbedWidget.tsx` (/embed/:slug) + `EmbedCodeDialog.tsx` (iframe/script kod üretici)
6. ✅ Otomatik Yasal Güncelleme Bildirimi — `LegalUpdateBanner.tsx` + `server/routes/legal-updates.ts` (/api/legal-updates)
7. ✅ Excel/CSV Toplu Veri Girişi — `BulkInputDialog.tsx` (CSV ayrıştırıcı + şablon) + CalcDetailForm entegrasyonu
8. ✅ Scroll-Based Wizard UI — `ScrollWizard.tsx` (IntersectionObserver tabanlı adım sihirbazı)
9. ✅ Kamuya Açık API — `server/routes/public.ts` (X-API-Key + GET/POST calculate endpoints) + routes.ts kaydı
10. ✅ TÜİK/Resmi İstatistik Görselleştirme — `server/routes/tuik.ts` + `TUIKIstatistikPage.tsx` (recharts) + /tuik-istatistik
11. ❌ BES Simülasyonu (derinleştirilmiş) — **kaldırıldı** (`BESSimulasyonPage.tsx` (/bes-simulasyon) silindi)
12. ✅ Banka Teklifleri Yönetimi — `server/routes/bank-offers.ts` + `admin/BankOffers.tsx` (/admin/banka-teklifleri) + `BankRateComparison.tsx`
13. ✅ Yazdırma & Geri Bildirim — `printExport.ts` (yazdırılabilir sonuç raporu) + `FeedbackDialog.tsx`
14. ❌ Brütten Nete Bordro Simülasyonu — **kaldırıldı** (`client/src/lib/bordro.ts` + `bordro.test.ts` + `BordroSimulasyonPage.tsx` (/bordro-simulasyon) silindi)

### ✅ Phase 4 — Admin Paneli Genişletme (Vercel uyumlu, 2/2)

1. ✅ Yasal Güncelleme Yönetimi — `legal_updates` tablosu (migration + RLS + seed) + Express CRUD (`server/routes/legal-updates.ts`, DB tabanlı) + Vercel handler'ları (`api/index.ts`) + `admin/LegalUpdates.tsx` (/admin/yasal-guncellemeler)
2. ✅ API Anahtar Yönetimi — `api_keys` tablosu (SHA-256 hash, RLS service role only) + `server/lib/api-keys.ts` + `server/routes/api-keys.ts` CRUD + `public.ts` DB doğrulama (env fallback) + Vercel public API endpoint'leri + `admin/ApiKeys.tsx` (/admin/api-anahtarlari)

Not: Her iki özellik de iki ortamda çalışır: Express (`server/routes.ts`, local/Docker) ve Vercel serverless (`api/index.ts` el yazımı handler). Önceden yalnızca Express'te olan bank-offers/public/legal-updates okuma uçları Vercel'de 404 dönüyordu; Phase 4 ile legal-updates ve public API Vercel'e taşındı.

### ✅ Phase 5 — Bildirim Tercihe Bağlı Gönderim (1/1)

1. ✅ Push gönderimi kullanıcı tercihlerine saygı duyar — `server/lib/push-notifications.ts` içinde `SEND_CATEGORY_TO_PREFS` eşlemesi (update→hesaplama/yasal/blog, reminder→vergi hatırlatıcıları, promotion→kampanya), `isInQuietHours` (tz-duyarlı, gece yarısını saran pencere) ve `filterSubscriptionsByPreferences` filtresi. Express (`broadcastNotification`) ve Vercel (`api/index.ts` send handler) her ikisinde de uygulandı. Anonim abonelikler ve tercihi olmayanlar her zaman alır (fail-open). Yanıtta `skippedCategory`/`skippedQuietHours` sayaçları döner; admin UI toast'ta gösterir. Test: `server/test/lib/push-quiet-hours.test.ts`
