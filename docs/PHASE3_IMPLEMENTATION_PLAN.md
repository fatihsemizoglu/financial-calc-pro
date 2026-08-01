# Phase 3 — Uygulama Planı

Kullanıcı seçimi: **2, 3, 6, 7, 8, 9, 10, 11, 12, 13**

## Sıralı Uygulama Stratejisi

Önce istemci-tarafı, sonra sunucu-tarafı. Her özellik mevcut desenlere (shadcn/ui, react-query, wouter, api.ts) uygun.

### 3 — URL ile Paylaşma

- `client/src/lib/shareState.ts`: hesap durumunu `?d=<base64url+compress>` içinde encode/decode
- `CalculationDetail` & `CalcDetailForm` entegrasyonu: URL'den `d` parametresi okunup form doldurulur; "Paylaş" butonu (ShareCard mevcut) URL'yi üretir/kopyalar

### 6 — İlgili Hesaplamalar Akışı

- `client/src/components/RelatedCalculations.tsx`: aynı kategoriden diğer hesapların akış kartları (mevcut `relatedCalculations` query zaten var; bileşene taşınır + "Benzer Hesaplamalar" başlığı)

### 7 — Gömülebilir Widget (iframe)

- `EmbedWidget.tsx` geliştirme: otomatik yükseklik postMessage, embed kod kopyalama dialogu
- `EmbedCodeDialog.tsx`: `<iframe>` + `<script>` embed snippet üretimi

### 2 — PDF/Excel Çıktı

- `client/src/lib/excelExport.ts`: `exportCalculationExcel(...)` (exceljs)
- `CalculationDetail`'e "Excel İndir" butonu; `PdfReportDialog` yan yana

### 9 — Excel/CSV Toplu Veri Girişi

- `client/src/components/BulkInputDialog.tsx`: CSV/Excel yükle + örnek şablon indir; birden fazla satırı senaryo olarak işler
- `CalcDetailForm`'a "Toplu Giriş" düğmesi

### 10 — Scroll-Based Wizard UI

- `client/src/components/ScrollWizard.tsx`: kaydırmalı adım adım sihirbaz (istenen hesap formları için sarmalayıcı)

### 11 — Kamuya Açık API

- `server/routes/public.ts`: `X-API-Key` ile `registerPublicRoutes`
  - `GET /api/public/calculations` (listele)
  - `GET /api/public/calculations/:slug` (detay + örnek veri)
  - `POST /api/public/calculate` (hesapla)
- Swagger dokümantasyonu + `routes.ts` kaydı

### 8 — Otomatik Yasal Güncelleme Bildirimi

- Sunucu: `GET /api/legal-updates/latest` + admin `POST` (ayarlar tabanlı)
- `client/src/components/LegalUpdateBanner.tsx`: güncellenen yasal parametreleri duyurur

### 12 — TÜİK/Resmi İstatistik Görselleştirme

- `client/src/pages/TUİKİstatistikPage.tsx`: resmî istatistik görselleştirme (recharts), route + nav
- Sunucu: `GET /api/tuik/indicators` (veri kaynağı/statik veri + EVDS benzeri)

### 13 — BES Simülasyonu (derinleştirilmiş)

- `client/src/pages/BESPage.tsx`: devlet katkısı, vergi avantajı, fon dağılımı, projeksiyon grafikleri
- Route + nav

## Doğrulama

Her özellik sonrası: `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, sonunda `npm run build`.
