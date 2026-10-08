# Bundle Analysis

Son build çıktısı (18 Eylül 2026, Phase 7 sonrası). Rakamlar `npm run build` + `npm run bundle:budget` çıktısından alınmıştır.

**Özet:** 114 chunk · toplam **1130 KB gz** · `npm run bundle:budget` → **114/114 passed, 0 violation**.

## 📊 Top 15 Chunk (gzip boyutuna göre sıralı)

| Chunk                     |    Raw | Gzipped | Bütçe (gz) | Kategori         | Yüklenme Zamanı\* |
| ------------------------- | -----: | ------: | ---------: | ---------------- | ----------------- |
| `tiptap-vendor`           | 462 KB |  144 KB |     170 KB | Admin (BlogForm) | Lazy              |
| `jspdf.es.min`            | 384 KB |  125 KB |     150 KB | PDF export       | Lazy              |
| `charts-vendor`           | 432 KB |  115 KB |     140 KB | Admin dashboard  | Lazy              |
| `main` (entry)            | 213 KB |   68 KB |      85 KB | Core             | Initial           |
| `html2canvas.esm`         | 202 KB |   48 KB |      55 KB | Share image      | Lazy              |
| `TrafficDashboard`        | 188 KB |   52 KB |      65 KB | Admin            | Lazy              |
| `index.es` (canvg)        | 160 KB |   53 KB |      60 KB | jspdf SVG (lazy) | Lazy              |
| `react-vendor`            | 143 KB |   46 KB |      55 KB | React            | Initial           |
| `Login`                   |  97 KB |   26 KB |      35 KB | Public page      | Lazy              |
| `CalculationDetail`       |  80 KB |   22 KB |      30 KB | Public page      | Lazy              |
| `ui-icons`                |  77 KB |   14 KB |      20 KB | Lucide           | Initial           |
| `CalculationResultEditor` |  67 KB |   20 KB |      25 KB | Admin (Tiptap)   | Lazy              |
| `AdvancedSettings`        |  65 KB |   14 KB |      20 KB | Admin            | Lazy              |
| `BlogForm`                |  64 KB |   19 KB |      25 KB | Admin            | Lazy              |
| `excelExport`             |  62 KB |   15 KB |      20 KB | Excel export     | Lazy              |

\*Initial = ilk sayfa yüklenirken gelir, Lazy = route bazlı dinamik yüklenir.

## 🎯 Initial Bundle (Ana Sayfa Yükleme)

Ana sayfada yüklenen chunk'lar:

- `main` (entry bundle): 213 KB (68 KB gz)
- `react-vendor`: 143 KB (46 KB gz)
- `animation-vendor`: 114 KB (38 KB gz) — framer-motion
- `ui-icons`: 77 KB (14 KB gz) — lucide-react
- `react-query-vendor`: 33 KB (10 KB gz)
- `router-vendor`: ~5 KB gz — wouter

**Toplam initial: ~180-190 KB gzipped** ✓ (Web Vitals hedefi <200 KB gz)

Not: `/embed/:slug` iframe widget'ı ayrı ve minimal bir giriş noktasıdır
(`client/embed.html` → `embed-main.tsx`): Sentry/GA/font/SW ve App provider ağacı
yoktur, bu yüzden bütçesi ayrı tutulur (`embed`, 25 KB gz).

## 🔴 Büyük Bundle Sorunları

### 1. PDF Export (591 KB raw)

- `jspdf.es.min`: 384 KB (125 KB gz)
- `html2canvas.esm`: 202 KB (48 KB gz)

**Çözüm:** ✅ Dynamic import uygulandı — yalnızca PDF/paylaşım görseli
üretildiğinde yüklenir (`excelExport`/`ShareCard` üzerinden lazy).

### 2. Tiptap Editor (422 KB raw)

- Admin içerik editörleri tarafından kullanılıyor (`BlogForm`, `CalculationResultEditor`)
- Zaten lazy chunk — iyileştirme gerekmez

### 3. Recharts (432 KB raw)

- Admin dashboard / istatistik sayfalarında kullanılıyor
- Zaten lazy chunk — iyileştirme gerekmez

## ✅ Mevcut Optimizasyonlar

- [x] **Code splitting** — Tüm sayfalar `React.lazy` ile yükleniyor
- [x] **Manual chunks** — React, query, icons, animation, router, tiptap, charts ayrı
- [x] **Tree shaking** — Vite + esbuild production modda
- [x] **Gzip** — Tüm static dosyalar için aktif
- [x] **Console.log kaldırıldı** — Production build'de (vite.config.ts)

## 🎯 Bundle Budget (CI kapısı)

Bütçeler `scripts/check-bundle.ts` içindeki `DEFAULT_BUDGETS` listesinde tanımlıdır ve
`npm run bundle:budget` ile uygulanır (CI'da `bundle-budget` job'u, main push + tag).

```ts
// Giriş noktaları — vite.config.ts rollupOptions.input ile BİREBİR eşleşmeli
{ pattern: 'main', maxGzKB: 85 }   // client/index.html
{ pattern: 'embed', maxGzKB: 25 }  // client/embed.html
// Vendor / lazy
{ pattern: 'react-vendor', maxGzKB: 55 }
{ pattern: 'tiptap-vendor', maxGzKB: 170 }
{ pattern: 'charts-vendor', maxGzKB: 140 }
{ pattern: 'jspdf', maxGzKB: 150 }
{ pattern: '*', maxGzKB: 20 }      // catch-all — listede EN SON olmalı
```

⚠️ **Kural:** `resolveBudget()` ilk eşleşen bütçeyi kullanır; bu yüzden catch-all (`*`)
daima listenin sonunda olmalı ve giriş noktası adları vite `rollupOptions.input`
anahtarlarıyla senkron tutulmalıdır. Yeni bir giriş noktası eklendiğinde bütçesi de
eklenmezse 20 KB'lık catch-all bütçesine düşer (bu, geçmişte `main` chunk'ı için
yanlış alarm üretti). Regresyon koruması: `server/test/bundle-budget.test.ts`.

Bu limitler aşılırsa `bundle:budget` (ve CI) fail eder.

## 📈 İyileştirme Önerileri (Sıralı)

1. ✅ **jspdf + html2canvas dynamic import** (~180 KB initial savings) — tamamlandı
2. **LazyImage component** (image lazy loading) — **YAPILACAK**
3. **usePrefetch hook** (route prefetch on hover) — gelecek
4. **Service Worker caching** (PWA offline support) — gelecek
5. **Compression level tuning** (Brotli over gzip) — gelecek
