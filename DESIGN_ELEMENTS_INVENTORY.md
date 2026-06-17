# FinancialCalcPro Tasarım Elementleri ve UI/UX Bileşen Envanteri

## 1. RENK PALETİ

### 1.1 Açık Tema (Light Mode)

```css
:root {
  /* Ana Renkler */
  --background: 210 6% 98%;
  --foreground: 210 6% 12%;
  --primary: 210 85% 42%;
  --primary-foreground: 210 85% 98%;
  --secondary: 210 8% 85%;
  --secondary-foreground: 210 8% 15%;

  /* Durum Renkleri */
  --muted: 210 8% 90%;
  --muted-foreground: 210 8% 35%;
  --accent: 210 10% 91%;
  --accent-foreground: 210 10% 18%;
  --destructive: 0 72% 45%;
  --destructive-foreground: 0 72% 98%;

  /* UI Elementleri */
  --border: 210 6% 88%;
  --input: 210 6% 75%;
  --ring: 210 85% 42%;

  /* Kart ve Popover */
  --card: 210 6% 96%;
  --card-foreground: 210 6% 12%;
  --card-border: 210 6% 92%;
  --popover: 210 6% 92%;
  --popover-foreground: 210 6% 12%;

  /* Sidebar */
  --sidebar: 210 6% 94%;
  --sidebar-foreground: 210 6% 12%;
  --sidebar-border: 210 6% 89%;
  --sidebar-primary: 210 85% 42%;
  --sidebar-primary-foreground: 210 85% 98%;

  /* Chart Renkleri */
  --chart-1: 210 85% 42%;
  --chart-2: 180 75% 38%;
  --chart-3: 150 65% 35%;
  --chart-4: 30 80% 40%;
  --chart-5: 270 70% 40%;

  /* Kenar Yuvarlatma */
  --radius: 0.5rem;
  --radius-lg: 0.5625rem;
  --radius-md: 0.375rem;
  --radius-sm: 0.1875rem;

  /* Gölgeler */
  --shadow-2xs: 0px 2px 0px 0px hsl(210 6% 12% / 0);
  --shadow-xs: 0px 2px 0px 0px hsl(210 6% 12% / 0);
  --shadow-sm: 0px 2px 0px 0px hsl(210 6% 12% / 0), 0px 1px 2px -1px hsl(210 6% 12% / 0);
  --shadow: 0px 2px 0px 0px hsl(210 6% 12% / 0), 0px 1px 2px -1px hsl(210 6% 12% / 0);
  --shadow-md: 0px 2px 0px 0px hsl(210 6% 12% / 0), 0px 2px 4px -1px hsl(210 6% 12% / 0);
  --shadow-lg: 0px 2px 0px 0px hsl(210 6% 12% / 0), 0px 4px 6px -1px hsl(210 6% 12% / 0);
  --shadow-xl: 0px 2px 0px 0px hsl(210 6% 12% / 0), 0px 8px 10px -1px hsl(210 6% 12% / 0);
  --shadow-2xl: 0px 2px 0px 0px hsl(210 6% 12% / 0);
}
```

### 1.2 Koyu Tema (Dark Mode)

```css
.dark {
  --background: 210 6% 8%;
  --foreground: 210 6% 95%;
  --primary: 210 85% 32%;
  --primary-foreground: 210 85% 98%;
  --secondary: 210 8% 18%;
  --secondary-foreground: 210 8% 90%;
  --muted: 210 8% 16%;
  --muted-foreground: 210 8% 70%;
  --accent: 210 10% 15%;
  --accent-foreground: 210 10% 88%;
  --destructive: 0 72% 35%;
  --destructive-foreground: 0 72% 98%;
  --border: 210 6% 18%;
  --input: 210 6% 30%;
  --ring: 210 85% 48%;
  --card: 210 6% 10%;
  --card-foreground: 210 6% 95%;
  --card-border: 210 6% 13%;
  --popover: 210 6% 14%;
  --popover-foreground: 210 6% 95%;
  --sidebar: 210 6% 12%;
  --sidebar-foreground: 210 6% 95%;
  --sidebar-border: 210 6% 16%;
  --sidebar-primary: 210 85% 48%;
  --sidebar-primary-foreground: 210 85% 98%;
  --chart-1: 210 85% 65%;
  --chart-2: 180 75% 68%;
  --chart-3: 150 65% 70%;
  --chart-4: 30 80% 65%;
  --chart-5: 270 70% 68%;
}
```

