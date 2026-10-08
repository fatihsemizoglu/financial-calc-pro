# Genel Sağlık Kontrolü Raporu — FinancialCalcPro

**Tarih:** 18 Eylül 2026
**Kapsam:** `main` branch, commit `b208db4` + commit edilmemiş Phase 6 çalışması
**Ortam:** Windows / Node.js (yerel), npm bağımlılıkları yüklü (`node_modules` mevcut)
**Yöntem:** Statik analiz + gerçek build + gerçek test çalıştırması (varsayım yok, tüm sonuçlar komut çıktısıdır)

> Bu rapor bir inceleme raporudur: **hiçbir kaynak kod dosyası değiştirilmedi.**

---

## 1. Yönetici Özeti

| Alan                               | Durum | Not                                                 |
| ---------------------------------- | ----- | --------------------------------------------------- |
| TypeScript typecheck (`check`)     | ✅    | Hatasız                                             |
| ESLint (`lint`)                    | ❌    | 1 error (prettier) → **CI static-analysis kırılır** |
| Prettier (`format:check`)          | ❌    | 5 dosya uyumsuz                                     |
| Unit testler (`vitest run`)        | ✅    | 64 dosya / **820 test** tamamı geçti                |
| Coverage (`test:coverage`)         | ✅    | %26,48 stmts (eşik %25)                             |
| Production build (`npm run build`) | ✅    | Client 24,17 s · server bundle 489,3 kB             |
| Bundle budget (`bundle:budget`)    | ❌    | 1 ihlal: `main-*.js` 68 KB > 20 KB                  |
| Secret sızıntı taraması            | ✅    | Temiz, `.env*` gitignore'da                         |
| E2E (Playwright)                   | ⚪    | Çalıştırılmadı (canlı sunucu gerektirir)            |

**Sonuç:** Uygulama işlevsel olarak sağlıklı (typecheck + 820 test + build temiz). Ancak
**CI iki noktadan kırmızıya düşer**: (1) lint hatası, (2) bundle budget ihlali.
Ayrıca üretimde kullanıcıyı etkileyen **kırık bağlantı** ve **tip/lint kapsamı dışında kalan
Vercel handler'ı** olmak üzere iki yapısal risk tespit edildi.

---

## 2. Bulgular (öncelik sırasıyla)

### 🔴 P1-1 — Lint hatası CI'ı bloke ediyor (1 error) — ✅ DÜZELTİLDİ

- **Dosya:** `server/test/lib/user-tax-reminders.test.ts:2`
- **Kural:** `prettier/prettier` (error) — çok satırlı import tek satıra indirilmeli
- **Kanıt:** `npx eslint '**/*.{ts,tsx}' --max-warnings=500` →
  `✖ 1 problem (1 error, 0 warnings)`
- **Etki:** `.github/workflows/ci.yml` → `static-analysis` job'u `npm run lint` adımında fail eder;
  bu job `test`, `build`, `security-audit` job'larının `needs`'i olduğu için **tüm pipeline durur**.
- **Düzeltme:**
  ```powershell
  npx eslint server/test/lib/user-tax-reminders.test.ts --fix
  ```

### 🔴 P1-2 — Bundle budget ihlali: entry chunk bütçesi eşleşmiyor — ✅ DÜZELTİLDİ

- **Kanıt:** `npm run bundle:budget` →
  `❌ Violations: 1` → `main-DvOf3zEW.js: 68 KB > 20 KB budget (+48 KB)`
  (114 chunk, toplam 1130 KB gz)
- **Kök neden:** `vite.config.ts` (satır 166-169) embed widget için ikinci bir giriş noktası
  tanımlıyor ve giriş anahtarı `main` olduğu için entry chunk artık `main-*.js` olarak üretiliyor.
  Ancak `scripts/check-bundle.ts` içindeki `DEFAULT_BUDGETS` listesinde entry için tanımlı kalıp
  `{ pattern: 'index', maxGzKB: 85 }`. `matchChunk()` ilk eşleşen bütçeyi kullandığı için
  `main-*.js` bu kalıba **uymuyor** ve listenin sonundaki catch-all
  `{ pattern: '*', maxGzKB: 20 }` bütçesine düşüyor.
