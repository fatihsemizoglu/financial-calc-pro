# FinancialCalcPro API Documentation

## Base URL

```
http://localhost:3001/api
```

## Authentication

All protected routes require a Bearer token in the Authorization header:

```
Authorization: Bearer <access_token>
```

---

## Authentication Routes (`/api/auth`)

### POST /auth/login

Login with username/email and password.

**Request:**

```json
{
  "username": "admin",
  "password": "your-password"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "username": "admin",
      "email": "admin@example.com",
      "role": "admin",
      "avatarUrl": "https://..."
    },
    "accessToken": "eyJ...",
    "refreshToken": "eyJ...",
    "expiresIn": 900,
    "tokenType": "Bearer"
  }
}
```

### POST /auth/register

Register a new user.

**Request:**

```json
{
  "username": "newuser",
  "email": "user@example.com",
  "password": "securepassword123",
  "newsletterSubscribed": true
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "user": { ... },
    "accessToken": "eyJ...",
    "refreshToken": "eyJ...",
    "expiresIn": 900,
    "tokenType": "Bearer"
  }
}
```

### POST /auth/logout

Logout and invalidate refresh token.

**Headers:** Authorization: Bearer \<token\>

### POST /auth/refresh

Refresh access token using refresh token.

**Request:**

```json
{
  "refreshToken": "eyJ..."
}
```

### POST /auth/forgot-password

Request password reset email.

**Request:**

```json
{
  "email": "user@example.com"
}
```

### POST /auth/reset-password

Reset password with token.

**Request:**

```json
{
  "token": "reset-token-from-email",
  "newPassword": "newsecurepassword123"
}
```

### GET /auth/me

Get current user info.

**Headers:** Authorization: Bearer \<token\>

### POST /auth/change-password

Change password (authenticated).

**Headers:** Authorization: Bearer \<token\>

**Request:**

```json
{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword123"
}
```

---

## Newsletter Routes (`/api/newsletter`)

### POST /newsletter/subscribe

Subscribe to newsletter.

**Request:**

```json
{
  "email": "user@example.com",
  "firstName": "John"
}
```

### POST /newsletter/confirm

Confirm subscription with token.

**Request:**

```json
{
  "token": "confirmation-token"
}
```

### POST /newsletter/unsubscribe

Unsubscribe from newsletter.

**Request:**

```json
{
  "token": "unsubscribe-token"
}
```

### POST /newsletter/campaign (Admin)

Send newsletter campaign.

**Headers:** Authorization: Bearer \<admin-token\>

**Request:**

```json
{
  "subject": "Weekly Newsletter",
  "html": "<html>...</html>",
  "text": "Plain text version",
  "recipientStatus": "active"
}
```

### GET /newsletter/subscribers (Admin)

Get all subscribers.

**Headers:** Authorization: Bearer \<admin-token\>

---

## Health Check

### GET /api/health

Check API status.

**Response:**

```json
{
  "success": true,
  "message": "FinancialCalcPro API çalışıyor",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "version": "1.0.0"
}
```

---

## Error Codes

| Code                    | Description                      |
| ----------------------- | -------------------------------- |
| `UNAUTHORIZED`          | Authentication required          |
| `INVALID_CREDENTIALS`   | Wrong username or password       |
| `TOKEN_EXPIRED`         | Access token expired             |
| `INVALID_REFRESH_TOKEN` | Invalid or expired refresh token |
| `USERNAME_EXISTS`       | Username already taken           |
| `EMAIL_EXISTS`          | Email already registered         |
| `VALIDATION_ERROR`      | Request validation failed        |
| `RATE_LIMIT_EXCEEDED`   | Too many requests                |
| `FORBIDDEN`             | Insufficient permissions         |
| `NOT_FOUND`             | Resource not found               |

---

## Rate Limits

| Endpoint                | Limit                 |
| ----------------------- | --------------------- |
| `/auth/login`           | 10 requests / 15 min  |
| `/auth/register`        | 10 requests / 15 min  |
| `/auth/forgot-password` | 5 requests / hour     |
| `/newsletter/subscribe` | 10 requests / hour    |
| Other endpoints         | 100 requests / 15 min |

---

## Environment Variables

See `.env.example` for configuration.
