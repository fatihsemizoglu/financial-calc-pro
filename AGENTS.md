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

### ✅ Phase 1 — Completed (7 items)

1. ✅ Redis zorunlu yap — `profiles: ["with-redis"]` kaldırıldı, Redis her zaman başlıyor
2. ✅ Admin paneli 2FA (TOTP) — speakeasy + qrcode ile 5 endpoint, yönetim UI'ı
3. ❌ Çoklu dil (i18n) — yalnızca 0-byte stub dosyalar vardı (react-i18next import edilmiyor, çeviri yok); ölü dosyalar kaldırıldı, yeniden uygulanmalı — _Beklemede_
4. ✅ Swagger/OpenAPI — swagger-jsdoc, `/api-docs` dokümantasyon
5. ✅ GitHub Actions CI/CD — quality → test → build pipeline
6. ✅ PWA/Service Worker — production SW registration, dev cleanup
7. ✅ Legacy HTML — 127 standalone HTML dosyası `archive/` klasörüne taşındı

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

### ✅ Phase 3 — Tamamlanan Özellikler (12/12)

1. ✅ PDF/Excel Çıktı — `excelExport.ts` + `pdfExport.ts` + ShareCard "Excel/PDF" butonları
2. ✅ URL ile Paylaşma — `shareState.ts` (base64url encode/decode) + `?d=` param + ShareCard "Bağlantı" butonu
3. ✅ Monte Carlo Simülasyonu — `monteCarlo.ts` + test + `MonteCarloPage.tsx` (/monte-carlo) + e2e spec
4. ✅ İlgili Hesaplamalar Akışı — `RelatedCalculations.tsx` + CalculationDetail "Diğer Hesaplama Araçları" bölümü
5. ✅ Gömülebilir Widget (iframe) — `EmbedWidget.tsx` (/embed/:slug) + `EmbedCodeDialog.tsx` (iframe/script kod üretici)
6. ✅ Otomatik Yasal Güncelleme Bildirimi — `LegalUpdateBanner.tsx` + `server/routes/legal-updates.ts` (/api/legal-updates)
7. ✅ Excel/CSV Toplu Veri Girişi — `BulkInputDialog.tsx` (CSV ayrıştırıcı + şablon) + CalcDetailForm entegrasyonu
8. ✅ Scroll-Based Wizard UI — `ScrollWizard.tsx` (IntersectionObserver tabanlı adım sihirbazı)
9. ✅ Kamuya Açık API — `server/routes/public.ts` (X-API-Key + GET/POST calculate endpoints) + routes.ts kaydı
10. ✅ TÜİK/Resmi İstatistik Görselleştirme — `server/routes/tuik.ts` + `TUIKIstatistikPage.tsx` (recharts) + /tuik-istatistik
11. ✅ BES Simülasyonu (derinleştirilmiş) — `BESSimulasyonPage.tsx` (devlet katkısı, vergi avantajı, fon projeksiyonu) + /bes-simulasyon
12. ✅ Banka Teklifleri Yönetimi — `server/routes/bank-offers.ts` + `admin/BankOffers.tsx` (/admin/banka-teklifleri) + `BankRateComparison.tsx`
13. ✅ Yazdırma & Geri Bildirim — `printExport.ts` (yazdırılabilir sonuç raporu) + `FeedbackDialog.tsx`
