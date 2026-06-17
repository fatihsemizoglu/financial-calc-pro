# TypeScript Strict Mode Compliance Guide

## Overview

FinancialCalcPro is configured with TypeScript's strictest settings to ensure type safety, prevent runtime errors, and maintain code quality.

## Enabled Strict Compiler Options

### Core Strict Mode

- **`strict: true`** - Master flag enabling all strict type checking options
- **`noImplicitAny: true`** - Disallow implicit `any` types
- **`strictNullChecks: true`** - Strict null/undefined checking
- **`strictFunctionTypes: true`** - Strict function type compatibility
- **`strictBindCallApply: true`** - Strict call/bind/apply type checking
- **`strictPropertyInitialization: true`** - Class properties must be initialized
- **`noImplicitThis: true`** - Disallow implicit `any` for `this`
- **`alwaysStrict: true`** - Parse in strict mode and emit strict directive

### Error Checking

- **`noImplicitReturns: true`** - Function must return a value on all paths
- **`noFallthroughCasesInSwitch: true`** - Switch statements must have break/return
- **`noUncheckedIndexedAccess: true`** - Index access requires type checking
- **`noImplicitOverride: true`** - Overridden methods must have `override` keyword
- **`noUnusedLocals: false`** - Not enforced (too many legacy violations)
- **`noUnusedParameters: false`** - Not enforced (interface compatibility)

### Module Resolution

- **`esModuleInterop: true`** - Emit interop helper code for CommonJS/ESM
- **`moduleResolution: "bundler"`** - Node.js-compatible module resolution
- **`forceConsistentCasingInFileNames: true`** - Enforce consistent file casing
- **`resolveJsonModule: true`** - Allow importing JSON modules
- **`useDefineForClassFields: true`** - Use ES2022 class field semantics

## Type Safety Best Practices

### 1. Avoid `any` Type

❌ **Don't:**

```typescript
let value: any = getData();
```

✅ **Do:**

```typescript
interface ApiResponse {
  status: number;
  data: string;
}
let value: ApiResponse = getData();
```

### 2. Null/Undefined Checking

❌ **Don't:**

```typescript
function process(value: string) {
  return value.toUpperCase(); // Could be null!
}
```

✅ **Do:**

```typescript
function process(value: string | null) {
  return value?.toUpperCase() ?? 'N/A';
}
```

### 3. Implicit Return Paths

❌ **Don't:**

```typescript
function getValue(condition: boolean): string {
  if (condition) {
    return 'yes';
  }
  // Missing return for false case
}
```

✅ **Do:**

```typescript
function getValue(condition: boolean): string {
  if (condition) {
    return 'yes';
  }
  return 'no';
}
```

### 4. Type Inference

✅ **Leverage type inference:**

```typescript
// TypeScript infers string type
const message = 'Hello';

// When inference isn't obvious, be explicit
const users: User[] = [];

// For React Query
const { data } = useQuery<UserData>({
  queryKey: ['user'],
  queryFn: fetchUser,
});
```

### 5. Class Property Initialization

❌ **Don't:**

```typescript
class Service {
  private client: ApiClient; // Not initialized!
}
```

✅ **Do:**

```typescript
class Service {
  private client: ApiClient;

  constructor() {
    this.client = new ApiClient();
  }
}
```

### 6. Indexed Access Safety

❌ **Don't:**

```typescript
const value = someObject[someKey];
// Might be undefined!
```

✅ **Do:**

```typescript
const value = someObject[someKey];
if (value !== undefined) {
  // Safe to use
}
```

### 7. Switch Statement Fallthrough

❌ **Don't:**

```typescript
switch (status) {
  case 'active':
    doSomething();
  // Falls through to next case!
  case 'pending':
    doOtherThing();
    break;
}
```

✅ **Do:**

```typescript
switch (status) {
  case 'active':
    doSomething();
    break;
  case 'pending':
    doOtherThing();
    break;
}
```

## Unused Code Policy

### Current State

- `noUnusedLocals` and `noUnusedParameters` are **disabled** in tsconfig to avoid breaking existing code
- However, it's considered **best practice** to remove unused imports and variables

### Cleanup Strategy

1. **Development**: Review and remove unused imports during code review
2. **Refactoring**: Use IDE features (VSCode unused imports detection)
3. **Pre-commit**: Consider adding a lint hook to flag unused code
4. **Future**: Can be enabled project-wide with a dedicated cleanup pass

### Auto-Removal Commands

```bash
# Remove unused imports in a specific file
npx tsc --removeComments=false --declaration=false src/file.ts

# Or use VS Code: Ctrl+Shift+P → "Remove unused imports"
```

## Common Type Errors & Solutions

### Error: Type 'X' is not assignable to type 'Y'

**Solution:** Check that the actual type matches the expected type. Use `as const` for literals.

```typescript
// ❌ Error
const status: 'active' | 'inactive' = getUserStatus(); // returns string

// ✅ Fix
const status = getUserStatus() as 'active' | 'inactive';
// Or
const status: 'active' | 'inactive' = getUserStatus() as 'active' | 'inactive';
```

### Error: Object is possibly 'null' or 'undefined'

**Solution:** Use optional chaining (`?.`) or nullish coalescing (`??`)

```typescript
// ❌ Error
const name = user.profile.name; // Could be null

// ✅ Fix
const name = user?.profile?.name ?? 'Unknown';
```

### Error: Function lacks ending return statement

**Solution:** Ensure all code paths return a value

```typescript
// ❌ Error
function getValue(): number {
  if (someCondition) return 1;
  // Missing else case
}

// ✅ Fix
function getValue(): number {
  return someCondition ? 1 : 0;
}
```

## React-Specific Patterns

### useQuery Type Safety

```typescript
interface UserData {
  id: string;
  name: string;
}

const { data } = useQuery<UserData>({
  queryKey: ['user'],
  queryFn: async () => {
    const res = await fetch('/api/user');
    if (!res.ok) throw new Error('Failed');
    return res.json();
  },
});

// data is typed as UserData | undefined
console.log(data?.name);
```

### Event Handler Types

```typescript
// ✅ Correct
function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
  const value = e.currentTarget.value;
}

// Better with type inference
const handleSubmit: React.FormEventHandler<HTMLFormElement> = (e) => {
  e.preventDefault();
};
```

### Hook Dependency Arrays

```typescript
// The dependency list is type-checked
useEffect(() => {
  doSomething();
}, [dependency1, dependency2]); // Must reference used values

// ✅ ESLint/TypeScript will warn if dependency is missing
```

## Verification

### Run Type Checking

```bash
npm run check
```

### Check for Unused Imports (Legacy)

```bash
npx tsc --noUnusedLocals --noUnusedParameters 2>&1 | head -20
```

### Enable ESLint for Additional Checks (Future Enhancement)

Consider adding ESLint with `@typescript-eslint` plugins for:

- Consistent naming conventions
- No-explicit-any rules
- Unused code detection
- Proper error handling

## Documentation Links

- [TypeScript Handbook - Type Checking](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
- [TypeScript Compiler Options](https://www.typescriptlang.org/tsconfig)
- [Strict Mode Guide](https://www.typescriptlang.org/docs/handbook/2/basic-types.html#strictnullchecks)