---

## 2. YAZI TİPLERİ

### 2.1 Font Stack

```css
font-family:
  'Inter',
  system-ui,
  -apple-system,
  BlinkMacSystemFont,
  'Segoe UI',
  Roboto,
  'Helvetica Neue',
  Arial,
  sans-serif;
```

### 2.2 Font Ağırlıkları

- 300 - Light
- 400 - Regular
- 500 - Medium
- 600 - Semibold
- 700 - Bold
- 800 - Extra Bold

### 2.3 Harici Font Bağlantısı

```html
<link
  href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Rubik:wght@300;400;500;600;700&display=swap"
  rel="stylesheet"
/>
```

---

## 3. UI BİLEŞEN SETİ (shadcn/ui Tabanlı)

### 3.1 Form Bileşenleri

| Bileşen     | Dosya              | Açıklama                                                                        |
| ----------- | ------------------ | ------------------------------------------------------------------------------- |
| Button      | `button.tsx`       | Buton bileşeni (variant: default, destructive, outline, secondary, ghost, link) |
| Input       | `input.tsx`        | Metin giriş alanı                                                               |
| Textarea    | `textarea.tsx`     | Çok satırlı metin alanı                                                         |
| Form        | `form.tsx`         | React Hook Form entegrasyonu                                                    |
| Select      | `select.tsx`       | Açılır liste                                                                    |
| Checkbox    | `checkbox.tsx`     | Onay kutusu                                                                     |
| RadioGroup  | `radio-group.tsx`  | Radyo buton grubu                                                               |
| Switch      | `switch.tsx`       | Açma/kapama anahtarı                                                            |
| Slider      | `slider.tsx`       | Aralık kaydırıcı                                                                |
| InputOTP    | `input-otp.tsx`    | OTP giriş alanı                                                                 |
| Toggle      | `toggle.tsx`       | Tek tuşlu açma/kapama                                                           |
| ToggleGroup | `toggle-group.tsx` | Çoklu toggle grubu                                                              |
| Label       | `label.tsx`        | Etiket                                                                          |

### 3.2 Navigasyon Bileşenleri

| Bileşen        | Dosya                 | Açıklama         |
| -------------- | --------------------- | ---------------- |
| NavigationMenu | `navigation-menu.tsx` | Menü navigasyonu |
| MenuBar        | `menubar.tsx`         | Menü çubuğu      |
| DropdownMenu   | `dropdown-menu.tsx`   | Açılır menü      |
| ContextMenu    | `context-menu.tsx`    | Sağ tık menüsü   |
| Breadcrumb     | `breadcrumb.tsx`      | İçerik haritası  |
| Pagination     | `pagination.tsx`      | Sayfalama        |
| Tabs           | `tabs.tsx`            | Sekmeler         |

### 3.3 Data Display Bileşenleri

| Bileşen     | Dosya              | Açıklama              |
| ----------- | ------------------ | --------------------- |
| Card        | `card.tsx`         | Kart bileşeni         |
| Table       | `table.tsx`        | Tablo                 |
| Badge       | `badge.tsx`        | Rozet/badge           |
| Avatar      | `avatar.tsx`       | Kullanıcı avatarı     |
| HoverCard   | `hover-card.tsx`   | Hover ile açılan kart |
| AspectRatio | `aspect-ratio.tsx` | En/boy oranı          |
| Skeleton    | `skeleton.tsx`     | Yükleme iskeleti      |
| StatCard    | `StatCard.tsx`     | İstatistik kartı      |

### 3.4 Feedback Bileşenleri

| Bileşen       | Dosya               | Açıklama            |
| ------------- | ------------------- | ------------------- |
| Toast         | `toast.tsx`         | Bildirim            |
| Toaster       | `toaster.tsx`       | Bildirim konteynerı |
| Alert         | `alert.tsx`         | Uyarı               |
| Progress      | `progress.tsx`      | İlerleme çubuğu     |
| AlertDialog   | `alert-dialog.tsx`  | Onay dialogu        |
| ConfirmDialog | `ConfirmDialog.tsx` | Özel onay dialogu   |

