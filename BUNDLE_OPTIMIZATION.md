# 📊 Bundle Size Optimization & Performance Audit

**Tarih:** 2026-06-30  
**Sprint:** 2  
**Build Time:** 17.24s

---

## 📦 Current Bundle Analysis

### Top 10 Largest Chunks (gzip):

| Rank | File                    | Size      | gzip      | Recommendation |
| ---- | ----------------------- | --------- | --------- | -------------- |
| 1    | tiptap-vendor           | 450.64 KB | 143.76 KB | ⚠️ Optimize    |
| 2    | jspdf.es.min            | 389.95 KB | 128.70 KB | ⚠️ Optimize    |
| 3    | charts-vendor           | 410.79 KB | 110.96 KB | ⚠️ Optimize    |
| 4    | index                   | 262.01 KB | 83.43 KB  | ✅ OK          |
| 5    | CalculationResultEditor | 179.97 KB | 53.91 KB  | ⚠️ Split       |
| 6    | TrafficDashboard        | 187.08 KB | 52.72 KB  | ⚠️ Split       |
| 7    | index.es                | 150.94 KB | 51.67 KB  | ✅ OK          |
| 8    | html2canvas             | 201.41 KB | 48.03 KB  | ⚠️ Lazy load   |
| 9    | react-vendor            | 142.34 KB | 45.63 KB  | ✅ OK          |
| 10   | animation-vendor        | 114.22 KB | 37.73 KB  | ✅ OK          |

**Total:** ~2.5MB (~800KB gzip)

---

## ⚠️ Issues & Optimizations

### 1. Tiptap Vendor (143.76 KB gzip) 🔴 CRITICAL

**Problem:** Tüm Tiptap extensions bundle'a dahil

**Solution:**

```typescript
// ❌ BAD - All extensions loaded
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Table from '@tiptap/extension-table';
// ... 10+ more extensions

// ✅ GOOD - Dynamic import
const TiptapEditor = lazy(() => import('@/components/TiptapEditor'));

// Only load when needed
{showEditor && <TiptapEditor />}
```

**Impact:** -50KB gzip (~35% reduction)

---

### 2. jsPDF (128.70 KB gzip) 🔴 CRITICAL

**Problem:** PDF library loaded on every page

**Solution:**

```typescript
// ❌ BAD - Global import
import jsPDF from 'jspdf';

// ✅ GOOD - Dynamic import
const generatePDF = async () => {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF();
  // ...
};
```

**Impact:** -120KB gzip (loaded only when PDF export clicked)

---

### 3. Chart.js Vendor (110.96 KB gzip) 🟡 MEDIUM

**Problem:** Charts loaded everywhere

**Solution:**

```typescript
// ✅ Split per chart type
const LineChart = lazy(() => import('@/components/charts/LineChart'));
const BarChart = lazy(() => import('@/components/charts/BarChart'));

// Only load what's needed
{showLineChart && <LineChart />}
```

**Impact:** -30KB gzip initial load

---

### 4. html2canvas (48.03 KB gzip) 🟡 MEDIUM

**Problem:** Screenshot library always loaded

**Solution:**

```typescript
// ✅ Dynamic import
const captureScreenshot = async () => {
  const html2canvas = await import('html2canvas');
  const canvas = await html2canvas.default(element);
  // ...
};
```

**Impact:** -48KB gzip initial load

---

### 5. Code Splitting Opportunities 🟢 LOW

**CalculationResultEditor (53.91 KB gzip)**
**TrafficDashboard (52.72 KB gzip)**

Already lazy loaded ✅

---

## 🎯 Optimization Action Plan

### Phase 1: Quick Wins (1 hour)

#### 1. Dynamic Import jsPDF

**File:** `client/src/components/ExportPDF.tsx`

```typescript
// Before
import jsPDF from 'jspdf';
import 'jspdf-autotable';

// After
const exportToPDF = async () => {
  const [{ jsPDF }, autoTable] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const doc = new jsPDF();
  // ... use doc
};
```

**Savings:** -120KB gzip

#### 2. Dynamic Import html2canvas

**Files:** Screenshot features

```typescript
const takeScreenshot = async (element: HTMLElement) => {
  const html2canvas = (await import('html2canvas')).default;
  return await html2canvas(element);
};
```

**Savings:** -48KB gzip

#### 3. Lazy Load Tiptap

**Files:** Blog forms, Calculation forms

```typescript
const TiptapEditor = lazy(() => import('@/components/TiptapEditor'));

<Suspense fallback={<FormSkeleton />}>
  <TiptapEditor />
</Suspense>
```

**Savings:** -50KB gzip (initial load)

---

### Phase 2: Code Splitting (2 hours)

#### 1. Split Chart Components

