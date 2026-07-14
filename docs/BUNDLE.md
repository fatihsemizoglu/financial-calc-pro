# Bundle Analysis

Son build çıktısı (22 Haziran 2026, Faz 11 sonu).

## 📊 Top 15 Chunk (gzip boyutuna göre sıralı)

| Chunk               |    Raw | Gzipped | Kategori         | Yüklenme Zamanı\* |
| ------------------- | -----: | ------: | ---------------- | ----------------- |
| `tiptap-vendor`     | 421 KB |  133 KB | Admin (BlogForm) | Lazy              |
| `jspdf.es.min`      | 390 KB |  129 KB | PDF export       | **Öncelik: Lazy** |
| `charts-vendor`     | 411 KB |  111 KB | Admin dashboard  | Lazy              |
| `index` (main)      | 261 KB |   83 KB | Core             | Initial           |
| `html2canvas.esm`   | 201 KB |   48 KB | PDF export       | **Öncelik: Lazy** |
| `TrafficDashboard`  | 187 KB |   53 KB | Admin            | Lazy              |
| `index.es` (zod)    | 151 KB |   52 KB | Validation       | Critical path     |
| `react-vendor`      | 142 KB |   46 KB | React            | Initial           |
| `animation-vendor`  | 114 KB |   38 KB | Framer Motion    | Critical          |
| `CalculationDetail` | 108 KB |   33 KB | Public page      | Lazy              |
| `Login`             |  94 KB |   26 KB | Public page      | Lazy              |
| `ui-icons`          |  68 KB |   12 KB | Lucide           | Initial           |
| `AdvancedSettings`  |  67 KB |   15 KB | Admin            | Lazy              |
| `BlogForm`          |  63 KB |   19 KB | Admin            | Lazy              |
| `Home`              |  45 KB |   12 KB | Public page      | Lazy              |

\*Initial = ilk sayfa yüklenirken gelir, Lazy = route bazlı dinamik yüklenir.

## 🎯 Initial Bundle (Ana Sayfa Yükleme)

Ana sayfada yüklenen vendor'lar:

- `react-vendor`: 142 KB (46 KB gz)
- `react-query-vendor`: 33 KB (10 KB gz)
- `router-vendor`: ~5 KB gz
- `animation-vendor`: 114 KB (38 KB gz) — framer-motion
- `ui-icons`: 68 KB (12 KB gz) — lucide-react
- `index` (main bundle): 261 KB (83 KB gz)

**Toplam initial: ~620 KB raw, ~190 KB gzipped** ✓ (Web Vitals hedefi <200KB gz)

## 🔴 Büyük Bundle Sorunları

### 1. PDF Export (591 KB)

- `jspdf.es.min`: 390 KB (129 KB gz)
- `html2canvas.esm`: 201 KB (48 KB gz)

**Çözüm:** Dynamic import — sadece PDF indirme butonuna tıklandığında yüklensin.

### 2. Tiptap Editor (422 KB)

- BlogForm tarafından kullanılıyor
- Zaten lazy chunk — iyileştirme gerekmez

### 3. Recharts (411 KB)

- Admin dashboard'da kullanılıyor
- Zaten lazy chunk — iyileştirme gerekmez

## ✅ Mevcut Optimizasyonlar

- [x] **Code splitting** — Tüm sayfalar `React.lazy` ile yükleniyor
- [x] **Manual chunks** — React, query, icons, animation, router, tiptap, charts ayrı
- [x] **Tree shaking** — Vite + esbuild production modda
- [x] **Gzip** — Tüm static dosyalar için aktif
- [x] **Console.log kaldırıldı** — Production build'de (vite.config.ts)

## 🎯 Bundle Budget (CI'da uygulanacak)

```yaml
budgets:
  initial: 250 KB gzipped
  tiptap: 150 KB gzipped
  jspdf: 150 KB gzipped
  charts: 130 KB gzipped
  main: 100 KB gzipped
```

Bu limitler aşılırsa CI fail eder.

## 📈 İyileştirme Önerileri (Sıralı)

1. **jspdf + html2canvas dynamic import** (~180 KB initial savings) — **YAPILACAK**
2. **LazyImage component** (image lazy loading) — **YAPILACAK**
3. **usePrefetch hook** (route prefetch on hover) — gelecek
4. **Service Worker caching** (PWA offline support) — gelecek
5. **Compression level tuning** (Brotli over gzip) — gelecek