### 3.5 Overlay Bileşenleri

| Bileşen     | Dosya             | Açıklama                  |
| ----------- | ----------------- | ------------------------- |
| Dialog      | `dialog.tsx`      | Modal dialog              |
| Drawer      | `drawer.tsx`      | Yan çekmece               |
| Popover     | `popover.tsx`     | Açılır pencere            |
| Sheet       | `sheet.tsx`       | Yan panel                 |
| Tooltip     | `tooltip.tsx`     | İpucu                     |
| Collapsible | `collapsible.tsx` | Daraltılabilir alan       |
| Resizable   | `resizable.tsx`   | Boyutlandırılabilir panel |
| ScrollArea  | `scroll-area.tsx` | Kaydırma alanı            |
| Separator   | `separator.tsx`   | Ayraç                     |

### 3.6 Görsel Bileşenler

| Bileşen   | Dosya           | Açıklama                     |
| --------- | --------------- | ---------------------------- |
| Carousel  | `carousel.tsx`  | Kaydırmalı galeri            |
| Chart     | `chart.tsx`     | Grafik (Recharts/ApexCharts) |
| LazyImage | `LazyImage.tsx` | tembel yükleme görseli       |

---

## 4. ÖZEL BİLEŞENLER

### 4.1 Layout Bileşenleri

| Bileşen     | Dosya               | Açıklama           |
| ----------- | ------------------- | ------------------ |
| Layout      | `Layout.tsx`        | Ana layout         |
| AdminLayout | `AdminLayout.tsx`   | Admin panel layout |
| Header      | `layout/Header.tsx` | Header navigasyonu |
| Footer      | `layout/Footer.tsx` | Footer             |

### 4.2 Animasyonlu Bileşenler

| Bileşen         | Dosya                    | Açıklama            |
| --------------- | ------------------------ | ------------------- |
| AnimatedButton  | `AnimatedButton.tsx`     | Animasyonlu buton   |
| AnimatedCard    | `AnimatedCard.tsx`       | Animasyonlu kart    |
| AnimatedSection | `AnimatedSection.tsx`    | Animasyonlu section |
| ParallaxRings   | `Hero/ParallaxRings.tsx` | Parallax halkalar   |
| FloatingIcons   | `Hero/FloatingIcons.tsx` | Yüzen ikonlar       |

### 4.3 Hero Section Bileşenleri

| Bileşen          | Dosya                       | Açıklama          |
| ---------------- | --------------------------- | ----------------- |
| StandardHero     | `StandardHero.tsx`          | Standart hero     |
| HeroTitle        | `Hero/HeroTitle.tsx`        | Hero başlık       |
| HeroBackground   | `Hero/HeroBackground.tsx`   | Hero arka plan    |
| CategoryHero     | `Category/CategoryHero.tsx` | Kategori hero     |
| BlogDetailHeader | `Blog/BlogDetailHeader.tsx` | Blog detay header |
| ContactHero      | `Contact/ContactHero.tsx`   | İletişim hero     |

### 4.4 Editör Bileşenleri

| Bileşen        | Dosya                | Açıklama              |
| -------------- | -------------------- | --------------------- |
| RichTextEditor | `RichTextEditor.tsx` | Zengin metin editörü  |
| TiptapEditor   | `TiptapEditor.tsx`   | TipTap tabanlı editör |
| BlockEditor    | `BlockEditor.tsx`    | Blok editör           |

### 4.5 SEO ve Meta Bileşenleri

| Bileşen     | Dosya             | Açıklama      |
| ----------- | ----------------- | ------------- |
| SEO         | `SEO.tsx`         | Temel SEO     |
| EnhancedSEO | `EnhancedSEO.tsx` | Gelişmiş SEO  |
| SEOAnalyzer | `SEOAnalyzer.tsx` | SEO analizörü |

### 4.5 Arama Bileşenleri

