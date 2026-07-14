# FinancialCalcPro API Documentation

Bu doküman, FinancialCalcPro projesinin sunucu tarafı API mimarisini ve storage katmanını belgeler.

## Server Architecture

```
server/
├── app.ts                  # Express app + middleware (helmet, cors, ratelimit, csrf)
├── database.ts             # Supabase client + connection
├── storage/                # Domain storage classes (composition over inheritance)
│   ├── index.ts            # MySQLStorage facade (storage singleton)
│   ├── types.ts            # I*Storage interfaces
│   ├── CalculationStorage.ts
│   ├── BlogStorage.ts
│   ├── UserStorage.ts
│   ├── CategoryStorage.ts
│   ├── SettingsStorage.ts
│   ├── TrafficStorage.ts
│   ├── SearchStorage.ts
│   └── ...
├── lib/                    # Cross-cutting concerns
│   ├── auth.ts             # JWT, bcrypt, pepper
│   ├── authMiddleware.ts   # requireAuth, requireRole, requirePermission
│   ├── csrf.ts             # Double-submit cookie CSRF protection
│   ├── rateLimiter.ts      # In-memory + Redis rate limiting
│   ├── helmet setup (in app.ts)
│   ├── http-cache.ts       # ETag + s-maxage
│   ├── server-cache.ts     # In-memory cache with TTL
│   ├── cache-manager.ts    # Route-level cache helpers
│   ├── activityLogger.ts   # User activity audit log
│   ├── logger.ts           # Winston logger
│   ├── error-handler.ts    # AppError + 7 specialized subclasses
│   ├── email.ts            # Resend transactional email
│   └── ...
└── routes/                 # Express route registrations
    ├── calculations.ts
    ├── blog.ts
    ├── categories.ts
    ├── feedback.ts
    ├── auth.ts
    ├── admin.ts
    ├── search.ts
    ├── stories.ts
    └── health.ts
```

## Storage Layer

The storage layer uses **composition over inheritance**. `MySQLStorage` (exported as `storage`) is a facade that composes 11 domain-specific storage classes.

### Usage

```ts
import { storage } from '../storage';

// Read
const calculations = await storage.getAllCalculations();
const calc = await storage.getCalculationBySlug('kredi-hesaplama');

// Write
const newCalc = await storage.createCalculation({
  title: 'Yeni Hesaplama',
  slug: 'yeni-hesaplama',
  categoryId: 'cat-1',
  description: 'Açıklama',
  // ... other InsertCalculation fields
});

// Update
const updated = await storage.updateCalculation('id', { title: 'Yeni Başlık' });

// Delete (soft delete via deleted_at)
const success = await storage.deleteCalculation('id');
```

### Storage Classes

| Class                    | Purpose                                | Coverage     |
| ------------------------ | -------------------------------------- | ------------ |
| `UserStorage`            | Users, password hashing, roles         | ✅ Tested    |
| `CategoryStorage`        | Calculation categories                 | ✅ Tested    |
| `CalculationStorage`     | Calculations CRUD + soft delete        | ✅ Tested    |
| `BlogStorage`            | Blog posts, related posts, view counts | ✅ Tested    |
| `SettingsStorage`        | Site settings (theme, SEO, social)     | ✅ Tested    |
| `CommentStorage`         | Blog comments + approval               | ✅ Tested    |
| `FeedbackStorage`        | Contact form + admin management        | ✅ Tested    |
| `MediaStorage`           | Media library                          | ✅ Tested    |
| `TrafficStorage`         | Page view stats                        | ✅ Tested    |
| `SearchStorage`          | Combined search (calcs + blog)         | ✅ Tested    |
| `RelatedArticlesStorage` | Cross-entity relationships             | (not tested) |
| `ActivityLogStorage`     | Admin activity audit                   | (not tested) |

## API Routes

All routes are under `/api/` and use `registerXxxRoutes(app)` pattern.

### Calculations

| Method | Path                                           | Description                                                                                     |
| ------ | ---------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| GET    | `/api/calculations`                            | List with pagination, filters: `page`, `limit`, `editor_picks`, `popular`, `category`, `search` |
| GET    | `/api/calculations/recent`                     | Recent 6 calculations                                                                           |
| GET    | `/api/calculations/category/:slug`             | By category slug                                                                                |
| GET    | `/api/calculations/by-category-id/:categoryId` | By category ID                                                                                  |
| GET    | `/api/calculations/:slug`                      | Single by slug                                                                                  |
| GET    | `/api/calculations/editor-picks`               | Editor picks                                                                                    |
| POST   | `/api/calculations`                            | Create (requires auth)                                                                          |
| PATCH  | `/api/calculations/:id`                        | Update (requires auth)                                                                          |
| DELETE | `/api/calculations/:id`                        | Soft delete (requires auth)                                                                     |
| POST   | `/api/calculations/:slug/view`                 | Increment view count                                                                            |

