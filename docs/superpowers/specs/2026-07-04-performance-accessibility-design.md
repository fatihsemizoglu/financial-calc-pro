# FinancialCalcPro — Performans ve Erişilebilirlik İyileştirmeleri Design Doc

**Tarih:** 2026-07-04  
**Durum:** Taslak — kullanıcı review’i bekleniyor  
**Sahibi:** AI Coding Agent  
**İlgili alanlar:** Frontend, PWA, Erişilebilirlik, Performans

---

## 1. Özet ve Hedefler

FinancialCalcPro’nun frontend tarafında kullanıcı deneyimini artırmak ve platformu daha kapsayıcı hale getirmek amacıyla dört ana iyileştirme paketi tasarlanmıştır:

1. **Lazy loading** ile ilk sayfa yüklemesini hızlandırmak
2. **PWA offline modu** ile internet bağlantısı kesildiğinde temel işlevlerin çalışmasını sağlamak
3. **Klavye navigasyonu** ile uygulamanın tamamen klavye ile kullanılabilir olmasını sağlamak
4. **Renk kontrastı iyileştirmeleri** ile WCAG AA (mümkünse AAA) standartlarına ulaşmak

### Başarı Kriterleri

| Metrik                    | Hedef                                                  |
| ------------------------- | ------------------------------------------------------ |
| Lighthouse Performance    | ≥ 90                                                   |
| Lighthouse Accessibility  | ≥ 95                                                   |
| First Contentful Paint    | < 1.8 sn                                               |
| Time to Interactive       | < 3.5 sn                                               |
| Klavye ile tam navigasyon | Tüm public + admin sayfaları                           |
| Offline cache kapsamı     | Ana sayfa, kategoriler, son 10 hesaplama, blog listesi |

---

## 2. Kapsam

### Dahil Edilenler

- Route ve bileşen düzeyinde lazy loading
- Görsel lazy loading ve optimizasyon
- Custom service worker ve offline cache stratejileri
- IndexedDB tabanlı hesaplama sonucu önbellekleme
- Offline durum göstergesi ve background sync
- Skip link, focus trap, roving tabindex
- `:focus-visible` ve global focus yönetimi
- Klavye kısayolları (admin ve hesaplama sayfaları)
- WCAG AA/AAA renk kontrastı düzeltmeleri
- `prefers-reduced-motion` ve `prefers-contrast` desteği
- Ekran okuyucu uyumlu ARIA landmark’ları ve live region’lar
- Vitest ve Playwright ile test kapsamı

### Hariç Tutulanlar

- Backend API değişiklikleri (mevcut API kullanılır)
- Yeni hesaplama türleri veya formüller
- Admin paneli içerik düzenleyici yeniden tasarımı (ayrı design doc konusu)
- Dashboard widget’ları ve animasyonlu veri görselleştirmeleri (ayrı design doc konusu)
- i18n ve çoklu dil desteği

---

## 3. Mimari ve Modüler Yapı

Mevcut `client/src/lib/lazyLoad.tsx`, `LazyMount.tsx`, `useAccessibility.ts`, `ThemeContext` ve `AuthContext` yapıları korunarak aşağıdaki dosya/dizin yapısı önerilir:

```
client/src/
├── lib/
│   ├── lazyLoad.tsx              # Mevcut: lazy load utility
│   ├── a11y.ts                   # YENİ: focus trap, skip link, announce helpers
│   ├── serviceWorker.ts          # YENİ: SW kayıt/kontrol mantığı
│   └── offlineCache.ts           # YENİ: hesaplama/blog verisi önbellekleme stratejisi
├── hooks/
│   ├── useAccessibility.ts       # Mevcut: genişletilecek
│   ├── useLazyImage.ts           # Mevcut
│   ├── useOnlineStatus.ts        # YENİ: online/offline durumu
│   └── usePrefersReducedMotion.ts # YENİ: animasyon tercihi
├── components/
│   ├── LazyMount.tsx             # Mevcut
│   ├── LazyImage.tsx             # Mevcut
│   ├── SkipLink.tsx              # YENİ: sayfa içi atlayış bağlantısı
│   ├── FocusTrap.tsx             # YENİ: modal/drawer focus yönetimi
│   ├── A11yAnnouncer.tsx         # YENİ: ekran okuyucu bildirimleri
│   └── OfflineIndicator.tsx      # YENİ: offline durum bildirimi
├── contexts/
│   └── OfflineContext.tsx        # YENİ: offline state ve cache erişimi
└── service-worker/
    └── sw.ts                     # YENİ: Vite/Vite PWA ile derlenecek SW
```

### Prensipler

- **İzolasyon:** Her modül tek bir sorumluluk taşır.
- **Geriye uyumluluk:** Mevcut route ve sayfalar bozulmadan yavaş geçiş yapılır.
- **Opsiyonel davranış:** PWA ve offline özellikler desteklemeyen tarayıcılarda sessizce devre dışı kalır.
- **Test edilebilirlik:** Her hook ve utility için birim test yazılır.

---

## 4. Lazy Loading

### 4.1 Mevcut Durum

`App.tsx` içinde `React.lazy()` ile route düzeyinde lazy loading zaten uygulanmaktadır. `vite.config.ts` içinde `manualChunks` ile vendor ve admin chunk’ları ayrılmıştır.

### 4.2 Yapılacaklar

- **Bileşen lazy loading:** `LazyMount` + `IntersectionObserver` ile ağır bileşenler (hesaplama grafikleri, blog yorumları, alt footer alanları) viewport’a yaklaştığında yüklenir.
- **Görsel lazy loading:** Mevcut `LazyImage.tsx` kullanımı tüm `<img>`’lerde standart hale getirilir; `loading="lazy"` ve `decoding="async"` eklenir.
- **İnce taneli code splitting:** `vite.config.ts` içindeki `manualChunks`, hesaplama sayfalarına özel chunk’larla genişletilir (örn. `calculator-kdv`, `calculator-kredi`).
- **Skeleton UX:** Yükleme sırasında mevcut `SkeletonLoaders.tsx` kullanılır.

### 4.3 Hedef Metrikler

- İlk sayfa yüklemesinde JS boyutunda ~%20-30 azalma.
- Lighthouse Performance puanında 10-15 puan artış.

---

## 5. PWA Offline Modu

### 5.1 Service Worker

Custom service worker tercih edilir; kontrol tamamen elimizde olur.

- **Dosya:** `client/src/service-worker/sw.ts`
- **Kayıt:** `client/src/lib/serviceWorker.ts` üzerinden `App.tsx`’te çağrılır.
- **Build:** Vite build aşamasında `sw.ts` derlenip `dist/public/sw.js` olarak çıkar; kayıt `serviceWorker.ts` üzerinden yapılır.
- **Geliştirme ortamı:** SW devre dışı bırakılır (`index-dev.ts`’teki service worker unregister mantığı korunur).

### 5.2 Cache Stratejileri

| Kaynak                                              | Strateji                            | Açıklama                                         |
| --------------------------------------------------- | ----------------------------------- | ------------------------------------------------ |
| Static assets (JS, CSS, font, ikon)                 | `CacheFirst`                        | Uzun süreli cache                                |
| API yanıtları (kategoriler, hesaplama/blog listesi) | `StaleWhileRevalidate`              | Hızlı gösterim + arka planda güncelleme          |
| Hesaplama sonuçları / karşılaştırmalar              | `NetworkFirst` + IndexedDB fallback | Son 50 hesaplama sonucu offline görüntülenebilir |

### 5.3 Offline Özellikleri