| Bileşen       | Dosya                      | Açıklama     |
| ------------- | -------------------------- | ------------ |
| SearchBar     | `Search/SearchBar.tsx`     | Arama çubuğu |
| BlogSearchBar | `Search/BlogSearchBar.tsx` | Blog arama   |
| VoiceWaveform | `Search/VoiceWaveform.tsx` | Ses dalgası  |

### 4.6 Blog Bileşenleri

| Bileşen                | Dosya                                 | Açıklama           |
| ---------------------- | ------------------------------------- | ------------------ |
| BlogDetailContent      | `Blog/BlogDetailContent.tsx`          | Blog içerik        |
| BlogDetailFeedback     | `Blog/BlogDetailFeedback.tsx`         | Blog geri bildirim |
| BlogDetailRelated      | `Blog/BlogDetailRelated.tsx`          | İlgili bloglar     |
| CategoryCalculatorList | `Category/CategoryCalculatorList.tsx` | Hesaplama listesi  |

### 4.7 İletişim Bileşenleri

| Bileşen        | Dosya                        | Açıklama            |
| -------------- | ---------------------------- | ------------------- |
| ContactForm    | `Contact/ContactForm.tsx`    | İletişim formu      |
| ContactFAQ     | `Contact/ContactFAQ.tsx`     | SSS                 |
| ContactMap     | `Contact/ContactMap.tsx`     | Harita              |
| ContactMethods | `Contact/ContactMethods.tsx` | İletişim yöntemleri |

### 4.8 Hukuki Bileşenler

| Bileşen        | Dosya                        | Açıklama           |
| -------------- | ---------------------------- | ------------------ |
| KVKKContent    | `KVKK/KVKKContent.tsx`       | KVKK içeriği       |
| PrivacyContent | `Privacy/PrivacyContent.tsx` | Gizlilik içeriği   |
| TermsContent   | `Terms/TermsContent.tsx`     | Kullanım koşulları |
| CookieContent  | `Cookie/CookieContent.tsx`   | Çerez içeriği      |

### 4.9 Koruma ve Erişim Bileşenleri

| Bileşen        | Dosya                    | Açıklama       |
| -------------- | ------------------------ | -------------- |
| ProtectedRoute | `ProtectedRoute.tsx`     | Korumalı route |
| AdminHeader    | `admin/AdminHeader.tsx`  | Admin header   |
| AdminSidebar   | `admin/AdminSidebar.tsx` | Admin sidebar  |

### 4.10 Yardımcı Bileşenler

| Bileşen        | Dosya                | Açıklama            |
| -------------- | -------------------- | ------------------- |
| ErrorBoundary  | `ErrorBoundary.tsx`  | Hata sınırı         |
| EmptyState     | `EmptyState.tsx`     | Boş durum           |
| CookieConsent  | `CookieConsent.tsx`  | Çerez onayı         |
| ShareCard      | `ShareCard.tsx`      | Paylaşım kartı      |
| UpdateBanner   | `UpdateBanner.tsx`   | Güncelleme banner   |
| UpdateModal    | `UpdateModal.tsx`    | Güncelleme modal    |
| UpdateProgress | `UpdateProgress.tsx` | Güncelleme ilerleme |
| UpdateStatus   | `UpdateStatus.tsx`   | Güncelleme durumu   |
| VirtualScroll  | `VirtualScroll.tsx`  | Sanal kaydırma      |
| LazyLoading    | `LazyLoading.tsx`    | Lazy loading        |
| PageHeader     | `PageHeader.tsx`     | Sayfa başlığı       |

---

## 5. İKON SETİ

### 5.1 Lucide Icons Kullanımı

Proje Lucide React ikon setini kullanmaktadır. Örnek kullanım:

```tsx
import { Home, Calculator, BookOpen, Contact, Menu, X } from "lucide-react";

// Kullanım
<Home size={24} />
<Calculator className="w-5 h-5" />
```

### 5.2 Tabler Icons

```tsx
import { IconCalculator, IconChartBar, IconSettings } from '@tabler/icons-react';
```

### 5.3 React Icons

```tsx
import { FiMenu, FiSearch, FiUser } from 'react-icons/fi';
```

---

## 6. ANİMASYONLAR

### 6.1 Tailwind Animations