### Blog

| Method | Path                                  | Description            |
| ------ | ------------------------------------- | ---------------------- |
| GET    | `/api/blog`                           | List with pagination   |
| GET    | `/api/blog/recent`                    | Recent posts           |
| GET    | `/api/blog/featured`                  | Featured posts         |
| GET    | `/api/blog/related/:slug`             | Related posts          |
| GET    | `/api/blog/:slug/related-calculators` | Related calculators    |
| GET    | `/api/blog/:slug`                     | Single by slug         |
| POST   | `/api/blog`                           | Create (requires auth) |
| PATCH  | `/api/blog/:id`                       | Update (requires auth) |
| DELETE | `/api/blog/:id`                       | Delete (requires auth) |
| POST   | `/api/blog/:id/restore`               | Restore soft-deleted   |
| POST   | `/api/blog/:id/schedule`              | Schedule publication   |

### Categories

| Method | Path                          | Description                 |
| ------ | ----------------------------- | --------------------------- |
| GET    | `/api/categories`             | All categories              |
| GET    | `/api/categories/:slug`       | By slug                     |
| POST   | `/api/categories`             | Create (requires auth)      |
| PATCH  | `/api/categories/:id`         | Update (requires auth)      |
| DELETE | `/api/categories/:id`         | Soft delete (requires auth) |
| POST   | `/api/categories/:id/restore` | Restore                     |

### Feedback

| Method | Path                     | Description                      |
| ------ | ------------------------ | -------------------------------- |
| GET    | `/api/feedback`          | All (requires auth)              |
| POST   | `/api/feedback`          | Create (public, with rate limit) |
| PATCH  | `/api/feedback/:id/read` | Mark as read (requires auth)     |
| DELETE | `/api/feedback/:id`      | Delete (requires auth)           |

### Health

| Method | Path      | Description                      |
| ------ | --------- | -------------------------------- |
| GET    | `/health` | Liveness probe                   |
| GET    | `/ready`  | Readiness probe (DB + env check) |

## Middleware Order

Applied in order in `server/app.ts`:

1. **Helmet** — Security headers (CSP, HSTS, X-Frame-Options, etc.)
2. **CORS** — Allowlist for production (FRONTEND_URL + vercel.app)
3. **Rate Limit** — `/api` general (60/min), `/api/admin/login` strict (5/15min), `/api/feedback` (10/hour)
4. **Cookie Parser** — Required for CSRF + auth
5. **JSON Body Parser** — 10MB limit
6. **Request ID** — nanoid(21) for tracing
7. **CSRF** — Double-submit cookie, exempts public paths
8. **HTTP Cache** — ETag + s-maxage
9. **Routes**

## Authentication

JWT-based with role permissions:

| Role        | Permissions                                              |
| ----------- | -------------------------------------------------------- |
| `admin`     | `*` (all)                                                |
| `editor`    | read/write calculations, blog, comments, feedback, media |
| `moderator` | read calculations, blog; write blog/comments             |
| `viewer`    | read-only on calculations, blog, comments, feedback      |

Tokens:

- **Access Token** — 15min, httpOnly cookie `accessToken` or `Authorization: Bearer`
- **Refresh Token** — 7d, httpOnly cookie (stored in DB for revocation)

## Error Responses

```json
{
  "error": "Human readable message",
  "code": "MACHINE_READABLE_CODE",
  "details": {}
}
```

| Status | Codes                                                       |
| ------ | ----------------------------------------------------------- |
| 400    | `VALIDATION_ERROR`, `CSRF_MISSING`, `CSRF_INVALID`          |
| 401    | `NO_TOKEN`, `INVALID_TOKEN`, `AUTH_FAILED`, `NO_USER`       |
| 403    | `FORBIDDEN`, `INSUFFICIENT_ROLE`, `INSUFFICIENT_PERMISSION` |
| 404    | `NOT_FOUND`                                                 |
| 409    | `CONFLICT`                                                  |
| 429    | `RATE_LIMIT`                                                |
| 500    | `INTERNAL_ERROR`, `AUTH_ERROR`                              |

## Cache TTLs

| Resource      | TTL    |
| ------------- | ------ |
| Categories    | 10 min |
| Calculations  | 5 min  |
| Blog posts    | 15 min |
| Site metadata | 30 min |
| Default       | 5 min  |

Cache invalidated on writes via `apiCache.clear()`.
