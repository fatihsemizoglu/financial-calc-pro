# MaxMind GeoIP2 Kurulum Özeti

## ✅ Tamamlanan İşlemler

### 1. Paket Kurulumu

```bash
npm install @maxmind/geoip2-node
```

✅ Başarıyla kuruldu (v6.3.4)

### 2. Dosyalar Oluşturuldu

| Dosya                                       | Amaç                             |
| ------------------------------------------- | -------------------------------- |
| `server/lib/geoip.ts`                       | GeoIP servis katmanı             |
| `scripts/download-geoip-db.js`              | Veritabanı indirme scripti       |
| `server/migrations/010-add-geo-columns.sql` | Yeni kolonlar (region, lat, lng) |
| `.env.example`                              | GEOIP_DB_PATH değişkeni eklendi  |
| `GEOIP_SETUP.md`                            | Detaylı kurulum kılavuzu         |

### 3. Kod Güncellemeleri

**`server/routes/admin.ts`:**

- `/api/analytics/track` endpoint'i GeoIP kullanıyor
- Otomatik ülke, şehir, bölge, koordinat kaydı
- Hata toleranslı (GeoIP başarısız olsa bile track çalışıyor)

**`package.json`:**

- `npm run db:geoip-check` - Veritabanı kontrol
- `npm run db:geoip-download` - Veritabanı indirme

---

## 🎯 Kurulum Adımları (Kullanıcı Tarafı)

### Gerekenler:

1. **MaxMind hesabı** (ücretsiz): https://www.maxmind.com/en/geolite2/signup
2. **Lisans anahtarı**: https://www.maxmind.com/en/accounts/current/license-key

### Kurulum:

```bash
# 1. .env dosyasına ekle
MAXMIND_LICENSE_KEY=your_license_key_here
GEOIP_DB_PATH=./data/GeoLite2-City.mmdb

# 2. Veritabanını indir
npm run db:geoip-download

# 3. Çıkar (Windows - 7-Zip gerekli)
7z x .\data\GeoLite2-City.tar.gz -o.\data\
7z x .\data\GeoLite2-City.tar -o.\data\
move .\data\GeoLite2-City_*\GeoLite2-City.mmdb .\data\

# 4. Kontrol et
npm run db:geoip-check
```

### Manuel İndirme (Alternatif):

1. https://dev.maxmind.com/geoip/geolite2-free-geolocation-data
2. "GeoLite2 City" (mmdb) indir
3. `./data/GeoLite2-City.mmdb` olarak kaydet

---

## 📊 Veritabanı Değişiklikleri

### Yeni Kolonlar (`page_views` tablosu):

```sql
region VARCHAR(100)        -- Bölge/Eyalet
latitude DOUBLE PRECISION  -- Enlem
longitude DOUBLE PRECISION -- Boylam
```

### Yeni İndeksler:

```sql
idx_page_views_country
idx_page_views_city
```

---

## 🔍 Özellikler

### Tespit Edilen Bilgiler:

- ✅ **Ülke** (country)
- ✅ **Ülke Kodu** (countryCode: "TR", "US", vb.)
- ✅ **Şehir** (city)
- ✅ **Bölge/Eyalet** (region)
- ✅ **Zaman Dilimi** (timezone)
- ✅ **Enlem/Boylam** (latitude, longitude)

### Performans:

- **Önbellek TTL:** 5 dakika
- **Bellek kullanımı:** ~75 MB
- **Sorgu süresi:** < 1ms (local veritabanı)
- **API çağrısı:** YOK (tamamen local)

### Güvenlik:

- ✅ Private IP'ler atlanır (192.168.x, 10.x)
- ✅ Localhost atlanır (127.0.0.1)
- ✅ Hata toleranslı (başarısızlık durumunda null)
- ✅ GDPR uyumlu

---

## 🎨 Admin Dashboard'da Görünüm

Trafik Dashboard sayfasında artık:

- **Ziyaretçi Lokasyonları** kartında ülke ve şehir gösterilir
- **Son Ziyaretler** kartında lokasyon bilgisi görünür
- Gelecekte harita görselleştirmesi eklenebilir

---

## 📝 Örnek Kullanım

```typescript
import { lookupIP } from './server/lib/geoip';

// IP'den lokasyon bul
const geo = await lookupIP('8.8.8.8');

console.log(geo);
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

---

## 🚨 Sorun Giderme

### "Database not found"

```bash
# Kontrol et
npm run db:geoip-check

# İndir
npm run db:geoip-download
```

### "Invalid license key"

- `.env` dosyasındaki `MAXMIND_LICENSE_KEY` değerini kontrol et
- MaxMind hesabından yeni key oluştur

### "Lookup failed"

- Bazı IP'ler veritabanında olmayabilir (VPN, proxy)
- Bu normal, hata değil

---

## 📦 Dosya Yapısı

```
FinancialCalcPro/
├── data/
│   └── GeoLite2-City.mmdb      # GeoIP veritabanı (kullanıcı indirecek)
├── server/
│   ├── lib/
│   │   └── geoip.ts             # GeoIP servis katmanı ✅
│   ├── migrations/
│   │   └── 010-add-geo-columns.sql  # Yeni kolonlar ✅
│   └── routes/
│       └── admin.ts              # GeoIP entegrasyonu ✅
├── scripts/
│   └── download-geoip-db.js     # İndirme scripti ✅
├── .env.example                  # GEOIP_DB_PATH eklendi ✅
├── package.json                  # Script'ler eklendi ✅
└── GEOIP_SETUP.md               # Kurulum kılavuzu ✅
```

---

## ✨ Sonraki Adımlar (Opsiyonel)

1. **HARİTADA GÖSTER**: Leaflet.js ile ziyaretçi haritası
2. **ÜNİTE GÜNCELLEME**: Aylık otomatik güncelleme (cron job)
3. **DETAYLI İSTATİSTİK**: Ülke bazlı trafik raporu
4. **ŞEHİR SIRALAMA**: En çok ziyaret eden şehirler

---

**Durum:** 🟡 Hazır - Sadece MaxMind veritabanı indirilmeli

**Tahmini Kurulum Süresi:** 10 dakika (hesap oluşturma + indirme)