```css
@keyframes accordion-down {
  from {
    height: 0;
  }
  to {
    height: var(--radix-accordion-content-height);
  }
}

@keyframes accordion-up {
  from {
    height: var(--radix-accordion-content-height);
  }
  to {
    height: 0;
  }
}

.animate-accordion-down {
  animation: accordion-down 0.2s ease-out;
}

.animate-accordion-up {
  animation: accordion-up 0.2s ease-out;
}
```

### 6.2 Elevate Efektleri

Proje özel "elevate" efektleri kullanmaktadır:

- `.hover-elevate` - Hover ile yükseltme
- `.hover-elevate-2` - Daha belirgin hover efekti
- `.active-elevate` - Tıklama efekti
- `.toggle-elevate` - Toggle efekti

---

## 7. DuyarlılIK NOKTALARI (Breakpoints)

### 7.1 Tailwind Breakpoints

- **sm**: 640px
- **md**: 768px
- **lg**: 1024px
- **xl**: 1280px
- **2xl**: 1400px

### 7.2 Container

```css
.container {
  center: true;
  padding: 2rem;
  screens: {
    "2xl": "1400px";
  }
}
```

---

## 8. ÖZEL CSS SINIFLARI

### 8.1 Utility Classes

```css
/* Arama cancel butonunu gizle */
input[type='search']::-webkit-search-cancel-button {
  @apply hidden;
}

/* ContentEditable placeholder */
[contenteditable][data-placeholder]:empty::before {
  content: attr(data-placeholder);
  color: hsl(var(--muted-foreground));
  pointer-events: none;
}
```

### 8.2 Tema Geçişleri

```css
/* Buton outline */
--button-outline: rgba(0, 0, 0, 0.1);

/* Badge outline */
--badge-outline: rgba(0, 0, 0, 0.05);

/* Elevate seviyeleri */
--elevate-1: rgba(0, 0, 0, 0.03);
--elevate-2: rgba(0, 0, 0, 0.08);
```

---

## 9. KAYNAK DOSYALAR

### 9.1 Statik Dosyalar (client/public/)

| Dosya                | Boyut | Açıklama            |
| -------------------- | ----- | ------------------- |
| favicon.png          | ~5KB  | Site favicon        |
| apple-touch-icon.png | ~10KB | iOS app icon        |
| logo.png             | ~15KB | Site logosu         |
| robots.txt           | -     | Bot erişim kontrolü |
| site.webmanifest     | -     | PWA manifest        |
| sw.js                | ~5KB  | Service Worker      |

---

## 10. YENİDEN KULLANILABİLİR PATTERN'LER

### 10.1 Card Pattern

```tsx
<Card>
  <CardHeader>
    <CardTitle>Başlık</CardTitle>
    <CardDescription>Açıklama</CardDescription>
  </CardHeader>
  <CardContent>{/* İçerik */}</CardContent>
  <CardFooter>{/* Footer */}</CardFooter>
</Card>
```

### 10.2 Button Variants

```tsx
// Default
<Button>Buton</Button>

// Outline
<Button variant="outline">Buton</Button>

// Secondary
<Button variant="secondary">Buton</Button>

// Ghost
<Button variant="ghost">Buton</Button>

// Destructive
<Button variant="destructive">Buton</Button>

// Link
<Button variant="link">Buton</Button>
```

### 10.3 Form Pattern

```tsx
<Form {...form}>
  <form onSubmit={form.handleSubmit(onSubmit)}>
    <FormField
      control={form.control}
      name="fieldName"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Label</FormLabel>
          <FormControl>
            <Input {...field} />
          </FormControl>
          <FormDescription>Açıklama</FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
    <Button type="submit">Gönder</Button>
  </form>
</Form>
```

---

## 11. DOKÜMANTASYON KAYNAKLARI

| Kaynak          | Dosya                  | Açıklama                         |
| --------------- | ---------------------- | -------------------------------- |
| Tasarım Rehberi | `design_guidelines.md` | Detaylı tasım kuralları          |
| Component Map   | `components.json`      | shadcn/ui bileşen konfigürasyonu |
| README          | `README.md`            | Proje genel bakış                |

---

**Envanter Tarihi:** 2026-01-27
**Durum:** Tamamlandı
