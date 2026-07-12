# FinancialCalcPro API Documentation

## Base URL

```
Development: http://localhost:3000
Production: https://api.financialcalcpro.com
```

## Response Formats

### Success Response

```json
{
  "success": true,
  "data": { ... }
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "message": "Error message",
    "code": "ERROR_CODE"
  }
}
```

---

## Authentication Endpoints

| Method | Endpoint                | Auth   | Description              |
| ------ | ----------------------- | ------ | ------------------------ |
| POST   | `/auth/register`        | Public | Yeni kullanıcı kaydı     |
| POST   | `/auth/login`           | Public | Kullanıcı girişi         |
| POST   | `/auth/refresh`         | Public | Token yenileme           |
| POST   | `/auth/logout`          | Public | Çıkış                    |
| POST   | `/auth/forgot-password` | Public | Şifre sıfırlama talebi   |
| POST   | `/auth/reset-password`  | Public | Şifre sıfırlama          |
| POST   | `/auth/change-password` | JWT    | Şifre değiştirme         |
| GET    | `/auth/me`              | JWT    | Mevcut kullanıcı bilgisi |

### POST /auth/register

Yeni kullanıcı kaydı oluşturur.

**Request Body:**

```json
{
  "email": "user@example.com",
  "username": "username",
  "password": "SecurePassword123!"
}
```

**Response (201):**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com",
      "username": "username",
      "role": "user"
    },
    "message": "Registration successful. Please verify your email."
  }
}
```

### POST /auth/login

Kullanıcı girişi yapar ve JWT token döner.

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com",
      "username": "username",
      "role": "user"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### POST /auth/refresh

Refresh token kullanarak yeni access token alır.

**Request Body:**

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### POST /auth/logout

Kullanıcı çıkışı yapar ve refresh token'ı iptal eder.

**Request Body:**

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "message": "Logged out successfully"
  }
}
```

### POST /auth/forgot-password

Şifre sıfırlama emaili gönderir.

**Request Body:**

```json
{
  "email": "user@example.com"
}
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "message": "Password reset email sent"
  }
}
```

### POST /auth/reset-password

Şifre sıfırlama token'ı ile yeni şifre belirler.

**Request Body:**

```json
{
  "token": "reset_token_here",
  "password": "NewSecurePassword456!"
}
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "message": "Password reset successful"
  }
}
```

### POST /auth/change-password

Mevcut şifre değiştirme (JWT auth gerekli).

**Request Body:**

```json
{
  "currentPassword": "OldPassword123!",
  "newPassword": "NewSecurePassword456!"
}
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "message": "Password changed successfully"
  }
}
```

### GET /auth/me

Mevcut kullanıcı bilgilerini getirir (JWT auth gerekli).

