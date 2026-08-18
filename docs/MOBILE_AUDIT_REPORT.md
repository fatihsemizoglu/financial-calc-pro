# Mobil Sürüm Denetim Raporu

**Tarih:** 2026-08-15
**Kapsam:** Hesaplama sayfalarının mobil görünümü (iPhone 13 viewport — 390×844)
**Araç:** Playwright (Chromium 1223, headless) + `scripts/mobile-audit.mjs`
**Test verisi:** API yanıtları route() ile mock'landı

---

## Özet

| Metrik                                           | Sonuç    |
| ------------------------------------------------ | -------- |
| Test edilen sayfa sayısı                         | 6        |
| Yatay taşma (overflow) tespit edilen sayfa       | 0        |
| Küçük dokunma hedefi (<32px) tespit edilen buton | 0        |
| Konsol / sayfa hatası                            | 0        |
| Genel durum                                      | ✅ Temiz |

Test edilen URL'ler:

- `/` (Ana sayfa)
- `/hesaplamalar` (Hesaplama listesi)
- `/hesaplama/kredi`, `/hesaplama/mevduat-faizi`, `/hesaplama/doviz`, `/hesaplama/kdv`

---

## 1. Yatay Taşma (Horizontal Overflow) Denetimi

`document.documentElement.scrollWidth > window.innerWidth` koşulu arandı; taşma yapan ilk 5 element raporlandı.

**Sonuç:** Tüm test edilen sayfalarda `docWidth/viewWidth delta = 0px`. Yatay kaydırma yok.

Bunu sağlayan kritik Tailwind sınıfları:

- `CalculationDetail.tsx:720,740` — `container mx-auto max-w-full px-3 sm:px-4`
- `CalculationDetail.tsx:742,744` — `mx-auto w-full max-w-4xl min-w-0 space-y-6 sm:space-y-8`
- `CalcDetailForm.tsx:74` — `Card max-w-full overflow-hidden rounded-2xl`
- `CalcDetailResult.tsx:139,146` — `max-w-full overflow-hidden` (animasyonlu sonuç kartı)
- `ScenarioCompare.tsx:153` — `-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0`

---

## 2. Dokunma Hedefi (Touch Target) Denetimi

Görünür tüm `<button>` elementleri ölçüldü; 32×32 px altında kalan ve boş olmayan butonlar raporlandı.

**Sonuç:** 32×32 altında dokunma hedefi tespit edilmedi.

Hesaplama sayfasındaki buton boyutları:

| Buton                                      | Yükseklik                               | Davranış            |
| ------------------------------------------ | --------------------------------------- | ------------------- |
| Hesapla (ana CTA)                          | 48 px (`h-12`)                          | ✓ Apple HIG ≥44 px  |
| Yeniden Hesapla                            | 48 px (`h-12`)                          | ✓                   |
| Toplu Giriş                                | 48 px (`h-12`)                          | ✓                   |
| Paylaş / Sepete Ekle / Senaryo / Sesli Oku | 36 px (`size="sm"`)                     | ≥32 px ✓            |
| Tablo senaryo sil (Trash2)                 | 24×24 px (içi), buton kapsayıcısı 32 px | ✓ Kapsayıcı yeterli |

---

## 3. JS Hata Denetimi

`pageerror` ve `console.error` eventleri dinlendi (CORS ve fetch kaynaklı network hataları filtrelendi).

**Sonuç:** Test süresince hiçbir sayfa hatası veya React render hatası oluşmadı.

---

## 4. Bileşen Bazlı Mobil Uyum Analizi

### 4.1. CalculationDetail.tsx

- `max-w-full`, `min-w-0`, `space-y-4 sm:space-y-8` ✓
- Padding `px-3 sm:px-4` ile kademeli ✓
- Breadcrumb container `px-3 pt-4 sm:px-4 sm:pt-6` ✓
- "Detaylı Açıklama" ve "Diğer Hesaplama Araçları" kartları `max-w-full overflow-hidden rounded-2xl` ✓

### 4.2. CalcDetailHeader.tsx

- Üst rozet + tarih grubu `flex items-center justify-center sm:justify-start` — mobilde ortalı, kabul edilebilir ✓
- Tarih badge'leri flex-wrap davranışına uygun ✓

### 4.3. CalcDetailForm.tsx

