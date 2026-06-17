# FinancialCalcPro Proje Analiz ve Yeniden Yapılandırma Raporu

## 1. PROJE TEKNOLOJİ STACK'İ

### 1.1 Frontend Teknolojileri

| Teknoloji                    | Versiyon | Kullanım Amacı                                  |
| ---------------------------- | -------- | ----------------------------------------------- |
| **React**                    | ^18.3.1  | UI framework                                    |
| **TypeScript**               | 5.6.3    | Tip güvenliği                                   |
| **Vite**                     | ^5.4.20  | Build tool ve dev server                        |
| **Tailwind CSS**             | ^3.4.17  | Utility-first CSS framework                     |
| **Radix UI**                 | ^1.2.x   | Erişilebilir UI bileşenleri                     |
| **Framer Motion**            | ^11.18.2 | Animasyon kütüphanesi                           |
| **React Router DOM**         | ^6.30.3  | Routing (asıl routing için wouter kullanılıyor) |
| **wouter**                   | ^3.3.5   | Lightweight routing                             |
| **React Query**              | ^5.60.5  | Server state management                         |
| **React Hook Form**          | ^7.55.0  | Form yönetimi                                   |
| **Zod**                      | ^3.24.2  | Şema doğrulama                                  |
| **Lucide React**             | ^0.453.0 | İkon seti                                       |
| **Recharts**                 | ^2.15.4  | Chart/Graph bileşenleri                         |
| **ApexCharts**               | ^5.3.6   | Alternatif chart kütüphanesi                    |
| **TipTap**                   | ^3.15.3  | Rich text editor                                |
| **Embla Carousel**           | ^8.6.0   | Carousel bileşeni                               |
| **clsx**                     | ^2.1.1   | CSS class birleştirme                           |
| **tailwind-merge**           | ^2.6.0   | Tailwind class birleştirme                      |
| **class-variance-authority** | ^0.7.1   | Component variant yönetimi                      |

### 1.2 Backend Teknolojileri

| Teknoloji                 | Versiyon         | Kullanım Amacı        |
| ------------------------- | ---------------- | --------------------- |
| **Express**               | ^4.21.2          | Node.js web framework |
| **Node.js**               | 20.16.11 (types) | Runtime               |
| **Drizzle ORM**           | ^0.39.1          | Database ORM          |
| **Drizzle Kit**           | ^0.31.4          | Database migrations   |
| **MySQL2**                | ^3.16.1          | MySQL driver          |
| **Passport.js**           | ^0.7.0           | Authentication        |
| **Passport-Local**        | ^1.0.0           | Local auth strategy   |
| **Express Session**       | ^1.18.1          | Session management    |
| **Cookie Parser**         | ^1.4.7           | Cookie parsing        |
| **Multer**                | ^2.0.2           | File upload           |
| **WS (WebSocket)**        | ^8.18.0          | WebSocket server      |
| **Rate Limiter Flexible** | ^9.0.1           | Rate limiting         |

### 1.3 Geliştirme Araçları

| Araç             | Versiyon | Kullanım Amacı           |
| ---------------- | -------- | ------------------------ |
| **TypeScript**   | 5.6.3    | Type checking            |
| **tsx**          | ^4.20.5  | TypeScript execution     |
| **nodemon**      | ^3.1.11  | Development auto-restart |
| **esbuild**      | ^0.25.0  | Bundler                  |
| **Vitest**       | ^4.0.18  | Testing framework        |
| **PostCSS**      | ^8.4.47  | CSS processing           |
| **Autoprefixer** | ^10.4.20 | CSS vendor prefixes      |
| **cross-env**    | ^10.1.0  | Environment variables    |

---

## 2. PROJE KLASÖR YAPISI

