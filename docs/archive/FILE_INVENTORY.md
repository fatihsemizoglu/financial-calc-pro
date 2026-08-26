# FinancialCalcPro Dosya Envanteri ve Yedekleme Raporu

## Oluşturulma Tarihi: 2026-01-27

---

## 1. KÖK DİZİN DOSYALARI

### 1.1 Konfigürasyon Dosyaları

| Dosya Adı            | Boyut (Tahmini) | Durum     | Notlar                           |
| -------------------- | --------------- | --------- | -------------------------------- |
| `.gitignore`         | ~100 B          | ✅ Mevcut | Git ignore kuralları             |
| `.replit`            | ~200 B          | ✅ Mevcut | Replit konfigürasyonu            |
| `.stylelintrc.json`  | ~300 B          | ✅ Mevcut | StyleLint kuralları              |
| `components.json`    | ~500 B          | ✅ Mevcut | shadcn/ui bileşen konfigürasyonu |
| `drizzle.config.ts`  | ~400 B          | ✅ Mevcut | Drizzle ORM konfigürasyonu       |
| `nodemon.json`       | ~200 B          | ✅ Mevcut | Nodemon konfigürasyonu           |
| `package.json`       | ~4 KB           | ✅ Mevcut | NPM paket tanımları              |
| `postcss.config.js`  | ~100 B          | ✅ Mevcut | PostCSS konfigürasyonu           |
| `tailwind.config.ts` | ~3 KB           | ✅ Mevcut | Tailwind konfigürasyonu          |
| `tsconfig.json`      | ~1 KB           | ✅ Mevcut | TypeScript konfigürasyonu        |
| `vite.config.ts`     | ~4 KB           | ✅ Mevcut | Vite konfigürasyonu              |

### 1.2 Dokümantasyon Dosyaları

| Dosya Adı                                   | Boyut (Tahmini) | Durum          |
| ------------------------------------------- | --------------- | -------------- |
| `ADMIN_ACCESS_GUIDE.md`                     | ~2 KB           | ✅ Mevcut      |
| `ADMIN_LOGIN_GUIDE.md`                      | ~1 KB           | ✅ Mevcut      |
| `API_DOCUMENTATION.md`                      | ~5 KB           | ✅ Mevcut      |
| `BACKEND_HOT_RELOAD_GUIDE.md`               | ~2 KB           | ✅ Mevcut      |
| `design_guidelines.md`                      | ~3 KB           | ✅ Mevcut      |
| `FINALCALCPRO_MIGRATION_GUIDE.md`           | ~4 KB           | ✅ Mevcut      |
| `HMR_Optimization_Implementation.md`        | ~2 KB           | ✅ Mevcut      |
| `MYSQL_INSTALLATION_GUIDE.md`               | ~3 KB           | ✅ Mevcut      |
| `MySQL_to_Supabase_Migration_Guide.md`      | ~4 KB           | ✅ Mevcut      |
| `PASSWORD_FIX_DOCUMENTATION.md`             | ~2 KB           | ✅ Mevcut      |
| `README.md`                                 | ~3 KB           | ✅ Mevcut      |
| `REFACTORING_PLAN.md`                       | ~5 KB           | ✅ Mevcut      |
| `replit.md`                                 | ~1 KB           | ✅ Mevcut      |
| `SERVER_FIX_GUIDE.md`                       | ~3 KB           | ✅ Mevcut      |
| `State_Persistence_Implementation_Guide.md` | ~2 KB           | ✅ Mevcut      |
| `SUPABASE_INTEGRATION_GUIDE.md`             | ~4 KB           | ✅ Mevcut      |
| `TEST_GUIDE.md`                             | ~2 KB           | ✅ Mevcut      |
| `PROJECT_ANALYSIS_REPORT.md`                | ~12 KB          | 🆕 Oluşturuldu |
| `DESIGN_ELEMENTS_INVENTORY.md`              | ~10 KB          | 🆕 Oluşturuldu |
| `FILE_INVENTORY.md`                         | ~8 KB           | 🆕 Oluşturuldu |

### 1.3 Script Dosyaları

| Dosya Adı                   | Boyut (Tahmini) | Durum     | Tip |
| --------------------------- | --------------- | --------- | --- |
| `check_admin_password.js`   | ~500 B          | ✅ Mevcut | JS  |
| `check_admin_user.cjs`      | ~500 B          | ✅ Mevcut | CJS |
| `check_calculations.mjs`    | ~1 KB           | ✅ Mevcut | MJS |
| `create_admin.js`           | ~1 KB           | ✅ Mevcut | JS  |
| `cookies.txt`               | ~100 B          | ✅ Mevcut | TXT |
| `kill-port.bat`             | ~100 B          | ✅ Mevcut | BAT |
| `restart-server.bat`        | ~100 B          | ✅ Mevcut | BAT |
| `test_admin_login.js`       | ~1 KB           | ✅ Mevcut | JS  |
| `test-client.js`            | ~1 KB           | ✅ Mevcut | JS  |
| `test-server.js`            | ~1 KB           | ✅ Mevcut | JS  |
| `test-supabase.js`          | ~1 KB           | ✅ Mevcut | JS  |
| `update_admin_password.cjs` | ~500 B          | ✅ Mevcut | CJS |

