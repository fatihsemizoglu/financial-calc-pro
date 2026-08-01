# Git Diff Review — Frontend / Backend

**Tarih:** 2026-07-06  
**Kapsam:** Çalışma ağacındaki tracked diff + untracked dosyaların risk incelemesi

## Diff Özeti

- Tracked değişiklik: **31 dosya**
- Toplam değişim: **1990 ekleme / 471 silme**
- Untracked dosya sayısı yüksek: yeni frontend component/hook dosyaları, backend route/lib dosyaları, migration dosyaları ve `.kimchi/` çalışma çıktıları mevcut.
- `git diff --check` çalıştırıldı ve whitespace/error marker problemi üretmedi.

## Değişiklik Kategorileri

### Frontend

- Karşılaştırma sepeti eklentileri:
  - `client/src/contexts/ComparisonBasketContext.tsx`
  - `client/src/components/FloatingBasket.tsx`
  - `client/src/pages/Compare.tsx`
  - `client/src/pages/CalculationDetail.tsx`
- Push notification/PWA eklentileri:
  - `client/public/sw.js`
  - `client/src/hooks/usePushNotifications.ts`
  - `client/src/components/NotificationPermissionPrompt.tsx`
  - `client/src/components/NotificationSettings.tsx`
  - `client/src/pages/NotificationSettingsPage.tsx`
- Offline/senkronizasyon ve raporlama eklentileri:
  - `client/src/hooks/useOfflineCalculationSync.ts`
  - `client/src/lib/db.ts`
  - `client/src/lib/pdfExport.ts`
  - `client/src/components/PdfReportDialog.tsx`
- Kur/faiz widget eklentileri:
  - `client/src/hooks/useRates.ts`
  - `client/src/components/RateWidget.tsx`

### Backend

- RLS / request-scoped Supabase yaklaşımı güçlendirilmiş:
  - `server/database.ts`
  - `server/lib/authMiddleware.ts`
  - `server/storage/index.ts`
- Push notification API ve servisleri eklenmiş:
  - `server/routes/notifications.ts`
  - `server/lib/push-notifications.ts`
  - `migrations/006_create_push_notifications.sql`
- Kur/faiz veri altyapısı eklenmiş:
  - `server/routes/rates.ts`
  - `server/lib/rate-fetcher.ts`
  - `migrations/007_create_rates.sql`
- E-posta/newsletter/kampanya altyapısı genişletilmiş:
  - `server/lib/email.ts`
  - `server/lib/redis-email-queue.ts`
  - `server/lib/campaign-manager.ts`
  - `server/lib/tax-reminders.ts`
  - `server/routes/newsletter.ts`
  - `migrations/008_create_email_engine.sql`
- RLS policy fix migration eklenmiş:
  - `migrations/009_fix_rls_policies.sql`

### Shared / Build / Dependencies

- `shared/schema.ts`: newsletter, rate, tax reminder ve campaign tipleri eklendi.
- `package.json`: `web-push`, `@types/web-push`, `vapid:generate` scripti eklendi.
- `vite.config.ts`: `recharts@2.15.4` cursor import bug workaround plugin'i eklendi.

## Önemli Bulgular

### ✅ Genel Sağlık

- TypeScript kontrolü geçti.
- ESLint kontrolü geçti.
- Production build geçti.
- Bundle budget geçti.
- `git diff --check` temiz.

Bu, değişikliklerin derlenebilir ve temel kalite kontrollerinden geçer durumda olduğunu gösteriyor.

## Riskler ve İnceleme Notları

### 1. Yüksek Risk — `getSupabase()` artık context dışında hata fırlatıyor

`server/database.ts` değişikliği ile `getSupabase()` artık request-scoped client yoksa service-role client'a düşmek yerine hata fırlatıyor.

**Artı:** RLS güvenliği açısından daha doğru; yanlışlıkla service-role kullanımı azalır.  
**Risk:** Background worker, cron, seeding, health-check veya test kodları `runWithServiceRole()` içine alınmadıysa runtime'da patlayabilir.

Kontrol edilen yeni cron akışlarından bazıları doğru şekilde `runWithServiceRole()` kullanıyor:

- `fetchAndStoreRates()` ✅
- `processTaxReminders()` ✅
- `processScheduledCampaigns()` ✅
- push notification DB işlemlerinin çoğu ✅

Ancak dikkat edilmesi gereken yerler:

- `server/lib/email.ts` içinde `enqueueEmail()`, `processEmailQueue()` fallback DB queue ve `getQueueStats()` doğrudan `getSupabase()` çağırıyor. Bunlar request route içinden çağrıldığında sorun olmayabilir; fakat `server/routes.ts` içindeki 30 saniyelik interval `processEmailQueue(10)` çağırdığı için Redis yoksa ve Resend varsa DB fallback path context dışı çalışabilir.
- `server/lib/rate-fetcher.ts` içinde `getCurrentRates()` doğrudan `getSupabase()` kullanıyor; route handler içinden çağrıldığında request context sayesinde çalışır, cron için `fetchAndStoreRates()` zaten service-role içinde.
- `server/lib/campaign-manager.ts` içinde public yardımcılar (`getCampaigns`, `createCampaign`, `getCampaignStats`) doğrudan `getSupabase()` kullanıyor; route handler context'inde bekleniyor.

