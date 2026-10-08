# Vercel Analytics + GeoIP Doğrulama Kontrol Listesi

Deploy sonrası Vercel'de `/api/analytics/track` uç noktasının `page_views` insert'ini **GeoIP verisiyle** yapıp yapmadığını uçtan uca doğrular.

> **Özet:** Kod tarafında `api/index.ts` artık Express ile aynı enrichment mantığını kullanıyor (`server/lib/analytics-enrichment.ts`) ve `getSupabase()` service-role key'i tercih ederek RLS'yi bypass ediyor. Aşağıdaki adımlar, **deploy yapılandırmasının** da bu koda ayak uydurduğunu doğrular.

---

## 0. Ön Koşullar (deploy öncesi — kritik)

### 0.1 Vercel ortam değişkenleri

| Değişken                    | Zorunlu?       | Neden                                                                                                                                                                                                                               |
| --------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SUPABASE_URL`              | ✅             | Supabase bağlantısı                                                                                                                                                                                                                 |
| `SUPABASE_ANON_KEY`         | ✅             | Genel istemci trafiği                                                                                                                                                                                                               |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ **kritik**  | `getSupabase()` bunu tercih eder. **Yoksa** anon key'e düşer → `page_views` insert'i RLS yüzünden reddedilir (`42501 permission denied`) ve veri sessizce kaybolur (yalnızca `[Analytics] page_views insert failed:` logu görünür). |
| `MAXMIND_ACCOUNT_ID`        | Seçenek A için | Build'de GeoIP DB indirmek için                                                                                                                                                                                                     |
| `MAXMIND_LICENSE_KEY`       | Seçenek A için | Build'de GeoIP DB indirmek için                                                                                                                                                                                                     |

### 0.2 GeoIP veritabanı Vercel'de — yapılandırma hazır ✅, env anahtarları gerekli

`vercel.json` artık GeoIP'i build'de hazırlıyor (**Seçenek A + `includeFiles` kombinasyonu** — ikisi de gerekli, çünkü Vercel build sırasında indirilen dosyaları `includeFiles` olmadan fonksiyon runtime'ına taşımaz):

- `buildCommand` → `npm run db:geoip-prepare` (indir **3 denemeyle** + çıkart + temizle; **strict** — dosya üretilemezse build net hatayla çöker; transient MaxMind hataları retry ile emilir)
- `functions["api/index.ts"].includeFiles = "data/GeoLite2-City.mmdb"` (build çıktısını fonksiyon paketine ekler — Vercel build'de üretilen dosyaları bu olmadan runtime'a taşımaz)

**Deploy öncesi yapılacak tek şey** — Vercel ortam değişkenleri (build sırasında kullanılır):

```
MAXMIND_ACCOUNT_ID=<hesap id>
MAXMIND_LICENSE_KEY=<lisans anahtarı>
```

> ⚠️ **Strict tasarım:** `MAXMIND_*` eksik/yanlış/geçersizse (ücretsiz MaxMind anahtarları sürede dolar) build `❌ GeoIP download failed after retries.` hatasıyla **çöker** — bu bilinçli: GeoIP sağlanamıyorsa sessizce eksik veriyle yayınlamak yerine sorun anında görünür. Acil deploy gerekirse bu adımı geçici olarak buildCommand'dan çıkarabilirsiniz.

Deploy sonrası build log doğrulaması: **Build log'unda** `✅ GeoIP ready for the Serverless Function bundle.` satırını arayın.

### 0.3 CSRF

`/api/analytics/track` CSRF muafiyet listesinde (`server/lib/csrf.ts`) ve Vercel handler'ında CSRF yok → curl ile doğrudan test edilebilir, token gerekmez.

---

## 1. Deploy + Hazırlık

1. Değişiklikleri push edin ve Vercel deploy'unun **başarılı** olduğunu doğrulayın (Dashboard → Deployments).
2. Production URL: `https://financialcalcpro.vercel.app` (deploy preview URL'si de kullanılabilir).
3. Fonksiyon loglarını açın: **Dashboard → Deployments → [deploy] → Functions → api** — insert hataları burada `[Analytics] page_views insert failed:` olarak görünür.

---

## 2. API Testleri (curl)

> ⚠️ **IP notu:** Vercel, `X-Forwarded-For` başlığını kendi altyapısıyla **gerçek istemci IP'siyle** set eder; curl ile gönderdiğiniz değer güvenilir şekilde geçersiz kılınır. Yani kaydedilen IP, curl'ü çalıştırdığınız makinenin IP'si olur — GeoIP doğrulaması için **Bölüm 3'te gerçek egress IP** kullanılır.

### Test 1 — Temel POST (başarı beklentisi)

```bash
curl -s -X POST https://financialcalcpro.vercel.app/api/analytics/track \
  -H 'Content-Type: application/json' \
  -H 'User-Agent: VercelVerify/1.0 (Windows NT 10.0; Win64; x64)' \
  -H 'Referer: https://www.google.com/search?q=maa%C5%9F+hesaplama' \
  -d '{"path":"/vercel-verify-basic","isUnique":true}'
```

Beklenen: `{"success":true}` — uç nokta **tasarım gereği** hata durumlarında da `true` döner (analitik asla sayfayı bozmamalı), bu yüzden yalnızca `success:true` yeterli değildir; Bölüm 3'te satırı sorgulayın.

### Test 2 — Eksik path (400 beklentisi)

```bash
curl -s -i -X POST https://financialcalcpro.vercel.app/api/analytics/track \
  -H 'Content-Type: application/json' \
  -d '{}'
```

