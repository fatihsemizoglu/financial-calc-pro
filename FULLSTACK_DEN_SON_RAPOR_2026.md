# 🔍 FinancialCalcPro — Bağımsız Fullstack Denetim Raporu

**Rapor Tarihi:** 15 Temmuz 2026
**Denetim Yöntemi:** Otomatik statik analiz (tsc + eslint) + derinlemesine kod incelemesi (backend, frontend, proje hijyeni)
**Proje Sürümü:** 1.0.0

> ⚠️ Bu rapor, önceki rapordaki hatalı tespitleri düzeltmek ve gerçek kod tabanına dayanan **bağımsız** bir denetimdir. Önceki rapordaki yanlış iddialar bölümün sonunda listelenmiştir.

---

## 📊 EXECUTIVE SUMMARY

FinancialCalcPro, **React 18 + Vite + Express + Supabase** tabanlı, 400+ hesaplama/aracı barındıran finansal hesaplama platformudur. Mimari olgun, güvenlik katmanı mevcut ve TypeScript strict mode sıfır hata ile geçmektedir. Ancak **production öncesi çözülmesi gereken bir kritik yetki (authorization) açığı** ve çeşitli orta öncelikli sorunlar bulunmaktadır.

### Otomatik Doğrulama Sonuçları

| Kontrol        | Sonuç                                          | Detay                                     |
| -------------- | ---------------------------------------------- | ----------------------------------------- |
| `tsc --noEmit` | ✅ **0 hata**                                  | TypeScript strict mode, temiz             |
| `eslint`       | ✅ **0 hata, 49 uyarı**                        | `--max-warnings 500` eşiğinin altında     |
| Git durumu     | ⚠️ 21 commit, **20 commitlenmemiş değişiklik** | Storage logger çevirimleri commitlenmemiş |

### Proje Sağlığı Değerlendirmesi

| Kategori  | Durum                            | Sayı |
| --------- | -------------------------------- | ---- |
| 🔴 Kritik | Production'ı engeller / güvenlik | 1    |
| 🟠 Yüksek | Core fonksiyonalite / güvenlik   | 4    |
| 🟡 Orta   | Performans / sürdürülebilirlik   | 7    |
| 🟢 Düşük  | Best practice / hijyen           | 7    |

**Genel Production Hazırlık Oranı: ~%80**

---

## 🧱 TEKNOLOJİ YIĞINI

| Katman         | Teknoloji                                                                                                                                                  |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend       | React 18.3, Vite 5, TypeScript 5.9, wouter (router), TanStack Query 5.60, Tailwind 3.4 + shadcn/ui (new-york), Radix UI, Framer Motion, Tiptap 3, recharts |
| Backend        | Express 4, TypeScript, Winston logger, Zod validation, bcrypt+pepper, JWT                                                                                  |
| Veritabanı     | Supabase (PostgreSQL) + RLS, PostgREST                                                                                                                     |
| Gerçek zamanlı | SSE (aktif), WebSocket (devre dışı), Web Push (VAPID)                                                                                                      |
| Mobil/PWA      | PWA install, pull-to-refresh, haptik feedback, service worker, safe-area                                                                                   |
| Test           | Vitest (71 test), Playwright (3 e2e)                                                                                                                       |
| Dağıtım        | Docker (3-stage, non-root), Vercel (serverless `api/index.ts`), CI (GitHub Actions)                                                                        |

**Ölçek:** 432 client `.ts/.tsx` dosyası, ~130+ API endpoint (17 route dosyası), 29 `server/lib` dosyası, 11 storage modülü.

---

## 🔴 KRİTİK SORUNLAR

### 1. 🚨 Admin Endpoint Yetki (Authorization) Açığı

**📍 Konum:** `server/routes.ts:60`

**Sorun:**
`/api/admin` altındaki tüm route'larda global gate yalnızca `requireAuth` (kimlik doğrulama) uyguluyor; **`requireRole('admin')` kontrolü yok**. Tüm backend'de `requireRole('admin')` yalnızca **12 endpointte** uygulanıyor. Sonuç olarak **herhangi bir kimliği doğrulanmış kullanıcı** (düşük yetkili `user`/`viewer` rolleri dahil) admin-only işlemlere erişebilir:

- `POST /api/admin/users` (`server/routes/admin.ts:128`) — her kullanıcı **kullanıcı oluşturabilir**
- `GET/PATCH/DELETE /api/admin/users/:id` (`admin.ts:97/141/154`)
- `PATCH /api/settings` (`admin.ts:77`)
- `GET /api/admin/dashboard-stats`, `/traffic-stats`, `/health`, `/cache/stats`, `/performance`, `/activity-logs*`, `/deleted-items`, `/purge-cache`, `/analyze-seo` (`admin.ts:42–741`)
- `POST/PATCH/DELETE /api/stories*` (`server/routes/stories.ts:102–223`) — requireAuth only
- Tüm `media*` (`server/routes/media.ts:96–482`)

**Etki:** Privilege escalation. Düşük yetkili hesaplar kullanıcı yönetimi, ayar değişikliği, cache temizleme ve içerik silme yapabilir.

**Çözüm:** `routes.ts:60`'taki global gate'i `requireAuth` yerine `requireRole('admin')` ile değiştirin veya her admin route dosyasında `requireRole('admin')` ekleyin.

---

## 🟠 YÜKSEK ÖNCELİKLİ SORUNLAR

### 2. ⚠️ api/index.ts — Supabase RLS Bypass + Kod Duplikasyonu

**📍 Konum:** `api/index.ts` (3.980 satır, ~137 KB — Vercel serverless fonksiyonu)

**Sorun:**

- `getSupabase()` (`api/index.ts:79–91`) okuma işlemlerinde **service-role key kullanarak RLS'yi bypass ediyor** (`:86–87`). Bu, Supabase'in satır-seviyesi güvenliğini devre dışı bırakır.
- `parseCategory`/`parseCalculation`/`getSupabase` gibi fonksiyonlar `server/` mantığını **yeniden implement ediyor** — iki paralel backend diverjans riski taşıyor.
- Secret'lar boş-string fallback ile okunuyor: `JWT_SECRET = process.env.JWT_SECRET || ''` (`:68`).

> Not: Önceki rapordaki "1378+ console.log" iddiası **yanlıştır**. Gerçekte 28 `console.log` (toplam 66 `console.*`) bulunur.

**Çözüm:** Serverless fonksiyonu `server/` modüllerini import edecek şekilde refactor edin; service-role key yerine RLS-aware client kullanın.

### 3. 🐛 PullToRefreshWrapper — Çalışmıyor (Touch Handler Bağlanmamış)

**📍 Konum:** `client/src/components/PullToRefreshWrapper.tsx:29` + `client/src/hooks/usePullToRefresh.ts:131`

**Sorun:**
`usePullToRefresh` hook'u `onTouchStart/onTouchMove/onTouchEnd` handler'ları döndürüyor, ancak `PullToRefreshWrapper` bunları **hiçbir DOM elemanına bağlamıyor** — yalnızca `ref={containerRef}` atıyor. Pull-to-refresh jesti asla tetiklenmiyor.

**Çözüm:** Handler'ları outer `<div>`'e `onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}` olarak bağlayın.

### 4. ⚠️ Race Condition'lar (Read-Then-Write)

**📍 Konum:**

- `server/storage/CalculationStorage.ts:29–44` — `incrementViewCount`
- `server/storage/TrafficStorage.ts:234–261` — `incrementTrafficStats`

**Sorun:** Her ikisi de "oku → artır → yaz" desenini kullanıyor. Eşzamanlı isteklerde kayıp güncelleme (lost update) olur. PostgREST'te atomic increment için RPC veya `COALESCE` tek sorgu kullanılmalı.

### 5. ⚠️ decodeWafPayload Middleware — Geniş Kapsamlı Body Mutasyonu

**📍 Konum:** `server/app.ts:194–218`