**Response (200):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "user@example.com",
    "username": "username",
    "role": "user",
    "provider": "local",
    "emailVerified": false,
    "lastLoginAt": "2026-02-02T10:00:00Z",
    "createdAt": "2026-01-01T00:00:00Z"
  }
}
```

---

## Social Auth Endpoints

| Method | Endpoint                            | Auth   | Description            |
| ------ | ----------------------------------- | ------ | ---------------------- |
| GET    | `/auth/google`                      | Public | Google OAuth redirect  |
| GET    | `/auth/google/callback`             | Public | Google OAuth callback  |
| GET    | `/auth/github`                      | Public | GitHub OAuth redirect  |
| GET    | `/auth/github/callback`             | Public | GitHub OAuth callback  |
| GET    | `/auth/social/accounts`             | JWT    | Bağlı hesapları göster |
| POST   | `/auth/social/disconnect/:provider` | JWT    | Hesap bağlantısını kes |

### GET /auth/google

Google OAuth akışını başlatır. Kullanıcıyı Google login sayfasına yönlendirir.

### GET /auth/google/callback

Google OAuth callback endpoint'i. Login sonrası buraya yönlendirilir.

### GET /auth/github

GitHub OAuth akışını başlatır. Kullanıcıyı GitHub login sayfasına yönlendirir.

### GET /auth/github/callback

GitHub OAuth callback endpoint'i. Login sonrası buraya yönlendirilir.

### GET /auth/social/accounts

Bağlı sosyal hesapları listeler (JWT gerekli).

**Response (200):**

```json
{
  "success": true,
  "data": {
    "accounts": [
      {
        "provider": "google",
        "providerId": "123456789",
        "email": "user@gmail.com",
        "connectedAt": "2026-01-15T10:00:00Z"
      }
    ]
  }
}
```

### POST /auth/social/disconnect/:provider

Sosyal hesap bağlantısını keser (JWT gerekli).

**Response (200):**

```json
{
  "success": true,
  "data": {
    "message": "Account disconnected successfully"
  }
}
```

---

## Newsletter Endpoints

| Method | Endpoint                         | Auth   | Description           |
| ------ | -------------------------------- | ------ | --------------------- |
| POST   | `/newsletter/subscribe`          | Public | Abone ol              |
| GET    | `/newsletter/confirm/:token`     | Public | Aboneliği onayla      |
| GET    | `/newsletter/unsubscribe/:token` | Public | Abonelikten çık       |
| GET    | `/newsletter/stats`              | Admin  | İstatistikleri göster |
| POST   | `/newsletter/campaigns`          | Admin  | Kampanya gönder       |

### POST /newsletter/subscribe

Newsletter aboneliği oluşturur.

**Request Body:**

```json
{
  "email": "subscriber@example.com"
}
```

**Response (201):**

```json
{
  "success": true,
  "data": {
    "message": "Please confirm your subscription"
  }
}
```

### GET /newsletter/confirm/:token

Aboneliği onaylar.

**Response (200):**

```json
{
  "success": true,
  "data": {
    "message": "Subscription confirmed"
  }
}
```

### GET /newsletter/unsubscribe/:token

Abonelikten çıkar.

**Response (200):**

```json
{
  "success": true,
  "data": {
    "message": "Unsubscribed successfully"
  }
}
```

### GET /newsletter/stats

Newsletter istatistiklerini getirir (Admin gerekli).

**Response (200):**

```json
{
  "success": true,
  "data": {
    "totalSubscribers": 1250,
    "confirmedSubscribers": 1100,
    "unconfirmedSubscribers": 150,
    "unsubscribedCount": 75
  }
}
```

### POST /newsletter/campaigns

Kampanya emaili gönderir (Admin gerekli).

**Request Body:**

```json
{
  "subject": "New Feature Alert",
  "content": "<html>...</html>",
  "targetSegment": "all"
}
```

**Response (201):**

```json
{
  "success": true,
  "data": {
    "campaignId": 1,
    "message": "Campaign queued for sending"
  }
}
```

---

## Mail Endpoints (Admin)

| Method | Endpoint                    | Auth  | Description       |
| ------ | --------------------------- | ----- | ----------------- |
| POST   | `/mail/test`                | Admin | Test maili gönder |
| GET    | `/mail/templates/:template` | Admin | Template önizleme |

### POST /mail/test

Test emaili gönderir (Admin gerekli).

**Request Body:**

```json
{
  "to": "admin@example.com",
  "template": "welcome",
  "data": {
    "name": "Test User"
  }
}
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "message": "Test email sent"
  }
}
```

### GET /mail/templates/:template

Email template'ini önizler (Admin gerekli).

**Response (200):**

```json
{
  "success": true,
  "data": {
    "html": "<html>...</html>",
    "subject": "Welcome to FinancialCalcPro"
  }
}
```

---

## Health Check

| Method | Endpoint  | Auth   | Description  |
| ------ | --------- | ------ | ------------ |
| GET    | `/health` | Public | Health check |

### GET /health

Sunucu sağlık kontrolü.

**Response (200):**

```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2026-02-02T11:00:00Z",
    "uptime": 3600,
    "version": "1.0.0"
  }
}
```

---

## Error Codes

| Code                       | Description             |
| -------------------------- | ----------------------- |
| `VALIDATION_ERROR`         | Input validation failed |
| `AUTH_INVALID_CREDENTIALS` | Wrong email or password |
| `AUTH_TOKEN_EXPIRED`       | JWT token expired       |
| `AUTH_INVALID_TOKEN`       | Invalid JWT token       |
| `AUTH_UNAUTHORIZED`        | Access denied           |
| `AUTH_USER_EXISTS`         | User already exists     |
| `AUTH_USER_NOT_FOUND`      | User not found          |
| `AUTH_ACCOUNTS_LINKED`     | Account already linked  |
| `RATE_LIMIT_EXCEEDED`      | Too many requests       |
| `INTERNAL_ERROR`           | Server error            |

---

## Rate Limiting

| Endpoint       | Max Requests | Window     |
| -------------- | ------------ | ---------- |
| Auth endpoints | 5            | 15 minutes |
| General API    | 100          | 15 minutes |

---

## Security Headers

All responses include:

```
Content-Security-Policy: default-src 'self'
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

---

## Version History

| Version | Date       | Changes                   |
| ------- | ---------- | ------------------------- |
| 1.0.0   | 2026-02-02 | Initial API documentation |
