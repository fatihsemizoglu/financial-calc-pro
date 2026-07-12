# Site Ayarları Düzeltmeleri

## Yapılan Değişiklikler

### 1. Site Ayarları Kaydetme Sorunu Düzeltildi

**Sorun:** SEO, Sosyal, İletişim ve diğer sekmelerdeki değişiklikler kaydedilmiyordu.

**Sebep:**

- `SettingsContext.saveSettings()` bazı alanları eksik gönderiyordu
- Server'da `SettingsStorage.updateSiteSettings()` bazı kolonları handle etmiyordu
- Database'de eksik kolonlar vardı

**Çözüm:**

- `SettingsStorage.ts` güncellendi - tüm alanlar artık doğru şekilde kaydediliyor:
  - `workingHours` → `working_hours`
  - `timeFormat` → `time_format`
  - `currency` → `currency`
  - `region` → `region`
  - `dateFormat` → `date_format`
  - `mapUrl` → `map_url`
  - `seo` → `seo` (JSON olarak)

### 2. Logo ve Favicon Yükleme Özelliği Eklendi

**Özellikler:**

- ✅ Dosya olarak yükleme (File Upload)
- ✅ URL ile yükleme
- ✅ Önizleme (yüklenen logo/favicon gösteriliyor)
- ✅ Toast bildirimleri

**Değişiklikler:**

- `SettingsSiteEnhanced.tsx` - Markalama bölümüne dosya yükleme eklendi
- `/api/media/upload` endpoint'i kullanılıyor

### 3. Database Migration Gerekli

Supabase SQL Editor'da şu dosyaları çalıştır:

1. `server/migrations/005-add-site-settings-columns.sql`

```sql
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS working_hours VARCHAR(100);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS site_language VARCHAR(10) DEFAULT 'tr';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS site_timezone VARCHAR(50) DEFAULT 'Europe/Istanbul';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS map_url VARCHAR(500);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS seo TEXT;
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS time_format VARCHAR(20);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS currency VARCHAR(10);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS region VARCHAR(10);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS date_format VARCHAR(20);
```

## Test Adımları

1. Migration'ı çalıştır
2. Admin panel > Tema > Site sekmesine git
3. Genel sekmesinde:
   - Site adı değiştir → Kaydet
   - Logo URL gir → Kaydet
   - Veya "Dosya Yükle" butonuyla logo yükle
4. SEO sekmesinde:
   - Meta başlık değiştir → Kaydet
5. Sosyal sekmesinde:
   - Facebook/Twitter linklerini ekle → Kaydet
6. İletişim sekmesinde:
   - E-posta, telefon, adres ekle → Kaydet
7. Sayfayı yenile, değişikliklerin kaydedildiğini kontrol et

## Dosya Değişiklikleri

### Client

- `client/src/pages/admin/settings-components/SettingsSiteEnhanced.tsx`
  - Logo/favicon file upload eklendi
  - Önizleme eklendi

### Server

- `server/storage/SettingsStorage.ts`
  - Eksik kolonlar eklendi
  - Update ve insert path'leri güncellendi

### Migrations

- `server/migrations/005-add-site-settings-columns.sql` (YENİ)
