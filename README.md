# FinancialCalcPro

> Türkçe, profesyonel muhasebe ve finansal hesaplama platformu — kapsamlı admin panel, blog sistemi ve fatura/bordro tarayıcı (OCR) özellikleri ile.

## Genel Bakış

FinancialCalcPro, muhasebe ve finans alanında çalışan Türkçe konuşan kullanıcılar için tasarlanmış full-stack bir web uygulamasıdır. KDV, faiz, maaş, KDV iadesi, amortisman gibi profesyonel finansal hesaplayıcılar sunar; her hesaplayıcı kategori altında gruplanmıştır. Muhasebe yevmiye kaydı üretimi, sosyal paylaşım ve eğitici blog içerikleri platformun çekirdek özellikleridir.

## Teknoloji Stack'i

### Frontend
- **React 18** + **TypeScript** (strict mode)
- **Vite 5** (build & dev server, port 5555)
- **Wouter** (lightweight client routing)
- **TanStack Query v5** (server state)
- **Tailwind CSS 3** + **Radix UI** + **shadcn/ui** pattern
- **Framer Motion** (animasyonlar)
- **Recharts** (grafikler)
- **TipTap** (rich text editor)
- **Lucide React** + **Tabler Icons** (ikonlar)

### Backend
- **Node.js 20** + **Express 4**
- **TypeScript** (`tsx` dev, `esbuild` build)
- **Supabase** (PostgreSQL + Auth + Storage)
- **JWT** (`jsonwebtoken` + `bcrypt`) kimlik doğrulama
- **Helmet** + **CORS** + **CSRF** koruması
- **Rate Limiting** (memory + opsiyonel Redis)
- **Winston** logger
- **WebSocket** (ws) + **SSE** (Server-Sent Events)
- **Drizzle ORM** (migrations altyapısı hazır)

### Test & Kalite
- **Vitest** (unit & integration)
- **Playwright** (e2e)
- **ESLint** + **Prettier** + **Husky** + **lint-staged**
- **TypeScript strict** + `noUncheckedIndexedAccess`

## Proje Yapısı

```
FinancialCalcPro/
├── client/                 # Frontend (React + Vite)
│   ├── src/
│   │   ├── components/    # Bileşenler (admin, blog, calculator, ui, layout, ...)
│   │   ├── contexts/      # React context provider'ları
│   │   ├── hooks/         # Custom hooks
│   │   ├── lib/           # Yardımcı kütüphaneler
│   │   ├── pages/         # Sayfa bileşenleri (lazy-loaded)
│   │   └── test/          # Client test setup
│   └── public/            # Statik dosyalar (PWA, ikonlar)
├── server/                 # Backend (Express + Supabase)
│   ├── routes/            # Route handler'ları (admin, auth, blog, calculations, ...)
│   ├── lib/               # Backend kütüphaneleri (auth, cache, logger, rate limiter, ...)
│   ├── storage/           # Supabase storage katmanı
│   ├── migrations/        # SQL migration dosyaları
│   ├── test/              # Server testleri
│   ├── app.ts             # Express app kurulumu
│   ├── database.ts        # Supabase bağlantı havuzu
│   └── index-prod.ts      # Production giriş noktası
├── api/                    # Vercel serverless adapter
├── shared/                 # Paylaşılan tipler (Zod şemaları)
├── database/               # Drizzle migrations
├── tests/                  # Playwright e2e testleri
├── scripts/                # Yardımcı scriptler
├── docs/                   # Proje dokümantasyonu
└── dist/                   # Build çıktısı
```

## Kurulum

### Önkoşullar
- Node.js 20+
- npm 10+
- Supabase projesi (veya lokal Supabase instance)

### Geliştirme Ortamı

```bash
# 1. Bağımlılıkları yükle
npm install

# 2. Ortam değişkenlerini ayarla
cp .env.example .env
# .env dosyasını düzenle (SUPABASE_URL, SUPABASE_ANON_KEY, JWT_SECRET, ...)

# 3. Geliştirme sunucusunu başlat
npm run dev
# → http://127.0.0.1:5555
```

### Diğer Komutlar

| Komut                 | Açıklama                                      |
| --------------------- | --------------------------------------------- |
| `npm run dev`         | Geliştirme sunucusu (tsx)                     |
| `npm run dev:hot`     | Hot-reload dev sunucusu                       |
| `npm run build`       | Production build (client + server)            |
| `npm start`           | Production sunucusunu başlat                  |
| `npm run check`       | TypeScript strict typecheck                   |
| `npm run lint`        | ESLint çalıştır                               |
| `npm run lint:fix`    | ESLint otomatik düzelt                        |
| `npm run format`      | Prettier formatla                             |
| `npm test` / `npx vitest run` | Vitest testlerini çalıştır            |
| `npm run test:e2e`    | Playwright e2e testleri                       |

## Sayfa Yapısı

### Public
- `/` — Ana sayfa
- `/hesaplamalar` — Tüm hesaplayıcılar
- `/kategori/:slug` — Kategori sayfası
- `/hesaplama/:slug` — Hesaplama detayı
- `/blog`, `/blog/:slug` — Blog listesi / detay
- `/karsilastir` — Senaryo karşılaştırma
- `/editor-picks` — Editör seçimleri
- `/birim-donusum` — Birim dönüştürücü
- `/iletisim`, `/hakkimizda` — İletişim / Hakkımızda
- `/kvkk`, `/gizlilik`, `/kullanim`, `/cerez` — Yasal sayfalar
- `/embed/:slug` — Gömülebilir hesaplayıcı widget

### Admin (korumalı)
- `/admin/giris` — Admin girişi
- `/admin/dashboard` — Kontrol paneli
- `/admin/kategoriler`, `/admin/hesaplamalar` — Kategori & hesaplama yönetimi
- `/admin/blog`, `/admin/yorumlar` — Blog & yorum yönetimi
- `/admin/mesajlar` — Geri bildirim yönetimi
- `/admin/medya` — Medya galerisi
- `/admin/ayarlar`, `/admin/tema` — Site & tema ayarları
- `/admin/trafik` — Trafik istatistikleri
- `/admin/kullanicilar` — Kullanıcı yönetimi
- `/admin/icerik-planlama` — İçerik takvimi
- `/admin/hikayeler` — Story (hikaye) yönetimi

## Veritabanı Şeması

Ana tablolar: `users`, `categories`, `calculations`, `blog_posts`, `comments`, `feedback`, `media`, `traffic_stats`, `site_settings`, `search_history`, `sessions`, `refresh_tokens`, `stories`, `page_views`.

Migration dosyaları: `server/migrations/` (SQL) ve `database/drizzle/` (Drizzle).

## Güvenlik

- **JWT** access (15dk) + refresh (7g) token'ları, `httpOnly` cookie'lerde
- **bcrypt** + opsiyonel **PASSWORD_PEPPER** ile parola hashleme
- **CSRF** koruması (double-submit cookie pattern)
- **Helmet** ile CSP nonce (prod) + HSTS + X-Frame-Options
- **CORS** origin allowlist (vercel.app preview'ları + localhost)
- **Rate Limiting**: api (60/dk), login (5/15dk), upload (10/saat)
- **Input validation** (Zod) + **DOMPurify** (XSS)
- **Row Level Security** (Supabase RLS) opsiyonel

## Lisans

MIT