```
FinancialCalcPro/
├── .local/                    # Yerel geliştirme ayarları
├── .vscode/                   # VSCode workspace ayarları
├── attached_assets/           # Eklenmiş dosyalar ve kaynaklar
├── client/                    # Frontend uygulaması
│   ├── public/                # Statik dosyalar
│   │   ├── apple-touch-icon.png
│   │   ├── favicon.png
│   │   ├── logo.png
│   │   ├── robots.txt
│   │   ├── site.webmanifest
│   │   └── sw.js              # Service Worker
│   ├── src/                   # Kaynak kodları
│   │   ├── components/        # React bileşenleri
│   │   │   ├── admin/         # Admin panel bileşenleri
│   │   │   ├── Blog/          # Blog bileşenleri
│   │   │   ├── Category/      # Kategori bileşenleri
│   │   │   ├── Contact/       # İletişim bileşenleri
│   │   │   ├── Cookie/        # Çerez politikası bileşenleri
│   │   │   ├── Hero/          # Hero section bileşenleri
│   │   │   ├── KVKK/          # KVKK bileşenleri
│   │   │   ├── layout/        # Layout bileşenleri
│   │   │   ├── Privacy/       # Gizlilik bileşenleri
│   │   │   ├── Search/        # Arama bileşenleri
│   │   │   ├── Terms/         # Kullanım koşulları bileşenleri
│   │   │   └── ui/            # Temel UI bileşenleri (shadcn/ui)
│   │   ├── contexts/          # React Context'leri
│   │   ├── hooks/             # Custom React hooks
│   │   ├── lib/               # Utility fonksiyonları
│   │   ├── pages/             # Sayfa bileşenleri
│   │   │   ├── admin/         # Admin sayfaları
│   │   │   ├── blog/          # Blog sayfaları
│   │   │   ├── calculation-detail/  # Hesaplama detay sayfaları
│   │   │   └── home/          # Ana sayfa bileşenleri
│   │   ├── test/              # Test dosyaları
│   │   ├── types/             # TypeScript tipleri
│   │   ├── App.tsx            # Ana uygulama bileşeni
│   │   ├── index.css          # Global stiller
│   │   ├── main.tsx           # Uygulama giriş noktası
│   │   └── vite-env.d.ts      # Vite tip tanımları
│   ├── index.html             # HTML şablonu
│   └── vite.config.ts         # Vite konfigürasyonu
├── database/                  # Database dosyaları
│   └── drizzle/
│       ├── migrations/        # Migration dosyaları
│       └── schema.ts          # Database şeması
├── server/                    # Backend uygulaması
│   ├── lib/                   # Server utility fonksiyonları
│   │   ├── auth.ts            # Authentication logic
│   │   ├── authMiddleware.ts  # Auth middleware'leri
│   │   ├── hot-reload.ts      # Hot reload logic
│   │   ├── performance-monitor.ts
│   │   ├── rateLimiter.ts     # Rate limiting
│   │   ├── realtime-broadcaster.ts
│   │   ├── route-reloader.ts
│   │   ├── server-cache.ts
│   │   ├── sse-handler.ts     # Server-Sent Events
│   │   ├── update-notifications.ts
│   │   └── websocket-server.ts
│   ├── routes/                # Express route'ları
│   ├── storage/               # Storage dosyaları
│   ├── migrations/            # Server migrations
│   ├── test/                  # Server testleri
│   ├── app.ts                 # Express app
│   ├── database.ts            # Database bağlantısı
│   ├── index-dev.ts           # Development giriş noktası
│   ├── index-hot-reload.ts    # Hot reload giriş noktası
│   ├── index-prod.ts          # Production giriş noktası
│   ├── routes.ts              # Route tanımları
│   ├── sitemap.ts             # Sitemap generator
│   ├── storage.ts             # Storage logic
│   └── test-hot-reload.ts
├── shared/                    # Paylaşılan kodlar
├── .gitignore                 # Git ignore kuralları
├── .replit                    # Replit konfigürasyonu
├── .stylelintrc.json          # StyleLint konfigürasyonu
├── ADMIN_ACCESS_GUIDE.md      # Admin erişim rehberi
├── ADMIN_LOGIN_GUIDE.md       # Admin giriş rehberi
├── API_DOCUMENTATION.md       # API dokümantasyonu
├── BACKEND_HOT_RELOAD_GUIDE.md
├── components.json            # shadcn/ui bileşen konfigürasyonu
├── check_admin_password.js
├── check_admin_user.cjs
├── check_calculations.mjs
├── create_admin.js
├── create_admin_user.sql
├── cookies.txt
├── FINALCALCPRO_MIGRATION_GUIDE.md
├── design_guidelines.md       # Tasarım rehberi
├── dev.err.log               # Development hata logları
├── dev.out.log               # Development çıktı logları
├── drizzle.config.ts         # Drizzle konfigürasyonu
├── FINANCIALCALC_PRO_MIGRATION_GUIDE.md
├── HMR_Optimization_Implementation.md
├── kill-port.bat             # Port kill scripti
├── MYSQL_INSTALLATION_GUIDE.md
├── MySQL_to_Supabase_Migration_Guide.md
├── nodemon.json              # Nodemon konfigürasyonu
├── package-lock.json         # NPM lock dosyası
├── package.json              # NPM konfigürasyonu
├── PASSWORD_FIX_DOCUMENTATION.md
├── postcss.config.js         # PostCSS konfigürasyonu
├── README.md
├── REFACTORING_PLAN.md
├── replit.md
├── restart-server.bat        # Server restart scripti
├── SERVER_FIX_GUIDE.md
├── State_Persistence_Implementation_Guide.md
├── SUPABASE_INTEGRATION_GUIDE.md
├── tailwind.config.ts        # Tailwind konfigürasyonu
├── test_admin_login.js
├── test_client.js
├── test_server.js
├── test_supabase.js
├── TEST_GUIDE.md
├── tsc_output.txt            # TypeScript derleme çıktısı
├── tsconfig.json             # TypeScript konfigürasyonu
├── update_admin_password.cjs
└── vite.config.ts            # Vite konfigürasyonu
```

