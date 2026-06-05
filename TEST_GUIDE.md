# Test Guide - FinancialCalcPro

Bu dokümantasyon, FinancialCalcPro projesi için test altyapısını ve test yazım kurallarını açıklar.

## 📦 Kurulum

Test bağımlılıklarını yüklemek için:

```bash
cd client
npm install
```

Bu işlem şu paketleri yükler:
- `vitest` - Test runner
- `@testing-library/react` - React component testing
- `@testing-library/jest-dom` - Jest DOM matchers

## 🏃 Test Komutları

```bash
# Interactive test mode (watch)
npm test

# Run tests once
npm run test:run

# Run tests with coverage
npm run test:coverage
```

## 📁 Test Dosyaları Konumu

```
client/
├── src/
│   ├── lib/
│   │   ├── utils.test.ts         # Utility function tests
│   │   ├── error-handler.test.ts # Error handling tests
│   │   └── type-guards.test.ts   # Type guard tests
│   ├── components/
│   │   ├── EmptyState.test.tsx
│   │   ├── StatCard.test.tsx
│   │   └── PageHeader.test.tsx
│   └── hooks/
│       ├── useConnectionManager.test.ts
│       └── useFormPersistence.test.ts
│   └── test/
│       └── setup.ts              # Global test setup
```

## ✍️ Test Yazım Kuralları

### 1. Utility Function Testleri

```typescript
// src/lib/utils.test.ts
import { describe, it, expect } from 'vitest';
import { cn } from './utils';

describe('utils', () => {
  describe('cn', () => {
    it('should combine class names', () => {
      expect(cn('a', 'b')).toBe('a b');
    });
    
    it('should handle conditional classes', () => {
      expect(cn('base', true && 'conditional'))
        .toBe('base conditional');
    });
  });
});
```

### 2. Error Handler Testleri

```typescript
// src/lib/error-handler.test.ts
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { 
  AppError, 
  ValidationError, 
  retry,
  safeAsync 
} from './error-handler';

describe('error-handler', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  
  describe('Error Classes', () => {
    it('should create ValidationError with correct defaults', () => {
      const error = new ValidationError('Invalid input', 'email');
      expect(error.code).toBe('VALIDATION_ERROR');
      expect(error.statusCode).toBe(400);
    });
  });
  
  describe('retry', () => {
    it('should retry on failure', async () => {
      const fn = vi.fn()
        .mockRejectedValueOnce(new Error('fail'))
        .mockResolvedValue('success');
      
      const result = await retry(fn, { maxAttempts: 2 });
      expect(result).toBe('success');
    });
  });
});
```

### 3. Component Testleri

```typescript
// src/components/EmptyState.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { EmptyState } from './EmptyState';
import { Plus } from 'lucide-react';

describe('EmptyState', () => {
  it('renders correctly', () => {
    render(
      <EmptyState
        icon={Plus}
        title="No items"
        actionLabel="Add"
        onAction={vi.fn()}
      />
    );
    
    expect(screen.getByText('No items')).toBeInTheDocument();
    expect(screen.getByText('Add')).toBeInTheDocument();
  });
  
  it('calls onAction when button clicked', () => {
    const onAction = vi.fn();
    render(
      <EmptyState
        icon={Plus}
        title="Test"
        actionLabel="Click"
        onAction={onAction}
      />
    );
    
    fireEvent.click(screen.getByText('Click'));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
```

## 🎯 Test En İyi Pratikler

### 1. Test Yapısı

```typescript
describe('Feature/Module', () => {
  describe('Sub-feature', () => {
    it('should do something', () => { /* ... */ });
    it('should handle edge case', () => { /* ... */ });
  });
  
  describe('Error handling', () => {
    it('should throw on invalid input', () => { /* ... */ });
  });
});
```

### 2. Mocking

```typescript
// Local storage mock
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => mockLocalStorage);

// Fetch mock
global.fetch = vi.fn().mockResolvedValue({
  json: () => Promise.resolve({ data: 'test' }),
});
```

### 3. Async Testler

```typescript
it('should fetch data', async () => {
  const data = await fetchData();
  expect(data).toEqual({ id: 1, name: 'Test' });
});

// Wait for state updates
it('should update after async operation', async () => {
  render(<Component />);
  
  await fireEvent.click(screen.getByText('Load'));
  
  await waitFor(() => {
    expect(screen.getByText('Loaded')).toBeInTheDocument();
  });
});
```

## 📊 Coverage Raporu

Test coverage raporu `coverage/` klasöründe oluşturulur:

```
coverage/
├── index.html          # HTML coverage report
├── lcov.info          # LCOV format
└── clover.xml         # Clover format (for CI)
```

Coverage hedefleri:
- **Statements**: ≥ 80%
- **Branches**: ≥ 70%
- **Functions**: ≥ 80%
- **Lines**: ≥ 80%

## 🔄 CI/CD Entegrasyonu

GitHub Actions ile test:

```yaml
# .github/workflows/test.yml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run test:coverage
      - uses: codecov/codecov-action@v3
        with:
          files: ./coverage/lcov.info
```

## 📝 Test Kontrol Listesi

- [ ] Tüm public fonksiyonlar test edildi
- [ ] Edge case'ler ele alındı
- [ ] Error durumları test edildi
- [ ] Async işlemler doğru şekilde test edildi
- [ ] Mock'lar uygun şekilde temizlendi
- [ ] Coverage hedefleri karşılandı

## 🚨 Sorun Giderme

### "Cannot find module 'vitest'"
```bash
npm install
```

### "ReferenceError: expect is not defined"
`describe/it/it.each` kullanırken `import { describe, it, expect } from 'vitest'` ekleyin.

### Tests time out
```typescript
it('should complete', async () => {
  // Use done callback for long-running tests
}, 10000); // 10 second timeout
```

## 📚 Kaynaklar

- [Vitest Docs](https://vitest.dev/)
- [Testing Library React](https://testing-library.com/docs/react-testing-library)
- [Vitest Coverage](https://vitest.dev/guide/coverage.html)