**Sorun:** `req.body`'yi recursive olarak dolaşıp `B64:` önekli değerleri decode ediyor ve `req.body`'yi mutasyona uğratıyor. Bu geniş davranış, downstream validation'ı atlatmak için kullanılabilir ve beklenmedik tip dönüşümlerine yol açabilir.

---

## 🟡 ORTA ÖNCELİKLİ SORUNLAR

### 6. 📁 Migration Fragmentasyonu (4 Ayrı Dizin)

**📍 Konumlar:** `migrations/` (root, 001–009), `server/migrations/` (24 dosya), `database/migrations/` (Drizzle), `supabase/migrations/` (2 dosya)

**Sorun:** `server/migrations/`'da **çakışan/duplicate numaralar** var: `004`, `005`, `006`, `007`, `008`'in her biri 2–3 kez farklı suffix'lerle mevcut. Sıralama belirsiz. Tek bir source of truth yok.

**Çözüm:** Tüm migrasyonları `supabase/migrations/` altında timestamp formatında birleştirin.

### 7. 📝 Hardcoded Veri Setleri (Yıllık Bakım Yükü)

**📍 Konumlar:**

- `client/src/pages/YIFEndeksPage.tsx:7–73` — hardcoded endeks verisi 2006–2026
- `client/src/pages/TUFEEndeksPage.tsx:8–31` — hardcoded TÜFE verisi 2005–2026
- `client/src/pages/MaliParametrelerPage.tsx:18–352` — hardcoded 34 satır mali parametre (asgari ücret, SGK, vergi dilimleri)

**Sorun:** Veriler koda gömülü; her yıl/ay manuel güncelleme gerektirir. Backend'den çekilmiyor. YIF ve TÜFE sayfaları aynı `monthlyChange`/`annualChange`/`avg12Change` mantığını **duplicated** implement ediyor.

**Çözüm:** Verileri DB'ye taşıyın; ortak hesaplama mantığını `lib/`'e çıkarın.

### 8. 🔤 Tip Güvenliği — 163 `any` Kullanımı

**📍 Konum:** 64 client dosyasında 163 `any` / `as any`. En çok: `TrafficDashboard.tsx` (16), `CalculationDetail.tsx` (8), `queryClient.ts` (8). `apiRequest` return tipi `Promise<any>` (`queryClient.ts:21`); `apiQueries.ts` her create mutation'ında `as any` cast ediyor.

**Not:** ESLint'te `@typescript-eslint/no-explicit-any: off` — kural kapalı.

### 9. 🖨️ console.\* Gürültüsü (Server + Client)