### 1.4 Log Dosyaları

| Dosya Adı        | Boyut (Tahmini) | Durum                 |
| ---------------- | --------------- | --------------------- |
| `dev.err.log`    | ~5 KB           | ⚠️ Hata logları       |
| `dev.out.log`    | ~10 KB          | ⚠️ Çıktı logları      |
| `tsc_output.txt` | ~3 KB           | ⚠️ TypeScript çıktısı |

### 1.5 SQL Dosyaları

| Dosya Adı                   | Boyut (Tahmini) | Durum     |
| --------------------------- | --------------- | --------- |
| `create_admin_user.sql`     | ~1 KB           | ✅ Mevcut |
| `schema.sql`                | ~5 KB           | ✅ Mevcut |
| `schema_postgres.sql`       | ~5 KB           | ✅ Mevcut |
| `apply_rls_policies.sql`    | ~2 KB           | ✅ Mevcut |
| `disable_rls_for_admin.sql` | ~500 B          | ✅ Mevcut |

---

## 2. CLIENT KLASÖRÜ

### 2.1 Ana Dosyalar

| Dosya Adı               | Boyut (Tahmini) | Durum     |
| ----------------------- | --------------- | --------- |
| `client/index.html`     | ~4 KB           | ✅ Mevcut |
| `client/vite.config.ts` | ~4 KB           | ✅ Mevcut |

### 2.2 Kaynak Dosyaları (client/src/)

| Dosya/Klasör    | Tür    | Dosya Sayısı | Durum |
| --------------- | ------ | ------------ | ----- |
| `main.tsx`      | Dosya  | 1            | ✅    |
| `App.tsx`       | Dosya  | 1            | ✅    |
| `index.css`     | Dosya  | 1            | ✅    |
| `vite-env.d.ts` | Dosya  | 1            | ✅    |
| `components/`   | Klasör | 50+          | ✅    |
| `contexts/`     | Klasör | 5+           | ✅    |
| `hooks/`        | Klasör | 10+          | ✅    |
| `lib/`          | Klasör | 10+          | ✅    |
| `pages/`        | Klasör | 30+          | ✅    |
| `test/`         | Klasör | 5+           | ✅    |
| `types/`        | Klasör | 5+           | ✅    |

### 2.3 Public Dosyaları (client/public/)

| Dosya Adı              | Boyut (Tahmini) | Durum |
| ---------------------- | --------------- | ----- |
| `apple-touch-icon.png` | ~10 KB          | ✅    |
| `favicon.png`          | ~5 KB           | ✅    |
| `logo.png`             | ~15 KB          | ✅    |
| `robots.txt`           | ~100 B          | ✅    |
| `site.webmanifest`     | ~500 B          | ✅    |
| `sw.js`                | ~5 KB           | ✅    |

---

## 3. SERVER KLASÖRÜ

### 3.1 Ana Dosyalar

| Dosya Adı             | Boyut (Tahmini) | Durum |
| --------------------- | --------------- | ----- |
| `app.ts`              | ~10 KB          | ✅    |
| `database.ts`         | ~2 KB           | ✅    |
| `index-dev.ts`        | ~2 KB           | ✅    |
| `index-hot-reload.ts` | ~3 KB           | ✅    |
| `index-prod.ts`       | ~2 KB           | ✅    |
| `routes.ts`           | ~5 KB           | ✅    |
| `sitemap.ts`          | ~3 KB           | ✅    |
| `storage.ts`          | ~5 KB           | ✅    |

### 3.2 Server Lib Dosyaları

| Dosya Adı                     | Boyut (Tahmini) | Durum |
| ----------------------------- | --------------- | ----- |
| `lib/auth.ts`                 | ~5 KB           | ✅    |
| `lib/authMiddleware.ts`       | ~3 KB           | ✅    |
| `lib/hot-reload.ts`           | ~2 KB           | ✅    |
| `lib/performance-monitor.ts`  | ~2 KB           | ✅    |
| `lib/rateLimiter.ts`          | ~2 KB           | ✅    |
| `lib/realtime-broadcaster.ts` | ~2 KB           | ✅    |
| `lib/route-reloader.ts`       | ~2 KB           | ✅    |
| `lib/server-cache.ts`         | ~2 KB           | ✅    |
| `lib/sse-handler.ts`          | ~3 KB           | ✅    |
| `lib/update-notifications.ts` | ~2 KB           | ✅    |
| `lib/websocket-server.ts`     | ~3 KB           | ✅    |

