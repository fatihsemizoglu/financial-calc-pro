# FinancialCalcPro MySQL Schema Documentation

## Database Overview

- **Database**: `financialcalc`
- **Engine**: InnoDB
- **Charset**: utf8mb4
- **Collation**: utf8mb4_unicode_ci
- **Created**: 2026-02-02

---

## Tables

### 1. users

Kullanıcı hesaplarını depolar.

| Column               | Type         | Nullable | Default           | Description                 |
| -------------------- | ------------ | -------- | ----------------- | --------------------------- |
| `id`                 | INT          | No       | AUTO_INCREMENT    | Primary key                 |
| `email`              | VARCHAR(255) | No       | -                 | User email (unique)         |
| `username`           | VARCHAR(50)  | No       | -                 | Username (unique)           |
| `password_hash`      | VARCHAR(255) | No       | -                 | Hashed password             |
| `password_algorithm` | VARCHAR(10)  | No       | 'bcrypt'          | Hash algorithm              |
| `role`               | ENUM         | No       | 'user'            | admin, editor, user, viewer |
| `provider`           | ENUM         | No       | 'local'           | local, google, github       |
| `provider_id`        | VARCHAR(255) | Yes      | NULL              | OAuth provider ID           |
| `is_active`          | BOOLEAN      | No       | TRUE              | Account active status       |
| `email_verified`     | BOOLEAN      | No       | FALSE             | Email verified status       |
| `last_login_at`      | TIMESTAMP    | Yes      | NULL              | Last login timestamp        |
| `created_at`         | TIMESTAMP    | No       | CURRENT_TIMESTAMP | Creation timestamp          |
| `updated_at`         | TIMESTAMP    | No       | CURRENT_TIMESTAMP | Update timestamp            |

**Indexes**:

- `idx_users_email` (email)
- `idx_users_username` (username)
- `idx_users_role` (role)

---

### 2. refresh_tokens

JWT refresh token'larını depolar.

| Column       | Type         | Nullable | Default           | Description            |
| ------------ | ------------ | -------- | ----------------- | ---------------------- |
| `id`         | INT          | No       | AUTO_INCREMENT    | Primary key            |
| `user_id`    | INT          | No       | -                 | Foreign key to users   |
| `token`      | VARCHAR(255) | No       | -                 | Refresh token (unique) |
| `expires_at` | TIMESTAMP    | No       | -                 | Token expiry time      |
| `revoked_at` | TIMESTAMP    | Yes      | NULL              | Revocation timestamp   |
| `created_at` | TIMESTAMP    | No       | CURRENT_TIMESTAMP | Creation timestamp     |

**Indexes**:

- `idx_refresh_tokens_user_id` (user_id)
- `idx_refresh_tokens_token` (token)
- `idx_refresh_tokens_expires_at` (expires_at)

**Foreign Keys**:

- `user_id` → `users(id)` ON DELETE CASCADE

---

### 3. password_reset_tokens

Şifre sıfırlama token'larını depolar.

| Column       | Type         | Nullable | Default           | Description          |
| ------------ | ------------ | -------- | ----------------- | -------------------- |
| `id`         | INT          | No       | AUTO_INCREMENT    | Primary key          |
| `user_id`    | INT          | No       | -                 | Foreign key to users |
| `token`      | VARCHAR(255) | No       | -                 | Reset token (unique) |
| `expires_at` | TIMESTAMP    | No       | -                 | Token expiry time    |
| `used_at`    | TIMESTAMP    | Yes      | NULL              | Usage timestamp      |
| `created_at` | TIMESTAMP    | No       | CURRENT_TIMESTAMP | Creation timestamp   |

**Indexes**:

- `idx_password_reset_tokens_user_id` (user_id)
- `idx_password_reset_tokens_token` (token)

**Foreign Keys**:

- `user_id` → `users(id)` ON DELETE CASCADE

---

### 4. newsletter_subscribers (Future)

Newsletter abonelerini depolar (planlanan).

| Column            | Type         | Nullable | Default           | Description               |
| ----------------- | ------------ | -------- | ----------------- | ------------------------- |
| `id`              | INT          | No       | AUTO_INCREMENT    | Primary key               |
| `email`           | VARCHAR(255) | No       | -                 | Subscriber email (unique) |
| `token`           | VARCHAR(255) | No       | -                 | Confirmation token        |
| `is_confirmed`    | BOOLEAN      | No       | FALSE             | Confirmation status       |
| `confirmed_at`    | TIMESTAMP    | Yes      | NULL              | Confirmation timestamp    |
| `unsubscribed_at` | TIMESTAMP    | Yes      | NULL              | Unsubscribe timestamp     |
| `created_at`      | TIMESTAMP    | No       | CURRENT_TIMESTAMP | Creation timestamp        |

---

## ER Diagram

```
┌─────────────┐       ┌──────────────────┐       ┌─────────────────────────┐
│    users    │       │ refresh_tokens   │       │ password_reset_tokens   │
├─────────────┤       ├──────────────────┤       ├─────────────────────────┤
│ id (PK)     │◄──────│ user_id (FK)     │       │ user_id (FK)            │
│ email       │       │ id (PK)          │       │ id (PK)                 │
│ username    │       │ token            │       │ token                   │
│ password_hash│      │ expires_at       │       │ expires_at              │
│ role        │       │ revoked_at       │       │ used_at                 │
│ provider    │       │ created_at       │       │ created_at              │
│ is_active   │       └──────────────────┘       └─────────────────────────┘
│ created_at  │
│ updated_at  │
└─────────────┘
```

---

## Table Relationships

1. **users → refresh_tokens**: One-to-Many
   - One user can have multiple refresh tokens
   - ON DELETE CASCADE: Deleting user removes all their tokens

2. **users → password_reset_tokens**: One-to-Many
   - One user can have multiple password reset tokens
   - ON DELETE CASCADE: Deleting user removes all their reset tokens

---

## Migration Commands

### Create Database

```sql
CREATE DATABASE financialcalc CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Run Migration

```bash
mysql -u root -p financialcalc < server/src/database/migrations/001_initial_auth_schema.sql
```

### Verify Tables

```sql
SHOW TABLES;
DESCRIBE users;
DESCRIBE refresh_tokens;
DESCRIBE password_reset_tokens;
```

---

## Sample Data

### Insert Admin User (Optional)

```sql
INSERT INTO users (email, username, password_hash, password_algorithm, role, provider, is_active, email_verified)
VALUES ('admin@example.com', 'admin', '$2b$12$...', 'bcrypt', 'admin', 'local', TRUE, TRUE);
```

---

## Notes

- All tables use `InnoDB` engine for ACID compliance
- `utf8mb4` charset supports full Unicode including emojis
- Timestamps are stored in UTC
- Passwords are never stored in plain text
- OAuth users have NULL password_hash