**Öneri:** Background/cron tarafından çağrılabilecek tüm DB fallback fonksiyonlarını açıkça `runWithServiceRole()` içine almak. Özellikle `processEmailQueue()` DB fallback yolu incelenmeli.

### 2. Orta/Yüksek Risk — Admin middleware kayıt sırası

`server/routes.ts` içinde `registerMediaRoutes(app)`, `registerNewsletterRoutes(app)`, `registerNotificationRoutes(app)` gibi route'lar, global `app.use('/api/admin', requireAuth)` middleware'inden önce register ediliyor.

Express'te middleware sırası önemlidir. Eğer bu route dosyaları içinde `/api/admin/...` endpoint'leri kendi içinde `requireAuth` ile korunmuyorsa, global middleware sonradan geldiği için bu endpoint'ler beklenen şekilde korunmayabilir.

**Özellikle kontrol edilmeli:**

- `server/routes/media.ts` içindeki `/api/admin/media`
- `server/routes/newsletter.ts` içindeki admin newsletter/campaign/queue endpoint'leri
- `server/routes/notifications.ts` içinde `/api/notifications/send` kendi içinde `requireAuth + requireRole('admin')` kullanıyor ✅

**Öneri:** Ya global admin middleware route registration'lardan önce alınmalı ya da her admin route içinde açıkça `requireAuth`/`requireRole` kullanılmalı.

### 3. Orta Risk — Service worker notification click URL eşleşmesi

`client/public/sw.js` içinde notification click handler şu kontrolü yapıyor:

```js
if (client.url === urlToOpen && 'focus' in client) {
  return client.focus();
}
```

`client.url` mutlak URL, `urlToOpen` çoğunlukla `/` veya relatif path olabilir. Bu durumda mevcut tab bulunamayabilir ve yeni pencere açılabilir.

**Öneri:** `new URL(urlToOpen, self.location.origin).href` ile normalize ederek karşılaştırmak.

### 4. Orta Risk — Push subscription CSRF / credentials tutarlılığı

`client/src/hooks/usePushNotifications.ts` içindeki subscribe/unsubscribe çağrıları raw `fetch` kullanıyor:

- `POST /api/notifications/subscribe`
- `DELETE /api/notifications/subscribe?...`

Backend'de global CSRF middleware aktif. Eğer CSRF middleware POST/DELETE isteklerinde `_csrf` cookie + header bekliyorsa bu raw fetch çağrıları CSRF hatası alabilir.

**Öneri:** Mutating API çağrılarında `apiRequest()` kullanmak veya en azından `credentials: 'include'` ve `X-CSRF-Token` header eklemek.

### 5. Orta Risk — `PushManager.subscribe` type cast

`applicationServerKey` şu şekilde cast edilmiş:

```ts
applicationServerKey: urlBase64ToUint8Array(publicKey) as unknown as string;
```

Runtime genellikle `BufferSource` kabul eder; string cast yalnızca TypeScript'i susturuyor. Çalışabilir, fakat tip olarak yanıltıcı.

**Öneri:** Tipi `BufferSource`/`ArrayBuffer` uyumlu biçimde düzeltmek.

### 6. Düşük/Orta Risk — PDF logo yükleme CORS

`client/src/lib/pdfExport.ts` içinde logo URL canvas'a çiziliyor. Remote logo CORS header sağlamazsa canvas taint olabilir ve logo sessizce düşebilir.

Kod try/catch içeriyor; bu engelleyici değil. Ancak marka logosu garanti isteniyorsa same-origin asset önerilir.

### 7. Düşük Risk — Untracked `.kimchi/` ve dokümantasyon çıktıları

`.kimchi/` altında çok sayıda rapor/runtime/review çıktısı untracked durumda.

**Öneri:** Bunlar repo'ya alınmayacaksa `.gitignore` kapsamına eklenmeli veya commit öncesi temizlenmeli.

## Merge Öncesi Önerilen Kontrol Listesi

- [ ] `server/lib/email.ts` içindeki cron/fallback DB queue path'lerini `runWithServiceRole()` açısından düzelt/teyit et.
- [ ] `/api/admin/*` route'larının tamamının registration sırası veya route-level auth ile korunduğunu doğrula.
- [ ] Push notification raw `fetch` çağrılarına CSRF/credentials desteği ekle veya `apiRequest()` kullan.
- [ ] Service worker notification URL karşılaştırmasını absolute URL ile normalize et.
- [ ] `.kimchi/` klasörünün commit edilip edilmeyeceğine karar ver.
- [ ] Migration dosyalarının hedef veritabanı ortamında sıralı uygulanacağını doğrula.

## Son Karar

Diff derlenebilir durumda ve otomatik kalite kontrollerinden geçiyor. Ancak güvenlik ve runtime kararlılığı açısından özellikle **admin route auth sırası**, **background job + `getSupabase()` context uyumu** ve **push notification CSRF uyumu** merge öncesi gözden geçirilmeli.
