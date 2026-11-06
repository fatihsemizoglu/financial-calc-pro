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
npm run check            # TypeScript typecheck (tsc; noEmit tsconfig'te, api/** dahil)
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
  routes/            # API route handlers (23 files)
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
12. ❌ Banka Teklifleri Yönetimi — **kaldırıldı** (`server/routes/bank-offers.ts` + `admin/BankOffers.tsx` (/admin/banka-teklifleri) + `BankRateComparison.tsx` silindi)
13. ✅ Yazdırma & Geri Bildirim — `printExport.ts` (yazdırılabilir sonuç raporu) + `FeedbackDialog.tsx`
14. ❌ Brütten Nete Bordro Simülasyonu — **kaldırıldı** (`client/src/lib/bordro.ts` + `bordro.test.ts` + `BordroSimulasyonPage.tsx` (/bordro-simulasyon) silindi)

### ✅ Phase 4 — Admin Paneli Genişletme (Vercel uyumlu, 2/2)

1. ✅ Yasal Güncelleme Yönetimi — `legal_updates` tablosu (migration + RLS + seed) + Express CRUD (`server/routes/legal-updates.ts`, DB tabanlı) + Vercel handler'ları (`api/index.ts`) + `admin/LegalUpdates.tsx` (/admin/yasal-guncellemeler)
2. ✅ API Anahtar Yönetimi — `api_keys` tablosu (SHA-256 hash, RLS service role only) + `server/lib/api-keys.ts` + `server/routes/api-keys.ts` CRUD + `public.ts` DB doğrulama (env fallback) + Vercel public API endpoint'leri + `admin/ApiKeys.tsx` (/admin/api-anahtarlari)

Not: Her iki özellik de iki ortamda çalışır: Express (`server/routes.ts`, local/Docker) ve Vercel serverless (`api/index.ts` el yazımı handler). Önceden yalnızca Express'te olan public/legal-updates okuma uçları Vercel'de 404 dönüyordu; Phase 4 ile legal-updates ve public API Vercel'e taşındı.

### ✅ Phase 5 — Bildirim Tercihe Bağlı Gönderim (1/1)

1. ✅ Push gönderimi kullanıcı tercihlerine saygı duyar — `server/lib/push-notifications.ts` içinde `SEND_CATEGORY_TO_PREFS` eşlemesi (update→hesaplama/yasal/blog, reminder→vergi hatırlatıcıları, promotion→kampanya), `isInQuietHours` (tz-duyarlı, gece yarısını saran pencere) ve `filterSubscriptionsByPreferences` filtresi. Express (`broadcastNotification`) ve Vercel (`api/index.ts` send handler) her ikisinde de uygulandı. Anonim abonelikler ve tercihi olmayanlar her zaman alır (fail-open). Yanıtta `skippedCategory`/`skippedQuietHours` sayaçları döner; admin UI toast'ta gösterir. Test: `server/test/lib/push-quiet-hours.test.ts`

### ✅ Phase 7 — Sağlık Kontrolü Sonrası Düzeltmeler (Completed)

18 Eylül 2026 genel sağlık kontrolünde (`docs/HEALTH_CHECK_REPORT_2026-09-18.md`) bulunan sorunlar kapatıldı:

- ✅ **Lint/prettier** — `server/test/lib/user-tax-reminders.test.ts` import biçimi düzeltildi; `npm run lint` 0 error.
- ✅ **Bundle budget** — `scripts/check-bundle.ts` entry chunk kalıpları vite `rollupOptions.input` ile hizalandı: `index` (ölü kural) → **`main` (85 KB)** + **`embed` (25 KB)**. Yeni `resolveBudget()` yardımcısı eklendi (ilk eşleşen bütçe kazanır) ve regresyon testleri yazıldı.
- ✅ **Kırık derin bağlantı** — `shared/tax-calendar-data.ts` içindeki `/hesapla/...` → `/hesaplama/...` (10 link). Bu, `TaxCalendarPage` "İlgili Hesaplayıcı" butonunu ve Phase 6 push bildirim URL'lerini düzeltir; tüm iç linkler için test eklendi.
- ✅ **`api/**`statik analiz kapsamı** —`tsconfig.json`include'a`api/\*_/_`eklendi (Vercel handler artık`npm run check`ile tip kontrolünden geçiyor; satır 1059`noUncheckedIndexedAccess`hatası düzeltildi),`.eslintrc.json` `ignorePatterns`'tan `api/`çıkarıldı (6`no-useless-escape`+ 2`prettier`hatası giderildi, iç fonksiyonlar`const` ok fonksiyonuna çevrildi).
- ✅ **Gönderim motoru testleri** — `processUserTaxReminders` için 12 yeni test (dedupe, tercih filtresi, sessiz saat, gönderim hatası, bilinmeyen vergi türü, abonelik yokluğu): dosya 10 → 22 test.
- ✅ **Lint tamamen temiz** — `api/index.ts`'teki 7 uyarı giderildi: kullanılmayan `baseUrl` parametresi, ölü `camelObjToSnake`/`camelToSnake` fonksiyonları ve kullanılmayan `data`/`today`/`userId`/`count`/`lastError` değişkenleri kaldırıldı. `npm run lint` → **0 error, 0 warning**.
- ✅ **`console.*` → `logger` migrasyonu (139 çağrı)** — `api/index.ts` (77), `server/lib/hot-reload.ts` (35), `server/index-hot-reload.ts` (24), `server/lib/websocket-server.ts` (2), `server/test-hot-reload.ts` (1). Runtime dışı tek seferlik göç scriptleri (`server/migrate-*.js`, `.eslintignore`'da "utility scripts" olarak hariç) bilinçli olarak bırakıldı.
- ✅ **Logger console uyumu** — `logger` artık bir proxy: seviye metotları argümanları `formatLogArgs()` ile tek mesaja indirir. Önceki davranışta winston ikinci argümanı `info`'ya karıştırdığı için `logger.error('load error:', { message })` çağrısında prefix kayboluyor, `logger.info('a:', 'b', 'c')` çağrısında string karakterleri meta olarak basılıyordu. Kapsam: winston `info/warn/error/debug` + `log(level, …)` imzası, Error→stack, döngüsel referans güvenliği, `vi.spyOn` uyumu. Test: `server/test/lib/logger.test.ts` (13 → 21 test).
- ✅ **`npm run dev` env düzeltmesi** — `server/lib/env.ts` eklendi: entrypoint'lerin **ilk import'u** olarak çalışan yan etkili yükleyici. `.env` + `.env.local` birleştirilir (`.env.local` yüksek öncelik), shell/Docker/Vercel değişkenleri ezilmez; `index-dev.ts` / `index-hot-reload.ts` ilk import, `database.ts` / `supabase-pool.ts` / `api/index.ts` arama listelerine `.env.local` eklendi. Öncesinde `dotenv.config()` modül gövdesinde olduğu için `lib/auth.ts` env hazır olmadan yükleniyor ve süreç `JWT_SECRET is required but was not provided` hatasıyla çöküyordu (yalnızca `.env` aranıyordu; `.env.local` desteklenmiyordu). Doğrulama: `GET /health` → 200 `database.connected: true`, `GET /ready` → 200. Test: `server/test/lib/env.test.ts` (7 test).
- ✅ **Doküman sapmaları** — bu bölüm + `docs/BUNDLE.md` güncellendi.

### ✅ Phase 6 — Kişisel Vergi Takvimi Hatırlatıcıları (1/1)

1. ✅ Kullanıcı-tanımlı push hatırlatıcıları — `user_tax_reminders` + `tax_reminder_log` tabloları (migration 015, RLS service-role only, `endpoint+tax_type` unique, FK cascade). `server/lib/user-tax-reminders.ts` (CRUD + `processUserTaxReminders` gönderim motoru: gün hassasiyetli eşleşme, yıl dönümü güvenliği, log dedupe). Gönderim Phase 5 tercih filtresinden geçer (`reminder`→`cat_tax_reminders` + sessiz saatler, fail-open). Express: `server/routes/user-tax-reminders.ts` (X-Push-Endpoint doğrulamalı GET/POST/DELETE) + `routes.ts` kaydı + saatlik cron. Vercel: `api/index.ts` el yazımı handler'lar + `/api/cron/process-user-tax-reminders` (x-vercel-cron/CRON_SECRET korumalı) + `vercel.json` crons (06:00 UTC ≈ 09:00 TSİ). UI: `TaxCalendarReminderButton.tsx` (izin akışı + 1/3/7 gün seçici + kaldırma) → `TaxCalendarPage` BeyannameDetail'e entegre. Test: `server/test/lib/user-tax-reminders.test.ts` (10 test).

### ✅ Phase 8 — Ekibimiz Bölümü & Yönetimi (Completed)

1. ✅ Dinamik Ekip Yönetimi & Tanıtım Sayfası — `team_members` tablosu (migration 016, RLS public read active, service role full CRUD, `trg_team_members_updated_at` trigger, 4 seed üye). Express backend: `server/routes/team.ts` (`/api/team` 10 dk in-memory cache, DB fallback to `DEFAULT_TEAM_MEMBERS`, `/api/admin/team` CRUD + activity logging). Vercel serverless: `api/index.ts` el yazımı handler'lar (`GET /api/team`, `GET/POST /api/admin/team`, `PUT/DELETE /api/admin/team/:id`, cache header'ları). Client katmanı: `shared/schema.ts` (Zod şemaları), `client/src/lib/api.ts` (`db.team`), `queryKeys.ts`, `apiQueries.ts` (`useTeamMembers`, `useAdminTeamMembers`). UI: `TeamSection.tsx` (kart tasarımı, üstte fotoğraf, fotoğraf altında uzmanlık rozetleri, sosyal medya linkleri, doğrudan wa.me açan yeşil WhatsApp iletişim butonu), `/ekibimiz` sayfası (`TeamPage.tsx` hero, uzmanlık filtresi, arama ve CTA), `AboutUsContent.tsx` entegrasyonu, `/admin/ekip` yönetim paneli (`TeamManagement.tsx` ekleme/düzenleme modalleri, sıralama, aktif/pasif switch). Test: `server/test/routes/team.test.ts` (10 test).