```typescript
// client/src/components/charts/index.ts
export const LineChart = lazy(() => import('./LineChart'));
export const BarChart = lazy(() => import('./BarChart'));
export const PieChart = lazy(() => import('./PieChart'));
```

**Savings:** -30KB gzip initial

#### 2. Split Icon Packages

```typescript
// Only import used icons
// ❌ BAD
import * as Icons from 'lucide-react'; // All icons

// ✅ GOOD
import { Calculator, TrendingUp, Wallet } from 'lucide-react';
```

**Savings:** -10KB gzip

---

### Phase 3: Advanced Optimization (4 hours)

#### 1. Tree Shaking

**vite.config.ts:**

```typescript
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        // Vendor splitting
        'react-vendor': ['react', 'react-dom', 'react-router-dom'],
        'ui-vendor': ['@radix-ui/react-*'],
        'tiptap-core': ['@tiptap/core', '@tiptap/react'],
        'tiptap-extensions': ['@tiptap/extension-*'],
      }
    }
  }
}
```

#### 2. Remove Unused Dependencies

```bash
npm uninstall <unused-package>
```

**Check for unused:**

```bash
npx depcheck
```

#### 3. Compress Assets

```typescript
// vite.config.ts
import viteCompression from 'vite-plugin-compression';

plugins: [
  viteCompression({
    algorithm: 'brotliCompress',
    ext: '.br',
  }),
];
```

---

## 📊 Expected Results

### Current:

```
Initial Load: ~250KB gzip
Total JS: ~800KB gzip
Largest Chunk: 143.76 KB (tiptap)
Build Time: 17.24s
```

### After Phase 1 (Quick Wins):

```
Initial Load: ~180KB gzip (-28%)
Total JS: ~800KB gzip (same, loaded on-demand)
Largest Chunk: 83.43 KB (index)
Build Time: 17s
```

### After Phase 2 (Code Splitting):

```
Initial Load: ~150KB gzip (-40%)
Total JS: ~750KB gzip (-6%)
Largest Chunk: 60KB
Build Time: 18s
```

### After Phase 3 (Advanced):

```
Initial Load: ~120KB gzip (-52%)
Total JS: ~600KB gzip (-25%)
Largest Chunk: 50KB
Build Time: 16s
```

---

## 🎯 Priority Matrix

| Task                | Impact  | Effort | Priority | Savings |
| ------------------- | ------- | ------ | -------- | ------- |
| Dynamic jsPDF       | 🔥 High | 🟢 Low | 1        | 120KB   |
| Dynamic html2canvas | 🔥 High | 🟢 Low | 2        | 48KB    |
| Lazy Tiptap         | 🔥 High | 🟡 Med | 3        | 50KB    |
| Split Charts        | 🟡 Med  | 🟡 Med | 4        | 30KB    |
| Tree shake icons    | 🟢 Low  | 🟢 Low | 5        | 10KB    |
| Remove unused deps  | 🟡 Med  | 🟡 Med | 6        | 20KB    |
| Brotli compression  | 🟢 Low  | 🟢 Low | 7        | 15%     |

---

## 🧪 Testing Bundle Changes

### 1. Build & Analyze

```bash
npm run build:client
# Check dist/stats.html for visual analysis
```

### 2. Measure Impact

```bash
# Before
du -sh dist/public/assets/js/*.js | sort -h

# After
du -sh dist/public/assets/js/*.js | sort -h

# Compare
```

### 3. Lighthouse

```bash
npx lighthouse http://localhost:5173 --view
# Check Performance score
```

---

## 📝 Implementation Checklist

### Quick Wins (Today):

- [ ] Dynamic import jsPDF
- [ ] Dynamic import html2canvas
- [ ] Lazy load Tiptap editors
- [ ] Test & verify savings
- [ ] Update documentation

### Code Splitting (Tomorrow):

- [ ] Split chart components
- [ ] Optimize icon imports
- [ ] Manual chunk configuration
- [ ] Test lazy loading
- [ ] Monitor performance

### Advanced (This Week):

- [ ] Run depcheck
- [ ] Remove unused packages
- [ ] Add Brotli compression
- [ ] Optimize images further
- [ ] Final lighthouse audit

---

## ⚠️ Caveats

### 1. Dynamic Imports

- **Pro:** Smaller initial bundle
- **Con:** Slight delay when feature first used
- **Solution:** Preload critical features

### 2. Code Splitting

- **Pro:** Parallel downloads
- **Con:** More HTTP requests
- **Solution:** HTTP/2 multiplexing (already enabled)

### 3. Lazy Loading

- **Pro:** Better initial load
- **Con:** May show loading spinner
- **Solution:** Use skeleton loaders (already implemented ✅)

---

**Sonraki Adım:** Quick Wins implementation

Hemen başlayalım mı?