Beklenen: HTTP `400` + `{"error":"Path is required"}`

### Test 3 — Gerçek egress IP ile GeoIP eşleşmesi

```bash
# (a) curl'ün çıkış IP'sini ve konumunu öğren
curl -s https://ipinfo.io/json | jq '.ip, .country, .city'

# (b) track çağır (mobil UA + Yandex referrer — zengin veri üretir)
curl -s -X POST https://financialcalcpro.vercel.app/api/analytics/track \
  -H 'Content-Type: application/json' \
  -H 'User-Agent: Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36' \
  -H 'Referer: https://yandex.com/search/?text=vergi+hesaplama' \
  -d '{"path":"/vercel-verify-geo","isUnique":false}'
```

Beklenen: `success:true`; Bölüm 3'teki satırda `country/city` → ipinfo.io'nun verdiği ülke/şehirle **eşleşmeli**.

---

## 3. Veritabanı Doğrulaması (Supabase)

Aşağıdaki script'i proje kökünde `npx tsx` ile çalıştırın (`.env.local`'daki anahtarları kullanır — Vercel'dekiyle aynı olmalı):

```bash
cat > /tmp/vercel-verify.mts << 'EOF'
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import { createClient } from '@supabase/supabase-js';
const sb = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

// 1) Test satırları (sayı + ayrıntı)
const { data, error } = await sb
  .from('page_views')
  .select('path, ip_address, country, city, region, latitude, longitude, device_type, browser, os, search_term, created_at')
  .like('path', '/vercel-verify-%')
  .order('created_at', { ascending: false })
  .limit(10);
if (error) { console.log('SORGULAMA HATASI:', error.message); process.exit(1); }
console.log('page_views test satırı:', data?.length ?? 0);
for (const r of data ?? []) {
  console.log(JSON.stringify({
    path: r.path, ip: r.ip_address, country: r.country, city: r.city,
    lat: r.latitude, lng: r.longitude, device: r.device_type,
    browser: r.browser, os: r.os, search_term: r.search_term,
  }));
}

// 2) traffic_stats sayacı bugünün satırını içermeli
const today = new Date().toISOString().split('T')[0];
const { data: ts } = await sb.from('traffic_stats').select('*').eq('date', today).single();
console.log('traffic_stats bugün:', ts ? JSON.stringify(ts) : 'KAYIT YOK');

// 3) Temizlik (doğrulama sonrası çalıştırın)
// await sb.from('page_views').delete().like('path', '/vercel-verify-%');
EOF
cp /tmp/vercel-verify.mts ./vercel-verify.mts && npx tsx ./vercel-verify.mts; rm -f ./vercel-verify.mts
```

### Beklenen sonuç matrisi

| Sütun                            | GeoIP kuruluysa (0.2 ✓)            | Kurulu değilse (0.2 ✗) |
| -------------------------------- | ---------------------------------- | ---------------------- |
| `country` / `city` / `region`    | Ülke/şehir **dolu**                | `null`                 |
| `latitude` / `longitude`         | Koordinat dolu                     | `null`                 |
| `device_type` / `browser` / `os` | Dolu (UA'dan — her koşulda)        | Dolu (UA'dan)          |
| `search_term`                    | Referrer'dan (Google/Yandex/Bing…) | Referrer'dan           |
| `traffic_stats` sayacı           | Artmış                             | Artmış                 |

**Geçer test ölçütü:** Test 1 ve 3'ün satırları **insert edilmiş** olmalı (ip_address dolu) ve `country` değeri ipinfo.io egress IP'siyle eşleşmeli. Ülke `null` ise Ön Koşul 0.2 ihlali var demektir.

---

## 4. Tarayıcı Doğrulaması (gerçek trafik)

1. Production'da bir hesaplama sayfası açın (ör. `/maas-hesaplama`).
2. 30 saniye bekleyin (sendBeacon asenkron, sayfa kapanınca da gönderilir).
3. `page_views`'te o path için son satırı sorgulayın — `country` dolu olmalı.
4. **Admin → Trafik** sayfası: "Konumlar" bölümünde ülke/şehir görünmeli; Cihazlar/Tarayıcılar dağılımı da dolmalı.

---

## 5. Sorun Giderme

| Belirti                                      | Olası neden                                       | Çözüm                                                                                                                                     |
| -------------------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `success:true` ama `page_views`'te satır yok | `SUPABASE_SERVICE_ROLE_KEY` eksik → RLS `42501`   | Vercel env'ine service-role key ekleyin, redeploy edin                                                                                    |
| `country`/`city` null                        | GeoIP DB fonksiyon paketinde yok                  | Build log'unda `✅ GeoIP ready for the Serverless Function bundle.` satırını arayın; yoksa `MAXMIND_*` env'lerini kontrol edin (bkz. 0.2) |
| Log: `[Analytics] page_views insert failed:` | Insert hatası (RLS / şema değişikliği)            | Log ayrıntısını okuyun; `page_views` şemasını doğrulayın                                                                                  |
| HTTP 400 `Path is required`                  | Body'de `path` yok                                | `-d '{"path":"/deneme"}'` kullanın                                                                                                        |
| `traffic_stats` artmıyor                     | `date` bugünün tarihi değil / farklı zaman dilimi | UTC bugününü kontrol edin                                                                                                                 |

---

## 6. Temizlik

Test satırlarını silin (script'te yorum satırı olarak hazır):

```ts
await sb.from('page_views').delete().like('path', '/vercel-verify-%');
```