### 3.3 Server Routes

| Dosya Adı                | Boyut (Tahmini) | Durum |
| ------------------------ | --------------- | ----- |
| `routes/calculations.ts` | ~10 KB          | ✅    |
| `routes/categories.ts`   | ~5 KB           | ✅    |
| `routes/blog.ts`         | ~15 KB          | ✅    |
| `routes/comments.ts`     | ~5 KB           | ✅    |
| `routes/feedback.ts`     | ~3 KB           | ✅    |
| `routes/media.ts`        | ~5 KB           | ✅    |
| `routes/analytics.ts`    | ~3 KB           | ✅    |
| `routes/auth.ts`         | ~5 KB           | ✅    |
| `routes/settings.ts`     | ~3 KB           | ✅    |
| `routes/users.ts`        | ~5 KB           | ✅    |
| `routes/traffic.ts`      | ~3 KB           | ✅    |
| `routes/search.ts`       | ~3 KB           | ✅    |

### 3.4 Server Test Dosyaları

| Dosya Adı                 | Boyut (Tahmini) | Durum |
| ------------------------- | --------------- | ----- |
| `test/test-hot-reload.ts` | ~2 KB           | ✅    |
| `test/test-supabase.js`   | ~1 KB           | ✅    |

---

## 4. DATABASE KLASÖRÜ

### 4.1 Drizzle Dosyaları

| Dosya Adı                    | Boyut (Tahmini) | Durum |
| ---------------------------- | --------------- | ----- |
| `database/drizzle/schema.ts` | ~15 KB          | ✅    |
| `database/drizzle.config.ts` | ~400 B          | ✅    |

### 4.2 Migrations

| Dosya Adı              | Boyut (Tahmini) | Durum |
| ---------------------- | --------------- | ----- |
| `database/migrations/` | 10+ dosya       | ✅    |

---

## 5. SHARED KLASÖRÜ

| İçerik                                  | Durum     | Notlar               |
| --------------------------------------- | --------- | -------------------- |
| Paylaşılan tipler ve util fonksiyonları | ✅ Mevcut | TypeScript dosyaları |

---

## 6. ATTACHED_ASSETS KLASÖRÜ

| İçerik                     | Durum     | Notlar              |
| -------------------------- | --------- | ------------------- |
| Ekli dosyalar ve kaynaklar | ✅ Mevcut | Proje dışı dosyalar |

---

## 7. YEDEKLEME ÖZETİ

### 7.1 Toplam Dosya Sayısı

| Kategori                | Tahmini Sayı |
| ----------------------- | ------------ |
| Konfigürasyon Dosyaları | 15+          |
| Dokümantasyon           | 25+          |
| Script Dosyaları        | 15+          |
| SQL Dosyaları           | 5+           |
| Client Kaynak Dosyaları | 100+         |
| Server Kaynak Dosyaları | 30+          |
| Database Dosyaları      | 15+          |
| **Toplam**              | **200+**     |

### 7.2 Kritik Dosyalar (Yedeklenmeli)

- ✅ `package.json` - Bağımlılıklar
- ✅ `tsconfig.json` - TypeScript konfigürasyonu
- ✅ `vite.config.ts` - Vite konfigürasyonu
- ✅ `tailwind.config.ts` - Tailwind konfigürasyonu
- ✅ `database/drizzle/schema.ts` - Database şeması
- ✅ `client/src/App.tsx` - Ana uygulama
- ✅ `client/src/main.tsx` - Giriş noktası
- ✅ `server/app.ts` - Express app
- ✅ `server/routes.ts` - Routes

### 7.3 Ortam Değişkenleri (Dikkat Edilmeli)

Aşağıdaki değişkenler yeniden yapılandırma sonrası ayarlanmalı:

- `DATABASE_URL` - Database bağlantı stringi
- `SESSION_SECRET` - Oturum gizli anahtarı
- `ADMIN_PASSWORD` - Admin şifresi
- Diğer API anahtarları

---

## 8. YENİDEN YAPILANDIRMA KONTROL LİSTESİ

### 8.1 Ön Yedekleme Kontrolü

- [x] Proje analiz raporu oluşturuldu
- [x] Tasarım elementleri envanteri oluşturuldu
- [x] Dosya envanteri oluşturuldu
- [ ] Konfigürasyon dosyaları yedeği alınacak
- [ ] Database şeması yedeği alınacak
- [ ] Kaynak kodu yedeği alınacak

### 8.2 Yeniden Yapılandırma Sonrası Kontrol

- [ ] package.json doğrulanacak
- [ ] Bağımlılıklar yüklenecek
- [ ] TypeScript derleme testi
- [ ] Build testi
- [ ] Runtime testi
- [ ] Fonksiyonellik testi

---

**Rapor Durumu:** Tamamlandı
**Sonraki Adım:** Temel yapılandırma dosyalarının doğrulanması ve yeniden oluşturulması