- **Yan etki:** `index` bütçesi (85 KB) artık ölü kural; `main` bütçesi hiç yok.
- **Etki:** CI'ın `bundle-budget` job'u (main push + tag) `build:client` sonrası fail eder.
  `server/test/bundle-budget.test.ts` (13 test) bu hatayı yakalamıyor çünkü yalnızca
  `checkBudget/matchChunk` fonksiyonlarını sentetik isimlerle test ediyor, gerçek `dist/`'i taramıyor.
- **Düzeltme önerisi (`scripts/check-bundle.ts`, `index` satırının yerine):**
  ```ts
  { pattern: 'main', maxGzKB: 85, description: 'Main entry bundle (client/index.html)' },
  { pattern: 'embed', maxGzKB: 25, description: 'Embed widget entry (client/embed.html)' },
  ```
  (İki giriş noktası olduğu için `embed-*.js` de artık catch-all'a düşüyor; ayrı bütçe verilmesi önerilir.)

### 🟠 P2-1 — Kırık bağlantı: `/hesapla/...` vs gerçek rota `/hesaplama/:slug` — ✅ DÜZELTİLDİ

- **Dosya:** `shared/tax-calendar-data.ts` — `link` alanları
  (örn. `'/hesapla/kdv-hesaplama'`, `'/hesapla/damga-vergisi'`, `'/hesapla/gelir-vergisi'` …)
- **Gerçek rota:** `client/src/App.tsx:218` → `/hesaplama/:slug`
- **Doğrulama:** Kod tabanında `/hesapla/` yalnızca bu dosyada geçiyor; sunucu tarafında
  (`server/**`) veya client rotalarında `/hesapla/*` → `/hesaplama/*` yönlendirmesi **yok**.
- **Etki (2 yer):**
  1. `client/src/pages/TaxCalendarPage.tsx:986-990` — "İlgili Hesaplayıcı" butonu 404/NotFound'a gider (mevcut durum, commit `156b051`'den beri).
  2. **Phase 6 (yeni):** push bildirimi gövdesindeki `url` alanı `def.link`'ten geliyor
     (`server/lib/user-tax-reminders.ts:251`). Bildirime tıklayan kullanıcı kırık sayfaya düşer;
     fallback yalnızca `link` boş olduğunda (`''` → `null` → `'/vergi-takvimi'`) devreye giriyor.
- **Düzeltme:** `shared/tax-calendar-data.ts` içindeki tüm `'/hesapla/` öneklerini
  `'/hesaplama/` yapın (veya `server/app.ts`'e kalıcı 301 yönlendirmesi ekleyin).
  Not: `'/hesaplamalar'` liste rotası ayrıdır, etkilenmez.

### 🟠 P2-2 — `api/index.ts` (Vercel handler) hiçbir statik analizden geçmiyor — ✅ DÜZELTİLDİ

- **tsconfig.json** `include`: `client/src/**/*`, `shared/**/*`, `server/**/*` → **`api/**` yok\*\*
- **.eslintrc.json** `ignorePatterns`: aralarında **`api/`** var → ESLint de atlıyor
- **Etki:** Bu turda `api/index.ts`'e eklenen **+154 satır** (Phase 6 tax-reminders GET/POST/DELETE,
  cron handler) tip kontrolü ve lint'ten geçmiyor. Örn. `Record<string, any>` kullanımları,
  `res.json` tipleri ve import yolları yalnızca Vercel build sırasında doğrulanır.
- **İkincil risk — kod tekrarı/drift:** Aynı iş mantığı iki yerde ayrı yazılmış:
  - `server/routes/user-tax-reminders.ts` → Zod (`reminderBodySchema`, `deleteSchema`) + `resolveVerifiedEndpoint` + `resolveBeyanname`
  - `api/index.ts:3618-3748` → elle doğrulama + `BEYANNAMELER.find(...)`
    Kurallar (max uzunluk, `https://` öneki, `daysBefore` aralığı) kopyalanmış; ileride biri
    güncellenip diğeri unutulursa Express ve Vercel davranışı ayrışır.
