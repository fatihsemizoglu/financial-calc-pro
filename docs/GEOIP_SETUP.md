# MaxMind GeoIP2 Setup Guide

## ✅ Current Status — Kurulum TAMAMLANDI (08.08.2026)

- [x] **1.** Ücretsiz MaxMind hesabı + lisans anahtarı alındı
- [x] **2.** `.env.local`'a yazıldı: `MAXMIND_ACCOUNT_ID` + `MAXMIND_LICENSE_KEY`
- [x] **3.** `npm run db:geoip-download` → 30.95 MB indirildi
- [x] **4.** Elle çıkarma yapıldı → `data/GeoLite2-City.mmdb` (62.58 MB, 04.08.2026)
- [x] **5.** `npm run db:geoip-check` → `✅ GeoIP database found`
- [x] **6.** `lookupIP()` işlevsel testi başarılı (8.8.8.8 → US, özel IP → null, IPv4-mapped IPv6 → US)

> ⚠️ **Script iki kez düzeltildi (önemli):**
>
> 1. MaxMind 2024'te `?license_key=` query-param auth'unu kaldırdı — script artık **Basic auth** (Account ID + License Key) kullanıyor (`MAXMIND_ACCOUNT_ID` + `MAXMIND_LICENSE_KEY`).
> 2. Eski script indirilen dosyayı **diske hiç yazmıyordu** — artık `data/GeoLite2-City.tar.gz` olarak kaydediyor.
>
> Aylık güncelleme: `MAXMIND_ACCOUNT_ID` ve `MAXMIND_LICENSE_KEY` ortam değişkenlerinde olmalı, ardından `npm run db:geoip-download` + elle çıkarma adımları tekrarlanır.

---

## Overview

This guide explains how to set up MaxMind GeoLite2 database for IP geolocation tracking in FinancialCalcPro.

## Features

- ✅ **Country detection** from IP address
- ✅ **City detection** from IP address
- ✅ **Region/State detection**
- ✅ **Latitude/Longitude coordinates**
- ✅ **Timezone detection**
- ✅ **5-minute in-memory cache** for performance
- ✅ **Free tier available** (no cost)

## Quick Start

### Step 1: Create MaxMind Account (Free)

1. Go to: https://www.maxmind.com/en/geolite2/signup
2. Create a free account
3. Verify your email

### Step 2: Generate License Key

1. Log in to MaxMind
2. Go to: https://www.maxmind.com/en/accounts/current/license-key
3. Click "Generate new license key"
4. Name it (e.g., "FinancialCalcPro")
5. **Copy the license key**

### Step 3: Add License Key to .env

Create or edit `.env` file:

```env
MAXMIND_LICENSE_KEY=your_license_key_here
GEOIP_DB_PATH=./data/GeoLite2-City.mmdb
```

### Step 4: Download Database

Run the download script:

```bash
npm run db:geoip-download
```

**⚠️ Önemli tuzağı:** Script veritabanını `.tar.gz` olarak `./data/` altına **indirir ama otomatik çıkarmaz** — çıkarma adımlarını kendisi ekrana yazar ama çalıştırmaz. İndirme bittikten sonra aşağıdaki çıkarma komutlarını manuel çalıştırmak gerekir:

#### Windows (with 7-Zip):

```bash
7z x .\data\GeoLite2-City.tar.gz -o.\data\
7z x .\data\GeoLite2-City.tar -o.\data\
move .\data\GeoLite2-City_*\GeoLite2-City.mmdb .\data\
```

#### Linux/Mac:

```bash
tar -xzf ./data/GeoLite2-City.tar.gz -C ./data/
mv ./data/GeoLite2-City_*/GeoLite2-City.mmdb ./data/
rm -rf ./data/GeoLite2-City.tar.gz ./data/GeoLite2-City.tar ./data/GeoLite2-City_*
```

### Alternative: Manual Download

1. Go to: https://dev.maxmind.com/geoip/geolite2-free-geolocation-data
2. Download "GeoLite2 City" (mmdb format)
3. Extract and place `GeoLite2-City.mmdb` in `./data/` folder

### Step 5: Verify Setup

```bash
npm run db:geoip-check
```

Expected output:

```
✅ GeoIP database found: D:\Projeler\FinancialCalcPro\data\GeoLite2-City.mmdb
   Size: 72.45 MB
   Last modified: 13.04.2026
```

## Database Updates

MaxMind updates their database monthly. To update:

```bash
# Download new database
npm run db:geoip-download

# Or set up automatic updates with cron
crontab -e
# Add: 0 0 1 * * cd /path/to/FinancialCalcPro && npm run db:geoip-download
```