- **Offline fallback:** `offline.html` sayfası; API başarısız olursa kullanıcıya bilgilendirme mesajı gösterilir.
- **Install prompt:** Mevcut `PwaInstallBanner.tsx` iyileştirilir; yalnızca destekleyen tarayıcılarda ve uygun zamanlarda görünür.
- **Background sync:** Form gönderimleri (`/api/feedback`, `/api/newsletter`, `/api/contact`) offline’da IndexedDB kuyruğuna alınır; bağlantı gelince otomatik gönderilir. Başarısız olursa kullanıcıya bildirilir.

### 5.4 OfflineContext

- `useOnlineStatus` hook’u ile global online/offline durum takibi.
- `OfflineIndicator.tsx` bileşeni ile subtur bildirim.
- `api.ts` network hatasında offline cache’ten veri dönecek şekilde genişletilir.

---

## 6. Klavye Navigasyonu

### 6.1 Yapılacaklar

- **Skip Link:** `SkipLink.tsx` ile ekran okuyucu ve klavye kullanıcıları ana içeriğe hızlıca atlar.
- **Focus görünürlüğü:** `:focus-visible` stili global CSS’te tanımlanır; mevcut `a11y-improvements.css` genişletilir.
- **Focus trap:** `FocusTrap.tsx` ile modal, drawer ve dialog’larda odak içeride kalır.
- **Roving tabindex:** Admin tabloları, sekme listeleri ve menülerde ok tuşlarıyla gezinti.
- **Escape kapanış:** Modal, drawer, dropdown, toast bildirimler `Escape` ile kapanır.
- **Klavye kısayolları:**
  - Admin panelinde `?` ile kısayol yardımı
  - Hesaplama sayfalarında `Ctrl/Cmd + Enter` ile hesaplama çalıştırma

### 6.2 Hedefler

- Tüm sayfalar `Tab` sırası mantıksal ve öngörülebilir.
- Ekran okuyucu kullanıcıları için ARIA label’lar eksiksiz.
- Klavye ile tüm admin işlemleri yapılabilir.

---

## 7. Renk Kontrastı İyileştirmeleri

### 7.1 Hedef

WCAG AA (ve mümkünse AAA) kontrast oranlarına ulaşmak.

### 7.2 Yapılacaklar

- **Renk denetimi:** Mevcut `COLOR_CONTRAST_AUDIT.md` güncellenir; Tailwind renk kombinasyonları otomatik denetlenir.
- **Kontrast düzeltmeleri:**
  - Açık tema: metin en az `#334155` (slate-700), arka plan `#f8fafc` (slate-50)
  - Koyu tema: metin en az `#e2e8f0` (slate-200), arka plan `#0f172a` (slate-900)
  - Düğme, link ve hata mesajlarında minimum 4.5:1 kontrast
- **Renk dışı bilgi göstergeleri:** Hatalar yalnızca renkle değil, ikon + metin ile belirtilir.
- **Yüksek kontrast modu:** `prefers-contrast: more` medya sorgusu desteklenir.
- **Renk körlüğü testi:** Sim Daltonism veya benzeri araçlarla ana sayfa ve admin paneli kontrol edilir.

### 7.3 ARIA ve Ekran Okuyucu

- Landmark’lar (`<main>`, `<nav>`, `<aside>`, `<header>`) doğru kullanılır.
- `A11yAnnouncer.tsx` ile sayfa değişiklikleri ve hesaplama sonuçları duyurulur.
- Dekoratif ikonlar `aria-hidden="true"` ile gizlenir.
- Form hataları `aria-describedby` ile input’lara bağlanır.

---

## 8. Veri Akışı

```text
[service-worker]  ←→  [Cache API / IndexedDB]
        ↓
[OfflineContext Provider]  ←→  [useOnlineStatus hook]
        ↓
[Pages/Components]  ←→  [api.ts]  ←→  [network or cache fallback]
```