- **Düzeltme önerisi:** `api/**`'i tsconfig `include`'a ve lint kapsamına alın (gerekirse ayrı
  `tsconfig.api.json` + `npm run check:api`), ya da ortak doğrulama/kayıt mantığını
  `server/lib/user-tax-reminders.ts` içinde tutup iki ortamdan da çağırın.

### 🟡 P3-1 — `format:check` 5 dosyada başarısız

`npx prettier --check '**/*.{ts,tsx,json,css,md}'` çıktısı:

```
[warn] AGENTS.md
[warn] api/index.ts
[warn] client/src/components/TaxCalendarReminderButton.tsx
[warn] server/test/lib/user-tax-reminders.test.ts
[warn] vercel.json
Code style issues found in 5 files.
```

Beşi de commit edilmemiş/az önce eklenen dosyalar. CI bu adımı çalıştırmıyor ama
`npm run fullstack:check` yerelde kırmızı olur. Düzeltme:
`npx prettier --write AGENTS.md api/index.ts client/src/components/TaxCalendarReminderButton.tsx server/test/lib/user-tax-reminders.test.ts vercel.json`

### 🟡 P3-2 — Dokümantasyon sapması

| Doküman ifadesi                                                | Gerçek durum                                                    |
| -------------------------------------------------------------- | --------------------------------------------------------------- |
| AGENTS.md: "route handlers (17 files)"                         | `server/routes/` altında **23** `.ts` dosyası                   |
| AGENTS.md: `npm run check` → `tsc --noEmit`                    | `package.json` → `"check": "tsc"` (noEmit tsconfig'ten geliyor) |
| AGENTS.md: `npm run dev` port 5555                             | Doğru (doğrulandı, `server/index-dev.ts` akışı)                 |
| docs/BUNDLE.md: initial bundle "~190 KB gz", entry adı `index` | Güncel: entry `main` (68 KB gz), toplam 114 chunk / 1130 KB gz  |
| docs/BUNDLE.md "YAPILACAK: jspdf + html2canvas dynamic import" | Tamamlanmış (ayrı lazy chunk'lar, `jspdf.es.min` 125 KB gz)     |

Etki: yalnızca dokümantasyon; yeni geliştirici/agent yanlış varsayımla iş yapabilir.

### 🟡 P3-3 — Yeni gönderim motorunun test kapsamı düşük

- `npm run test:coverage` genel sonucu: **%26,48 stmts / %29,37 branch / %23,97 funcs / %26,8 lines** → eşikleri (25/25/20/25) geçti, yani CI yeşil.
- Ancak `server/lib/user-tax-reminders.ts` → **%11,23 stmts** (`69-290` satırları kapsam dışı).
- Test dosyası yalnızca saf yardımcıları (`dayDiff`, `toDateString`, `resolveBeyanname`) doğruluyor.
  `processUserTaxReminders`'ın asıl kritik dalları test edilmiyor: dedupe (`tax_reminder_log`),
  tercih filtresi entegrasyonu, `skippedNoDeadline`, yıl dönümü (`year + 1`) taraması.
- Öneri: `runWithServiceRole` ve supabase mock'larıyla (`server/test/storage/*.test.ts` deseni)
  4-5 senaryo eklenmesi. `push-quiet-hours.test.ts` mevcut örnek olarak kullanılabilir.

### 🔵 P4 — Düşük öncelikli gözlemler

- **Konsol kullanımı (server konvansiyonu):** AGENTS.md "server kodunda `console.*` yerine `logger`
  kullan" diyor. `api/index.ts:671` (`console.error('Body parse error:', e)`) hâlâ konsol kullanıyor;
  dosya lint kapsamı dışında olduğu için fark edilmiyor. `scripts/*` ve `client/public/sw.js`
  için konsol kullanımı normal kabul edilebilir.
- **Coverage ratchet yorumu:** `vitest.config.ts` eşikleri "asla düşürme" notu taşıyor; %26,5
  taban, P3-3'teki eksik testlerle kolayca yukarı çekilebilir.
- **E2E:** 4 spec (`tests/e2e/accessibility|custom-html|homepage|pages.spec.ts`). Bu kontrolde
  çalıştırılmadı (canlı sunucu + port 5555 gerektirir). `.playwright-mcp/` ve `playwright-report/`
  klasörleri repo kökünde duruyor, `.gitignore` kapsamı kontrol edilmeli.
- **`dist/` durumu:** Build sonrası `dist/public/assets/js/main-DvOf3zEW.js` ve `dist/index.js`
  (489,3 kB) üretildi; `dist/` gitignore'da, commit riski yok.

---

## 3. Doğrulama Matrisi (komut → sonuç)

| #   | Komut / kontrol                                         | Sonuç                                                                                                                                                        |
| --- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | `git status --short`                                    | 9 modifiye + 5 yeni (Phase 6) — hiçbiri commit edilmemiş                                                                                                     |
| 2   | `npm run check` (`tsc`)                                 | ✅ Çıktı yok, exit 0                                                                                                                                         |
| 3   | `npx eslint '**/*.{ts,tsx}' --max-warnings=500`         | ❌ 1 error (prettier), 0 warning                                                                                                                             |
| 4   | `npx prettier --check ...`                              | ❌ 5 dosya                                                                                                                                                   |
| 5   | `npx vitest run`                                        | ✅ 64 dosya / 820 test passed / 28,0 s                                                                                                                       |
| 6   | `npm run test:coverage`                                 | ✅ 64 dosya passed / 15,6 s / %26,48 stmts (eşik %25)                                                                                                        |
| 7   | `npm run build`                                         | ✅ Vite 24,17 s · esbuild `dist/index.js` 489,3 kB                                                                                                           |
| 8   | `npm run bundle:budget`                                 | ❌ 1 ihlal: `main-DvOf3zEW.js` 68 KB > 20 KB                                                                                                                 |
| 9   | Secret tarama (`git grep` JWT/`eyJ`/`sk-`/service_role) | ✅ Eşleşme yok                                                                                                                                               |
| 10  | `git check-ignore -v .env.local .env`                   | ✅ `.gitignore:159 .env*` ile ignored                                                                                                                        |
| 11  | `client/public/llms.txt` (yeni)                         | ✅ 2773 B, geçerli UTF-8 (BOM yok), içerik doğru                                                                                                             |
| 12  | `client/public/robots.txt` (yeni GEO bölümü)            | ✅ 12 AI crawler kuralı; CCBot hariç hepsi `Allow: /`                                                                                                        |
| 13  | Kaldırılan özellik kalıntısı taraması                   | ✅ `monteCarlo` / `bes-simulasyon` / `bordro` referansı yok (yalnızca ilgisiz "bordro" metinleri)                                                            |
| 14  | Express ↔ Vercel uç nokta paritesi (Phase 6)            | ✅ `GET/POST/DELETE /api/tax-reminders` + `/api/cron/process-user-tax-reminders` her ikisinde mevcut                                                         |
| 15  | Migration tutarlılığı                                   | ✅ `supabase/migrations/20260918000000_015_...sql` — `UNIQUE(endpoint,tax_type)` upsert `onConflict` ile uyumlu, RLS `FORCE`, service_role grant, FK cascade |
| 16  | `server/routes.ts` cron kaydı                           | ✅ Saatlik `setInterval` + startup'ta bir kez (`_cronIntervals` temizliğine dahil)                                                                           |
| 17  | `vercel.json` crons                                     | ✅ `0 6 * * *` → `/api/cron/process-user-tax-reminders` (≈09:00 TSİ)                                                                                         |
| 18  | Phase 5 tercih filtresi entegrasyonu                    | ✅ `filterSubscriptionsByPreferences(subs,'reminder')`, fail-open, sayaçlar loglanıyor                                                                       |
| 19  | E2E (Playwright)                                        | ⚪ Çalıştırılmadı (canlı sunucu gerekir)                                                                                                                     |

`vitest.config.ts` env'i ve mock'lar ile çalıştığı için sonucu etkilemez.

---

## 4. Önerilen Aksiyon Planı

| Öncelik | Aksiyon                                                                            | Dosya / Komut                                                    | Süre   |
| ------- | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------ |
| 1       | Lint hatasını düzelt (CI'yı açar)                                                  | `npx eslint server/test/lib/user-tax-reminders.test.ts --fix`    | 1 dk   |
| 2       | Entry chunk bütçesini güncelle (`main` + `embed` kalıpları)                        | `scripts/check-bundle.ts` (`DEFAULT_BUDGETS`)                    | 5 dk   |
| 3       | `/hesapla/...` → `/hesaplama/...` düzeltmesi (10 `link` + push deep link'leri)     | `shared/tax-calendar-data.ts`                                    | 10 dk  |
| 4       | Tüm dosyaları Prettier ile hizala                                                  | `npm run format` (veya 5 dosyaya `--write`)                      | 2 dk   |
| 5       | `api/**`'i tip kontrolü + lint kapsamına al; ortak doğrulama mantığını tekilleştir | `tsconfig.json` (`include`), `.eslintrc.json` (`ignorePatterns`) | 1-2 sa |
| 6       | `processUserTaxReminders` için mock tabanlı test ekle (dedupe + tercih filtresi)   | `server/test/lib/user-tax-reminders.test.ts`                     | 1-2 sa |
| 7       | AGENTS.md route sayısı / `check` script'i ve `docs/BUNDLE.md` güncelle             | `AGENTS.md`, `docs/BUNDLE.md`                                    | 10 dk  |
| 8       | E2E paketini canlı sunucu ile çalıştır ve raporu arşivle                           | `npm run dev` + `npm run test:e2e`                               | 15 dk  |

Aksiyon 1+2+4 uygulandığında CI (`static-analysis` + `test` + `build` + `bundle-budget`)
yeniden yeşil olur. Aksiyon 3 ise kullanıcıya dokunan tek gerçek fonksiyonel kusuru giderir.

---

## 5. Ek — Phase 6 (commit edilmemiş çalışma) değerlendirmesi

| Boyut               | Değerlendirme                                                                                                                                                                 |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mimari              | ✅ Express + Vercel çift ortam deseni doğru uygulanmış (mevcut legal-updates/api-keys deseniyle tutarlı)                                                                      |
| Veri modeli         | ✅ `user_tax_reminders` + `tax_reminder_log`, `UNIQUE(endpoint, tax_type)`, RLS `FORCE`, FK cascade, `set_updated_at` tetikleyicisi                                           |
| Güvenlik            | ✅ `X-Push-Endpoint` header abonelikle doğrulanıyor (başka cihazın kaydı okunamaz/silinemez); cron `x-vercel-cron` / `CRON_SECRET` ile korunuyor; Zod ile doğrulama (Express) |
| Tercih entegrasyonu | ✅ Phase 5 filtresi `reminder` kategorisi + sessiz saatler; fail-open; `skippedCategory`/`skippedQuietHours` raporlanıyor                                                     |
| Dayanıklılık        | ✅ `dayDiff` gün hassasiyetli (saat dilimi kaymasına bağışık), `year + 1` ile yıl dönümü güvenliği, log dedupe ile çift gönderim engeli                                       |
| UI                  | ✅ İzin akışı + 1/3/7 gün seçici + kaldırma; `isPushSupported()` ile desteklenmeyen tarayıcıda gizli                                                                          |
| Eksikler            | ⚠️ Gönderim motoru test edilmiyor (P3-3); Vercel handler'ı statik analiz kapsamı dışında (P2-2); push `url`'i kırık `/hesapla/` önekini kullanıyor (P2-1)                     |

**Genel kanı (ilk kontrol):** Phase 6 işlevsel olarak tamamlanmış ve konvansiyonlara uygun; üretime
almadan önce P2-1 (kırık deep link), P1-1 (lint) ve P1-2 (bundle budget) maddelerinin kapatılması gerekiyordu.

---

## 6. Uygulanan Düzeltmeler ve Son Doğrulama (Phase 7)

Tüm bulgular (P1-1, P1-2, P2-1, P2-2, P3-1, P3-2, P3-3) uygulandı ve aşağıdaki komutlarla doğrulandı.

| #   | Bulgu              | Uygulanan düzeltme                                                                                                                                                                                                                    | Dosya(lar)                                                                                                                                                                                   |
| --- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | P1-1 lint          | Import tek satıra indirildi (prettier)                                                                                                                                                                                                | `server/test/lib/user-tax-reminders.test.ts`                                                                                                                                                 |
| 2   | P1-2 budget        | `index` → **`main` (85 KB)** + **`embed` (25 KB)**; yeni `resolveBudget()` (ilk eşleşen kazanır) ve regresyon testleri                                                                                                                | `scripts/check-bundle.ts`, `server/test/bundle-budget.test.ts`                                                                                                                               |
| 3   | P2-1 link          | 11 iç bağlantı `/hesapla/...` → `/hesaplama/...` (push derin link'leri dahil) + veri tutarlılık testi                                                                                                                                 | `shared/tax-calendar-data.ts`, test                                                                                                                                                          |
| 4   | P2-2 kapsam        | `api/**/*` tsconfig `include`'a eklendi; `api/` lint ignore'dan çıkarıldı; `noUncheckedIndexedAccess` hatası ve 8 lint hatası giderildi; iç fonksiyonlar `const` ok fonksiyonuna çevrildi                                             | `tsconfig.json`, `.eslintrc.json`, `api/index.ts`                                                                                                                                            |
| 5   | P3-1 format        | 5 dosya Prettier ile hizalandı                                                                                                                                                                                                        | AGENTS.md, api/index.ts, vercel.json, TaxCalendarReminderButton.tsx, test                                                                                                                    |
| 6   | P3-2 doküman       | Phase 7 bölümü, routes sayısı 23, `check` script açıklaması, BUNDLE.md tamamen güncellendi                                                                                                                                            | `AGENTS.md`, `docs/BUNDLE.md`                                                                                                                                                                |
| 7   | P3-3 test          | `processUserTaxReminders` için 12 yeni test (dedupe, tercih filtresi, sessiz saat, gönderim hatası, bilinmeyen tür, abonelik yokluğu, hata yolu)                                                                                      | `server/test/lib/user-tax-reminders.test.ts`                                                                                                                                                 |
| 8   | P4 lint uyarıları  | `api/index.ts`'teki **7 uyarı** giderildi: kullanılmayan `baseUrl` parametresi, ölü `camelObjToSnake`/`camelToSnake` fonksiyonları, kullanılmayan `data`/`today`/`userId`/`count`/`lastError`                                         | `api/index.ts`                                                                                                                                                                               |
| 9   | P4 console→logger  | **139 `console.*` çağrısı** `logger`'a taşındı; eksik `logger` import'ları eklendi                                                                                                                                                    | `api/index.ts`, `server/lib/hot-reload.ts`, `server/index-hot-reload.ts`, `server/lib/websocket-server.ts`, `server/test-hot-reload.ts`                                                      |
| 10  | P4 logger kalitesi | `logger` console uyumlu proxy'ye dönüştürüldü (`formatLogArgs`): prefix kaybı ve çok-argüman bozulması giderildi, Error→stack, döngüsel referans güvenliği, `vi.spyOn` uyumu; +8 test                                                 | `server/lib/logger.ts`, `server/test/lib/logger.test.ts`                                                                                                                                     |
| 11  | P6 env yükleme     | Merkezî `server/lib/env.ts` (yan etkili modül): `.env` + `.env.local` birleştirir, `.env.local` yüksek öncelik, shell/Docker/Vercel değerleri ezilmez; dev entrypoint'lerinde **ilk import**; arama listelerine `.env.local`; +7 test | `server/lib/env.ts`, `server/test/lib/env.test.ts`, `server/index-dev.ts`, `server/index-hot-reload.ts`, `server/database.ts`, `server/lib/supabase-pool.ts`, `api/index.ts`, `.env.example` |

### P6 — `npm run dev` yerel ortamda hiç başlamıyordu (düzeltildi)

Sağlık kontrolünün son adımı olan **gerçek çalıştırma testinde** ortaya çıktı:

- **Belirti:** `npm run dev` → `Error: JWT_SECRET is required but was not provided` (`server/lib/auth.ts:21`); süreç daha modül yüklenirken çöküyordu.
- **Kök neden 1 — dosya adı:** Sunucu yalnızca `.env` arıyordu; bu workspace'te yalnızca `.env.local` var (`.gitignore`'da; proje scriptleri — `scripts/reset-admin-direct.mjs`, `scripts/fix-broken-custom-html.ts` — `.env.local` kullanıyor). Vite istemci tarafı `.env.local`'ı otomatik yüklediği için sorun gizli kalmıştı.
- **Kök neden 2 — import sırası:** `server/index-dev.ts` içindeki `dotenv.config()` çağrısı modül **gövdesindeydi**; ESM'de statik `import`'lar gövdeden önce değerlendirildiği için `./app` grafiğindeki `lib/auth.ts` env hazır olmadan çalışıyordu. Bugüne dek çalışabilmesinin tek nedeni, `vite.config.ts`'in (statik import edildiği için daha erken değerlendirilip) `.env.development`/`.env.production` dosyalarını `process.env`'e yüklemesiydi.
- **Düzeltme:** `server/lib/env.ts` — entrypoint'lerin **ilk import'u** olarak çalışan yan etkili yükleyici (saf `applyEnvFiles()` fonksiyonu ile birim test edilebilir): `.env` → `.env.local` sırasıyla birleştirir, `process.env`'de önceden var olan değerleri korur.
- **Kanıt (runtime):** `npm run dev` → `✅ Application setup complete` + `serving on 0.0.0.0:5555`; `GET /health` → **200** `{"status":"healthy","database":{"connected":true}}`; `GET /ready` → **200** `{"ready":true,"checks":{"database":true,"environment":true}}`.
  (Not: Express'te sağlık ucu `/health`'tir; `/api/health` yalnızca Vercel handler'ında bulunur.)

### Doğrulama sonuçları (düzeltme sonrası, nihai)

| Kontrol                              | İlk durum           | Final                                              |
| ------------------------------------ | ------------------- | -------------------------------------------------- |
| `npm run check` (tsc, **api dahil**) | api kapsam dışıydı  | ✅ 0 hata                                          |
| `npm run lint`                       | ❌ 1 error          | ✅ **0 error, 0 warning**                          |
| `npx prettier --check` (tüm repo)    | ❌ 5 dosya          | ✅ Temiz                                           |
| `npx vitest run` / `test:coverage`   | 64 dosya / 820 test | ✅ **65 dosya / 852 test** (+32)                   |
| Coverage (All files)                 | %26,48 stmts        | ✅ **%28,35 stmts** / %31,05 branch (eşik geçti)   |
| Coverage yeni modüller               | —                   | ✅ `user-tax-reminders.ts` %76,40 · `env.ts` %92,3 |
| Coverage `user-tax-reminders.ts`     | %11,23 stmts        | ✅ **%76,40 stmts** / %67,79 branch                |
| `npm run build`                      | ✅                  | ✅ (Vite 24 s + esbuild, `dist/index.js` 490,5 kB) |
| `npm run bundle:budget`              | ❌ 1 violation      | ✅ **PASSED — 114/114 chunk, 0 violation**         |
| Runtime duman testi (`npm run dev`)  | ❌ başlamıyordu     | ✅ `GET /health` **200**, `GET /ready` **200**     |

### Kalan / kapsam dışı bırakılanlar (bilinçli)

- **`console.*` kullanımı:** Runtime kodu (api + server app/lib/routes) **tamamı temizlendi** — 139 çağrı
  `logger`'a taşındı. `server/` altında kalan tek `console` referansları:
  1. `server/app.ts` — yalnızca bir **yorum satırı** ("Use winston logger instead of console.log"), çağrı değil.
  2. `server/lib/logger.ts` — `formatLogArgs` dokümantasyon yorumları.
  3. Dört **tek seferlik göç scripti** (`server/migrate-blog-category.js`, `server/migrate-passwords.js`,
     `server/migrations/migrate_custom_html.js`, `server/migrations/run-004-feedback-source.js`):
     `.eslintignore`'da "Utility / one-off scripts (not part of runtime app)" olarak hariç tutulmuş,
     `console` çıktısı CLI arayüzü olan runtime dışı scriptler. `client/src/**` (browser) da kapsam dışı:
     AGENTS.md konvansiyonu server kodu içindir, client'ta ayrı `client/src/lib/logger.ts` sarmalayıcısı vardır.

- **YENİ BULGU (P5) — göç scriptlerinde 2 ölü/bozuk dosya:** Aynı taramada tespit edildi, **düzeltilmedi**
  (silme/arşivleme kararı sizin):
  1. `server/migrations/run-004-feedback-source.js` — `package.json` `"type": "module"` iken CommonJS
     `require()` kullanıyor → **çalıştırılamaz**. İşlevi yeni sistemde `migrations/20260714000000_004_add_feedback_source.sql`
     ile karşılanıyor.
  2. `server/migrations/migrate_custom_html.js` — `mysql2/promise` import ediyor, ancak `mysql2`
     `package.json`'da **yok** (proje MySQL'den PostgreSQL'e geçti) → **çalıştırılamaz**. İşlevi
     `migrations/20260714000000_002_add_custom_html_columns.sql` ile karşılanıyor.
     Öneri: repo konvansiyonuna uygun olarak `archive/` altına taşınması veya silinmesi (bu turda
     kapsam dışı bırakıldı; hiçbir kalite kapısını etkilemiyorlar).

- **Express ↔ Vercel doğrulama tekrarı (P2-2 ikincil riski):** Handler'lar artık tip
  kontrolünden geçiyor ama Zod/elle doğrulama kopyası duruyor. Ortak `server/lib` katmanına
  taşınması ayrı bir refactor (davranış riski taşır, bu turda yapılmadı).
- **Tax takvimindeki bazı slug'lar DB'de doğrulanamadı:** `migrations/008_create_email_engine.sql`
  kanonik `/hesaplama/<slug>` desenini doğruluyor (`/hesaplama/kira-vergisi`,
  `/hesaplama/gelir-vergisi`, `/hesaplama/emlak-vergisi` …). Ancak `muhtasar-beyanname`,
  `damga-vergisi`, `kurumlar-vergisi-hesaplama`, `motorlu-tasitlar-vergisi` slug'ları repo
  içindeki seed/migration'larda geçmiyor; üretim veritabanı bu ortamda mevcut olmadığı için
  hedeflerin varlığı **doğrulanamadı**. Öneri: bu 4 kayıt için üretimde
  `SELECT slug FROM calculations WHERE slug IN (...)` ile kontrol edilip, yoksa yeni
  hesaplayıcı slug'larıyla eşlenmesi veya link'in boş bırakılması (fallback
  `/vergi-takvimi` devreye girer).
- **E2E (Playwright):** Hâlâ çalıştırılmadı; canlı sunucu (`npm run dev`, port 5555) gerektirir.
  Öneri: `npm run dev` + `npm run test:e2e` ile ayrı bir oturumda doğrulanması.