- **Client:** 191 occurrence / 48 dosya (production'da `drop_console` ile siliniyor — runtime temiz ama kaynak gürültülü).
- **Server:** `app.ts` winston kullanıyor ama birçok modül bypass ediyor: `routes.ts:75/110/121/134`, `search.ts:408/459`, `RelatedArticlesStorage.ts:114/130/133` (storage katmanında!), `activityLogger.ts:63`, `performance-monitor.ts:297–321`.

**Çözüm:** Tüm `console.*` çağrılarını `server/lib/logger.ts` (Winston) üzerinden yönlendirin.

### 10. 🔒 CSP Zayıflığı (Vercel)

**📍 Konum:** `vercel.json`

**Sorun:** `script-src` direktifinde `'unsafe-inline' 'unsafe-eval'` ve geniş `data: blob:` var. XSS korumasını zayıflatıyor. (Not: `server/app.ts`'teki Helmet CSP production'da daha sıkı — sadece Vercel headers zayıf.)

### 11. 🧩 Orphaned RealtimeContext

**📍 Konum:** `client/src/contexts/RealtimeContext.tsx` + hook'lar (`useWebSocket`, `useLiveData`, `useConnectionManager`, `useRealtimeActivityLog`)

**Sorun:** `RealtimeProvider` `App.tsx`'teki provider ağacında **mount edilmiyor**. Export edilmiş ama kullanılmıyor. WebSocket server da backend'de devre dışı (`server/lib/websocket-server.ts:87`).

**Çözüm:** Ya mount edip aktif edin ya da dead code olarak kaldırın.

### 12. 🔍 Filter Injection Riski (PostgREST)

**📍 Konum:** `server/routes/search.ts:127/378`, `server/storage/CalculationStorage.ts:83`

**Sorun:** Kullanıcı arama terimleri kaçışsız şekilde PostgREST `.or()`/`.ilike()` filtre string'lerine interpolé ediliyor. Klasik SQLi değil ama virgül/`.`/parantez içeren girdi filtre sözdizimini bozabilir.

**Çözüm:** Girdide PostgREST özel karakterlerini kaçışlayın veya sanitize edin.

---

## 🟢 DÜŞÜK ÖNCELİKLİ SORUNLAR

### 13. 🔇 ESLint/TSConfig Strictness Kapalı

- `.eslintrc.json`: `react-hooks/rules-of-hooks: off`, `react-hooks/exhaustive-deps: off`, `@typescript-eslint/no-explicit-any: off`
- `tsconfig.json`: `noUnusedLocals: false`, `noUnusedParameters: false`

**Etki:** Hook kuralları kapalı → potansiyel bug'lar lint'te yakalanmıyor.

### 14. 🧪 E2E Testler CI'da Değil

Playwright konfigüre ama `webServer` bloğu **comment out**, CI (`ci.yml`) Playwright job'u yok. 3 e2e spec etkince korumasız. Ayrıca `package.json`'da `npm test` script'i yok (sadece `test:e2e*`).

### 15. 📦 Büyük Dosyalar (Decomposition Adayları)

`CalculationDetail.tsx` (1.149), `BlogForm.tsx` (990), `CalculationResultEditor.tsx` (983), `MaliParametrelerPage.tsx` (966), `TrafficDashboard.tsx` (944), `TaxCalendarPage.tsx` (999), `CalcForm.tsx` (910), `ScanModal.tsx` (912), `Dashboard.tsx` (863) — 800+ satır.

### 16. ♿ Erişilebilirlik — Klavye Erişilemez Hücreler

`YIFEndeksPage.tsx:610` ve `TUFEEndeksPage.tsx:555` — tıklanabilir `<td>` hücreleri `role="button"`/`tabIndex`/`onKeyDown` olmadan. Klavye ile erişilemez.

### 17. 🔗 Hardcoded Production URL

`vite.config.ts:47` — `VITE_API_URL` fallback olarak `https://financialcalcpro.vercel.app/api` hardcoded. Üretim domaini `VITE_API_URL` eksik her bundle'a sızıyor. `api.ts:58` ve `queryClient.ts:24,92`'de de duplicated dev host.

### 18. 📋 Supabase config.toml — Boilerplate + Scheme Mismatch

`supabase/config.toml` çoğunlukla düzenlenmemiş default template. `site_url = "http://..."` ama `additional_redirect_urls` `https://...` — scheme uyumsuzluğu.

### 19. 📝 Duplike API Client Base-URL Çözümleme

`client/src/lib/api.ts:57–84` ve `client/src/lib/queryClient.ts:22–38,90–106` aynı base-URL resolution mantığını **duplicated** implement ediyor. Diverjans riski.

### 20. 🤖 Dependabot Workflow Ama Config Yok

`.github/workflows/dependabot-auto-merge.yml` var ama `.github/dependabot.yml` config dosyası yok — Dependabot muhtemelen aktif değil. Ayrıca repo root'ta `AGENTS.md` yok (proje konvansiyonuna göre olmalı).

---

## ✅ GÜÇLÜ YANLAR

| Alan                       | Durum                                                                                                                                                                              |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **TypeScript strict mode** | ✅ Açık, 0 tip hatası                                                                                                                                                              |
| **Güvenlik middleware**    | ✅ Helmet (CSP/HSTS/X-Frame), strict CORS (origin allowlist), CSRF (double-submit cookie), rate limiting (4 profil), JWT + bcrypt+pepper                                           |
| **XSS koruması**           | ✅ Tüm `dangerouslySetInnerHTML` kullanımlarında DOMPurify sanitization (`CalculationDetail.tsx:810`, `BlogDetailContent`, `BlogForm`, `PythonCalculator` vb.)                     |
| **Bundle optimizasyon**    | ✅ Code-splitting (React.lazy tüm sayfalar), manualChunks, terser `drop_console`, visualizer                                                                                       |
| **Mobil/PWA**              | ✅ PWA install, service worker, haptik feedback, safe-area, BottomNav, offline banner, push notifications (VAPID) — `usePushNotifications` ve `useHapticFeedback` temiz implemente |
| **Docker**                 | ✅ 3-stage build, `node:20-alpine`, non-root user (nodejs:1001), `tini` PID 1, HEALTHCHECK                                                                                         |
| **CI/CD**                  | ✅ GitHub Actions: static-analysis → test + build → bundle-budget → docker                                                                                                         |
| **Hata yönetimi**          | ✅ `AppError` hiyerarşisi + `asyncHandler` + global error handler (production'da stack gizleme, requestId)                                                                         |
| **Soft delete**            | ✅ `deleted_at` pattern, kullanıcı silme/geri yükleme                                                                                                                              |
| **RLS-aware**              | ✅ Request-scoped Supabase client (`bindSupabaseClient`), RLS hardening migrasyonları (`migrations/005`, `009`)                                                                    |
| **Winston logger**         | ✅ Yapılandırılmış loglama mevcut (tutarlı kullanım gerekse de)                                                                                                                    |
| **Erişilebilirlik**        | ✅ Skip-link, `aria-label` (96), `role=` (37), `alt=` (42), `aria-current`, `a11y-improvements.css`, `lang="tr-TR"`                                                                |
| **Önbellekleme**           | ✅ HTTP cache (ETag/304), LRU+TTL cache-manager, client-side persistent query cache (quota korumalı)                                                                               |
| **Dokümantasyon**          | ✅ README (160 satır), `docs/` (8 dosya), API docs                                                                                                                                 |

---

## 🧹 PROJE HİJYENİ (Kök Dizin Kirliliği)

Repo kök dizini ciddi kirlilik içeriyor — **hepsi git'e commitlenmiş ve runtime'da kullanılmıyor**:

| Tür                 | Adet    | Durum                                                                                                                                                                          |
| ------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `.html` (kök)       | **127** | Legacy hesaplayıcı HTML'leri — React app'i tarafından **hiç referans verilmiyor** (grep: 0 eşleşme). Veriler DB `custom_html` kolonuna ingested edildikten sonra terk edilmiş. |
| `.md` (kök)         | **60**  | Çoğu one-off audit/fix/status raporu (geçici iş logları). Gerçek dokümanlar `docs/` altında.                                                                                   |
| `.mjs`/`.cjs` (kök) | **~44** | One-off fix/redesign/fetch/update scriptleri (`fix-print.cjs`, `redesign-*.mjs`, `*-update.mjs`, `fetch-*.html`). Root HTML'leri **üreten** scriptler.                         |
| `.bat`              | 3       | `kill-port.bat`, `restart-server.bat`, `run_mysql_fix.bat`                                                                                                                     |

**Bulgu:** Root HTML'leri çalışma zamanının parçası değil. Vite `root: client/` olduğundan `publicDir: client/public/`'dir — kök HTML'leri asla statik serve edilmez. Yalnızca `client/public/calculators/sigara-malamati.html` referans veriliyor.

**Çözüm:** 127 HTML + ~50 geçici MD + ~44 one-off script'i `git rm` ile silin; `.gitignore`'a hyphenated pattern'ler ekleyin (`fix-*.cjs`, `redesign-*.mjs`, `*-update.mjs`, `*-current.html` vb.).

---

## ❌ ÖNCEKİ RAPORDAKİ YANLIŞ TESPİTLER

| Önceki İddia                                    | Gerçek                                                                                                                                        |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| "api/index.ts'de **1378+ console.log**"         | ❌ Yanlış. Gerçekte **28 `console.log`** (toplam 66 `console.*`)                                                                              |
| "Unused **server/src/** dizini (~40+ dosya)"    | ❌ Yanlış. `server/src/` **mevcut değil** (glob: 0 dosya)                                                                                     |
| "WebSocket server pasif, ioredis kullanılmıyor" | ⚠️ Kısmen doğru. WebSocket devre dışı (`websocket-server.ts:87`) ama `ioredis` `rateLimiter.ts` ve `redis-email-queue.ts`'te **kullanılıyor** |
| "Production Hazırlık %85"                       | ❌ Aşırı iyimser. Yetki açığı nedeniyle **~%80**                                                                                              |

---

## 🎯 ÖNERİLEN EYLEM PLANI

| Öncelik   | İşlem                                                                   | Tahmini Süre | Etki                                    |
| --------- | ----------------------------------------------------------------------- | ------------ | --------------------------------------- |
| 🔴 Kritik | `/api/admin` gate'ine `requireRole('admin')` ekle                       | 1–2 saat     | Privilege escalation kapatılır          |
| 🟠 Yüksek | `api/index.ts`'de RLS-aware client'a geç + server modüllerini import et | 4–8 saat     | RLS bypass kapatılır, duplikasyon biter |
| 🟠 Yüksek | `PullToRefreshWrapper` touch handler'ları bağla                         | 10 dakika    | Mobil özellik çalışır                   |
| 🟠 Yüksek | `incrementViewCount`/`incrementTrafficStats` atomic RPC'ye çevir        | 1–2 saat     | Race condition giderilir                |
| 🟡 Orta   | Migrasyon dizinlerini `supabase/migrations/` altında birleştir          | 2–3 saat     | Tek source of truth                     |
| 🟡 Orta   | Hardcoded veri setlerini DB'ye taşı                                     | 1 gün        | Yıllık bakım otomatikleşir              |
| 🟡 Orta   | Tüm server `console.*`'ı Winston logger'a çevir                         | 2–3 saat     | Log tutarlılığı                         |
| 🟡 Orta   | `vercel.json` CSP'yi sıkılaştır (`unsafe-inline`/`unsafe-eval` kaldır)  | 1 saat       | XSS koruması                            |
| 🟢 Düşük  | Root clutter'ı temizle (127 HTML + scriptler) + `.gitignore`            | 30 dakika    | Repo hijyeni                            |
| 🟢 Düşük  | ESLint hook kurallarını aç, `noUnusedLocals` aç                         | 1 saat       | Kod kalitesi                            |
| 🟢 Düşük  | E2E'yi CI'ya ekle + `npm test` script ekle                              | 1 saat       | Test güvenliği                          |
| 🟢 Düşük  | `AGENTS.md` oluştur (build/lint/test komutları ile)                     | 15 dakika    | Konvansiyon                             |

---

## 📈 SONUÇ

FinancialCalcPro, **olgun ve güvenlik bilincine sahip** bir mimariye sahip (Helmet, CORS, CSRF, rate-limit, DOMPurify, RLS, bcrypt+pepper). TypeScript 0 hata ve lint temiz. Ancak **tek bir kritik yetki açığı** (`/api/admin` role kontrolü eksik) production'ı engelliyor. Bu düzeltildikten sonra, orta/ düşük öncelikli sürdürülebilirlik sorunları (hardcoded veriler, migration fragmentasyonu, root clutter) kademeli olarak ele alınmalıdır.

**Mevcut durumda production'a ÇIKMAMALIDIR** — yalnızca Kritik #1 düzeltilene kadar.

---

**Rapor Hazırlayan:** Bağımsız Fullstack Denetim
**Yöntem:** tsc + eslint statik analizi, 3 paralel derinlemesine kod incelemesi (backend / frontend / hijyen)
**Son Güncelleme:** 15 Temmuz 2026