## Testing

1. Start the development server:

   ```bash
   npm run dev
   ```

2. Visit your site from different IPs (use VPN or proxy)

3. Check Traffic Dashboard:

   ```
   http://localhost:5555/admin/trafik
   ```

4. You should see country and city information for visitors

## Troubleshooting

### Database not found

```
❌ GeoIP database not found. Set GEOIP_DB_PATH environment variable.
```

**Solution:** Set the correct path in `.env` or download the database.

### Invalid license key

```
❌ Download failed: 403 Forbidden
```

**Solution:** Check your license key in `.env` file.

### Lookup failed for specific IPs

This is normal for:

- Private IPs (192.168.x.x, 10.x.x.x)
- Localhost (127.0.0.1)
- Some VPN/proxy IPs

## Performance

- **Cache TTL:** 5 minutes (configurable in `server/lib/geoip.ts`)
- **Memory usage:** ~75 MB for database + cache
- **Lookup time:** < 1ms (local database)

## Production Deployment

### Vercel

MaxMind works on Vercel Serverless Functions. ✅ **Yapılandırma uygulandı** — `vercel.json` artık şunları içeriyor:

1. **`buildCommand` → `npm run db:geoip-prepare`**: build sırasında GeoLite2-City'yi indirir (`scripts/download-geoip-db.js prepare`), çıkarır, `data/GeoLite2-City.mmdb` olarak hazırlar ve arşivi temizler.
2. **`functions["api/index.ts"].includeFiles = "data/GeoLite2-City.mmdb"`**: build'de üretilen dosyayı Serverless Function paketine **dahil eder**.

> ⚠️ **Neden `includeFiles` zorunlu?** Vercel, fonksiyon paketini Node File Trace ile oluşturur — build sırasında indirilen dosyalar runtime'a **otomatik ulaşmaz**. `includeFiles` glob'u build bitince çözülür ve dosyayı fonksiyonun çalışma dizinine (`data/GeoLite2-City.mmdb`) ekler. 62 MB, fonksiyonun 250 MB paket limitinin altında.
>
> `prepare` adımı **strict** tasarlandı (transient hatalar için 3 deneme): dosya üretilemezse build **net bir hata mesajıyla çöker**. Bu bilinçli — GeoIP sağlanamıyorsa sessizce eksik konum verisiyle yayınlamak yerine sorun anında görünür. (Ör. ücretsiz MaxMind anahtarları yıllık sürede dolar; süresi dolmuş anahtarla deploy yapmak istemezsiniz.)

**Gerekli Vercel ortam değişkenleri** (Project Settings → Environment Variables):

```
MAXMIND_ACCOUNT_ID=<hesap id>
MAXMIND_LICENSE_KEY=<lisans anahtarı>
```

Yerel test (script `.env`'i yüklemez — önce anahtarları export edin):

```bash
# Windows Git Bash: source .env.local
set -a && source .env.local && set +a
npm run db:geoip-prepare   # indir (3 deneme) + çıkart + temizle
npm run db:geoip-check     # mmdb'yi doğrula
```

### Docker

```dockerfile
COPY data/GeoLite2-City.mmdb /app/data/
ENV GEOIP_DB_PATH=/app/data/GeoLite2-City.mmdb
```

## Privacy & GDPR

- MaxMind GeoLite2 is **GDPR compliant**
- IP addresses are not stored in the database
- You should still inform users about IP logging in your privacy policy
- Consider anonymizing IP addresses after processing

## API Reference

### `lookupIP(ip: string): Promise<GeoIPResult | null>`

```typescript
import { lookupIP } from './server/lib/geoip';

const geo = await lookupIP('8.8.8.8');
// Result:
// {
//   country: 'United States',
//   countryCode: 'US',
//   city: 'Mountain View',
//   region: 'California',
//   timezone: 'America/Los_Angeles',
//   latitude: 37.4056,
//   longitude: -122.0775
// }
```

### `clearCache(): void`

Clear the in-memory cache.

### `getCacheStats(): { size: number; ttl: number }`

Get cache statistics.

## License

- MaxMind GeoLite2 is free but requires attribution
- Add this to your site's privacy policy:
  > "This product includes GeoLite2 data created by MaxMind, available from https://www.maxmind.com"

## Support

- MaxMind Documentation: https://dev.maxmind.com/geoip/docs/
- GeoIP2-node Package: https://github.com/maxmind/GeoIP2-node
- FinancialCalcPro Issues: https://github.com/your-repo/issues