- Buton grubu `flex flex-col gap-3 sm:flex-row` — mobilde dikey yığılma ✓
- Input `h-11 min-w-0 rounded-xl`, font `text-base sm:text-sm` (iOS zoom engelleme: ≥16px mobilde) ✓
- "Toplu Giriş" butonu ikonlu, etiket görünür ✓
- Toplu veri senaryosu navigasyonu (`bulkRows.length > 0`) `flex-col sm:flex-row` ile responsive ✓

### 4.4. CalcDetailResult.tsx

- Başlık satırı `flex-col gap-3 sm:flex-row sm:items-start sm:justify-between` ✓
- Aksiyon butonları (Sesli Oku, Sepete Ekle, Senaryo Kaydet, Paylaş) `flex w-full flex-wrap items-center gap-1.5 sm:w-auto sm:justify-end` — mobilde wrappable ✓
- Paylaşım dropdown menüsü `absolute right-0 top-full mt-2 w-56 z-30` — 390 px ekranda sağa yaslanır, viewport'tan taşmaz ✓
- Sonuç öğeleri `flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:p-4` ✓
- Sonuç değerleri `break-words` ile uzun sayılarda satır kaydırma ✓

### 4.5. CalcResultCharts.tsx

- `ResponsiveContainer width="100%" height={260}` — Recharts otomatik responsive ✓
- Pasta grafik `outerRadius={90}` — 390 px ekranda etiketler görünür; `fontSize={11}` ✓
- Çubuk grafik `XAxis angle={-25}` etiket eğimi + `interval={0}` — tüm etiketler gösterilir, taşma riski X ekseni `dataKey="name"` uzunluğuna bağlı (escape edilmiş Türkçe karakterlerle birlikte ortalama 6-14 karakter) ✓

### 4.6. ScenarioCompare.tsx

- Tablo `-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0` — mobilde yatay kaydırma ✓
- `min-w-[520px]` içerik zorunlu kılındığı için mobilde doğal kaydırma ✓
- Senaryo badge'leri `flex-wrap` ✓

### 4.7. CustomHtmlCalculator.tsx (eski HTML hesaplayıcılar)

- Iframe `width: 100%`, `scrolling="no"` (yükseklik JS ile hesaplanır) ✓
- `@media (max-width: 640px)` blokları:
  - Tüm grid'ler `grid-template-columns: 1fr` ✓
  - `input/select/textarea/button { width: 100% !important; font-size: 16px !important; }` — iOS zoom engelleme ✓
  - Padding `min(10px, 3vw)` ✓
  - `overflow-x: hidden` html/body üzerinde ✓
  - `[style*="width"]` ve `[style*="min-width"]` max-width düzeltmesi ✓
- Print stilleri mobil `@media print` içinde renk korumalı ✓

---

## 5. Tespit Edilen Küçük Riskler (Engelleyici Değil)

| #   | Konum                                        | Risk                                                                                        | Öneri                                                                         |
| --- | -------------------------------------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 1   | `CalcDetailResult.tsx:241` Paylaşım dropdown | 320 px ekran (eski Android) için `w-56` (224px) + `right-0` sığabilir ama metin kesilebilir | `max-w-[calc(100vw-2rem)]` ekleyebilir                                        |
| 2   | `CalcDetailForm.tsx:152-188` Üç buton        | Mobilde tam genişlikte 3 buton ekranı dolduruyor                                            | "Toplu Giriş" ikon-only moduna izin verilebilir (`sm:` üstü metin göster)     |
| 3   | `CalcResultCharts.tsx:148` Pasta grafiği     | Çok uzun sonuç anahtarı varsa etiket üst üste binebilir                                     | `label={({percent}) => '%' + ...}` sadece yüzde gösterme seçeneği eklenebilir |

---

## 6. Reproduksiyon

```bash
# 1. Production build (mevcut) veya `npm run build` ile dist al
# 2. Statik serve (SPA fallback ile)
npx serve -s dist/public -l 5556

# 3. Mobil denetim
node scripts/mobile-audit.mjs
```

Ekran görüntüleri: `C:\Users\fsemi\AppData\Local\Temp\kilo\mobile-screenshots\`
Rapor JSON: `mobile-screenshots/report.json`

---

## 7. Sonuç

Hesaplama sayfalarının mobil sürümü **düzgün çalışıyor**. Öncelikli iyileştirmeler opsiyonel olup, kullanıcı deneyimini daha da artırabilir. Mevcut durum üretime uygun.

**Tavsiye:** `scripts/mobile-audit.mjs` dosyasını CI'a ekleyerek PR'larda otomatik mobil regresyon kontrolü sağlanabilir (`npm run test:mobile` script'i olarak `package.json`'a eklenebilir).