---

## 3. VERİTABANI ŞEMASI

### 3.1 Ana Tablolar

1. **users** - Kullanıcılar ve adminler
2. **categories** - Hesaplama kategorileri
3. **calculations** - Finansal hesaplamalar
4. **blog_posts** - Blog yazıları
5. **comments** - Blog yorumları
6. **feedback** - Geri bildirimler
7. **media** - Medya dosyaları
8. **traffic_stats** - Trafik istatistikleri
9. **site_settings** - Site ayarları
10. **search_history** - Arama geçmişi
11. **sessions** - Oturum yönetimi

### 3.2 İlişkiler

- users → calculations, blog_posts, comments, media
- categories → calculations, blog_posts
- calculations → categories, users
- blog_posts → users, categories, comments
- comments → blog_posts, users, parent comments
- media → users

---

## 4. SAYFA YAPISI

### 4.1 Public Sayfalar

| Route              | Bileşen           | Açıklama            |
| ------------------ | ----------------- | ------------------- |
| `/`                | Home              | Ana sayfa           |
| `/kategori/:slug`  | CategoryPage      | Kategori sayfası    |
| `/hesaplama/:slug` | CalculationDetail | Hesaplama detayı    |
| `/blog`            | Blog              | Blog listesi        |
| `/blog/:slug`      | BlogDetail        | Blog yazısı detayı  |
| `/iletisim`        | Contact           | İletişim sayfası    |
| `/kvkk`            | KVKK              | KVKK politikası     |
| `/gizlilik`        | PrivacyPolicy     | Gizlilik politikası |
| `/kullanim`        | TermsOfUse        | Kullanım koşulları  |
| `/cerez`           | CookiePolicy      | Çerez politikası    |

### 4.2 Admin Sayfaları (Protected Routes)

| Route                 | Bileşen            | Açıklama              |
| --------------------- | ------------------ | --------------------- |
| `/admin`              | Login              | Admin girişi          |
| `/admin/dashboard`    | Dashboard          | Ana dashboard         |
| `/admin/kategoriler`  | Categories         | Kategori yönetimi     |
| `/admin/hesaplamalar` | Calculations       | Hesaplama yönetimi    |
| `/admin/blog`         | BlogManagement     | Blog yönetimi         |
| `/admin/yorumlar`     | CommentManagement  | Yorum yönetimi        |
| `/admin/mesajlar`     | FeedbackManagement | Mesaj yönetimi        |
| `/admin/ayarlar`      | Settings           | Site ayarları         |
| `/admin/tema`         | AdvancedSettings   | Tema ayarları         |
| `/admin/medya`        | MediaGallery       | Medya galerisi        |
| `/admin/trafik`       | TrafficDashboard   | Trafik istatistikleri |
| `/admin/kullanicilar` | UserManagement     | Kullanıcı yönetimi    |

---

## 5. UI/UX BİLEŞENLERİ

### 5.1 Temel UI Bileşenleri (shadcn/ui)

- Button, Card, Dialog, Input, Form, Select, Tabs, Toast, Tooltip, Dropdown, Menu, Navigation, Table, Chart, Carousel, Slider, Switch, Checkbox, Radio, Badge, Avatar, Alert, Accordion, Collapsible, Drawer, Popover, Progress, Resizable, ScrollArea, Separator, Skeleton, HoverCard, AspectRatio, Breadcrumb, Calendar, Command, ContextMenu, Menubar, Pagination, Toggle, ToggleGroup, AlertDialog

### 5.2 Özel Bileşenler