- `OfflineContext`, global çevrimdışı durumu ve önbellek verisini sunar.
- `api.ts`, network isteği başarısız olursa cache’ten veri dönecek şekilde genişletilir.
- Hesaplama sonuçları `offlineCache.ts` üzerinden IndexedDB’ye kaydedilir.
- IndexedDB store: `offline_cache` (key: slug/route, value: `{ data, timestamp, type }`).
- Cache limiti: Her tür için maksimum 50 kayıt; LRU (Least Recently Used) politikasıyla eski kayıtlar silinir.
- Cache TTL: Dinamik API verileri için 24 saat; hesaplama sonuçları için 7 gün.

---

## 9. Hata Yönetimi

| Senaryo                             | Önlem                                                        |
| ----------------------------------- | ------------------------------------------------------------ |
| Service Worker kaydı başarısız      | Sessizce atla; uygulama normal çalışmaya devam eder          |
| Offline API çağrısı                 | Cache’ten fallback; yoksa kullanıcıya bilgi mesajı           |
| Lazy load chunk hatası              | `retry()` mekanizması + network hatası bildirimi             |
| Erişilebilirlik attribute eksikliği | `eslint-plugin-jsx-a11y` ile geliştirme aşamasında yakalanır |
| Kontrast hatası                     | `COLOR_CONTRAST_AUDIT.md` + otomatik check ile tespit        |

- Tüm hatalar mevcut `ErrorBoundary.tsx` ile sınırlandırılır.
- Offline yazma işlemleri background sync kuyruğuna alınır; başarısız olursa kullanıcıya bildirilir.

---

## 10. Test Stratejisi

### 10.1 Unit Testler (Vitest)

- `useOnlineStatus.test.ts`: online/offline geçişleri
- `a11y.test.ts`: focus trap, skip link, roving tabindex helpers
- `offlineCache.test.ts`: IndexedDB read/write/delete
- `lazyLoad.test.ts`: IntersectionObserver mock ile lazy mount

### 10.2 E2E Testler (Playwright)

- Admin girişi tamamen klavye ile yapılabilir.
- Offline modda ana sayfa ve bir hesaplama sayfası görüntülenebilir.
- `axe-core` entegrasyonu ile WCAG AA kontrast kontrolü.
- PWA install banner’ının doğru koşullarda görünmesi.

### 10.3 Manuel Testler

- Lighthouse performans ve erişilebilirlik denetimi.
- Farklı tarayıcılarda ve mobilde klavye navigasyonu.
- Ekran okuyucu testi (NVDA/VoiceOver).

---

## 11. Riskler ve Azaltma Stratejileri

| Risk                                             | Etki   | Azaltma                                                           |
| ------------------------------------------------ | ------ | ----------------------------------------------------------------- |
| Service Worker cache’i eski JS/CSS servis eder   | Yüksek | Cache versiyonlama ve build hash’li dosya isimleri                |
| Lazy loading fazla chunk oluşturur               | Orta   | `manualChunks` optimize edilir; kritik route’lar önceden yüklenir |
| Erişilebilirlik değişiklikleri mevcut UI’ı bozar | Orta   | Aşamalı rollout ve görsel regresyon testleri                      |
| Offline cache veri tutarsızlığı                  | Orta   | IndexedDB şema versiyonlama ve cache invalidation                 |
| PWA install prompt spam                          | Düşük  | Kullanıcı etkileşiminden sonra en fazla bir kez göster            |

---

## 12. Sonraki Adımlar

1. Kullanıcı bu design doc’u review edip onaylar.
2. `writing-plans` skill’i ile implementasyon planı oluşturulur.
3. Plan onaylandıktan sonra kod implementasyonuna geçilir.
4. Her modül için ayrı testler yazılır ve review edilir.

---

## 13. Değişiklik Geçmişi

| Tarih      | Versiyon | Açıklama   | Yazar           |
| ---------- | -------- | ---------- | --------------- |
| 2026-07-04 | 0.1      | İlk taslak | AI Coding Agent |