- Layout, AdminLayout - Ana layout bileşenleri
- Header, Footer - Navigasyon
- AnimatedButton, AnimatedCard, AnimatedSection - Animasyonlu bileşenler
- StandardHero - Hero section
- SEO, EnhancedSEO - SEO bileşenleri
- SearchBar, BlogSearchBar - Arama
- CookieConsent - Çerez onayı
- RichTextEditor, TiptapEditor - Metin editörü
- BlockEditor - Blok editör
- ErrorBoundary - Hata sınırı
- LazyImage, LazyLoading - Lazy loading
- ProtectedRoute - Korumalı route
- UpdateBanner, UpdateModal, UpdateProgress, UpdateStatus - Güncelleme bildirimleri

---

## 6. BAĞIMLILIK HARİTASI

### 6.1 Ana Bağımlılıklar

```
react (18.3.1)
├── react-dom (18.3.1)
├── react-router-dom (6.30.3)
├── wouter (3.3.5)
├── @tanstack/react-query (5.60.5)
├── react-hook-form (7.55.0)
├── framer-motion (11.18.2)
└── react-helmet-async (2.0.5)

@radix-ui/react-* (1.2.x)
├── @radix-ui/react-dialog
├── @radix-ui/react-dropdown-menu
├── @radix-ui/react-tabs
├── @radix-ui/react-toast
├── @radix-ui/react-tooltip
└── ... (20+ bileşen)

tailwindcss (3.4.17)
├── tailwindcss-animate
├── @tailwindcss/typography
├── tailwind-merge
└── clsx

express (4.21.2)
├── passport (0.7.0)
├── express-session (1.18.1)
├── cookie-parser (1.4.7)
├── multer (2.0.2)
└── drizzle-orm (0.39.1)

drizzle-orm (0.39.1)
├── drizzle-orm/mysql-core
└── drizzle-zod (0.7.0)
```

---

## 7. KONFİGÜRASYON DOSYALARI

### 7.1 TypeScript (tsconfig.json)

- Target: ES2020
- Module: ESNext
- JSX: preserve
- Strict mode: enabled
- Path aliases: @/_ ve @shared/_
- Include: client/src/**/\*, shared/**/_, server/\*\*/_

### 7.2 Vite (vite.config.ts)

- Root: client/
- Port: 5555
- Proxy: /api, /auth → localhost:5555
- Build: manual chunk splitting
- Plugin: React, Cartographer (Replit), Dev Banner

### 7.3 Tailwind (tailwind.config.ts)

- Content: client/src/\*_/_, client/index.html
- Dark mode: class-based
- Theme: custom colors, animations
- Plugins: tailwindcss-animate, @tailwindcss/typography

---

## 8. YEDEKLeme ve MİGRASYON DURUMU

### 8.1 Mevcut Dosyalar

- Tüm kaynak kodları mevcut
- Database şeması tanımlı
- Migration dosyaları mevcut
- Konfigürasyon dosyaları tam

### 8.2 Dikkat Edilmesi Gerekenler

- Environment variables (DATABASE_URL vb.) kontrol edilmeli
- Supabase/MySQL bağlantısı doğrulanmalı
- Admin kullanıcı credentials'ları kontrol edilmeli

---

## 9. YENİDEN YAPILANDIRMA STRATEJİSİ

### Aşama 1: Analiz ve Belgeleme ✓

- [x] Teknoloji stack'i belgelendi
- [x] Proje yapısı haritalandı
- [x] Bağımlılıklar listelendi
- [x] Database şeması dokümante edildi

### Aşama 2: Yedekleme ve Koruma

- [ ] Tasarım elementlerinin yedeği
- [ ] UI/UX bileşenlerinin yedeği
- [ ] Statik kaynakların yedeği

### Aşama 3: Temel Yapılandırma

- [ ] package.json doğrulama
- [ ] tsconfig.json doğrulama
- [ ] vite.config.ts doğrulama
- [ ] tailwind.config.ts doğrulama

### Aşama 4: Bileşen Entegrasyonu

- [ ] Core bileşenler
- [ ] UI bileşenleri
- [ ] Sayfa bileşenleri
- [ ] Admin bileşenleri

### Aşama 5: Backend Entegrasyonu

- [ ] Database bağlantısı
- [ ] Authentication
- [ ] API routes
- [ ] Middleware'ler

### Aşama 6: Test ve Doğrulama

- [ ] Build testi
- [ ] Runtime testi
- [ ] Functionality testi

---

**Rapor Tarihi:** 2026-01-27
**Analiz Durumu:** Tamamlandı
**Sonraki Adım:** Yedekleme ve tasarım elementlerinin korunması
