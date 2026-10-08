# FinancialCalcPro Quick Start Guide

## Prerequisites

- Node.js 18+
- MySQL 8.0+
- npm or yarn

## Installation

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` file with your configuration:

```env
# Server
NODE_ENV=development
PORT=3000
API_URL=http://localhost:3000
CLIENT_URL=http://localhost:5173

# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=financialcalc
DB_USER=fatihs55
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_jwt_secret_min_32_chars_here
JWT_REFRESH_SECRET=your_refresh_secret_min_32_chars_here
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# Bcrypt
BCRYPT_ROUNDS=12

# Resend (Email)
RESEND_API_KEY=re_123456789
MAIL_FROM=noreply@financialcalcpro.com
MAIL_FROM_NAME=FinancialCalcPro
ADMIN_EMAIL=admin@financialcalcpro.com
SITE_URL=https://financialcalcpro.vercel.app

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback

# GitHub OAuth
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GITHUB_CALLBACK_URL=http://localhost:3000/auth/github/callback

# Security
LOG_LEVEL=info
RL_WINDOW_MS=900000
RL_MAX_REQUESTS=100
RL_AUTH_MAX=5
```

### 3. Setup Database

Create the database:

```sql
CREATE DATABASE financialcalc CHARACTER SET utf8mb8mb4_4 COLLATE utfunicode_ci;
```

Run migrations:

```bash
mysql -u root -p financialcalc < server/src/database/migrations/001_initial_auth_schema.sql
```

Verify tables:

```bash
mysql -u root -p financialcalc -e "SHOW TABLES;"
```

### 4. Start Development Server

```bash
npm run dev:server
```

Server will start at: `http://localhost:3000`

### 5. Start Client (Optional)

```bash
npm run dev:client
```

Client will start at: `http://localhost:5173`

---

## Available Scripts

| Command              | Description                              |
| -------------------- | ---------------------------------------- |
| `npm run dev:server` | Start development server with hot reload |
| `npm run dev:client` | Start Vite development server            |
| `npm run build`      | Build for production                     |
| `npm run start`      | Start production server                  |
| `npm run lint`       | Run ESLint                               |
| `npm run format`     | Format code with Prettier                |

---

## API Endpoints

### Authentication

| Method | Endpoint                | Description                      |
| ------ | ----------------------- | -------------------------------- |
| POST   | `/auth/register`        | Register new user                |
| POST   | `/auth/login`           | Login user                       |
| POST   | `/auth/refresh`         | Refresh access token             |
| POST   | `/auth/logout`          | Logout user                      |
| POST   | `/auth/forgot-password` | Request password reset           |
| POST   | `/auth/reset-password`  | Reset password                   |
| POST   | `/auth/change-password` | Change password (auth required)  |
| GET    | `/auth/me`              | Get current user (auth required) |

### Social Auth

| Method | Endpoint                            | Description            |
| ------ | ----------------------------------- | ---------------------- |
| GET    | `/auth/google`                      | Google OAuth redirect  |
| GET    | `/auth/google/callback`             | Google OAuth callback  |
| GET    | `/auth/github`                      | GitHub OAuth redirect  |
| GET    | `/auth/github/callback`             | GitHub OAuth callback  |
| GET    | `/auth/social/accounts`             | Get connected accounts |
| POST   | `/auth/social/disconnect/:provider` | Disconnect account     |

### Newsletter

| Method | Endpoint                         | Description             |
| ------ | -------------------------------- | ----------------------- |
| POST   | `/newsletter/subscribe`          | Subscribe to newsletter |
| GET    | `/newsletter/confirm/:token`     | Confirm subscription    |
| GET    | `/newsletter/unsubscribe/:token` | Unsubscribe             |
| GET    | `/newsletter/stats`              | Get stats (admin)       |

### Health

| Method | Endpoint  | Description  |
| ------ | --------- | ------------ |
| GET    | `/health` | Health check |

---

## Testing API

### Register a User

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","username":"testuser","password":"SecurePass123!"}'
```

### Login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"SecurePass123!"}'
```

### Get Current User (with token)

```bash
curl -X GET http://localhost:3000/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## Troubleshooting

### Port Already in Use

```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or use the kill script
kill-port.bat 3000
```

### Database Connection Error

1. Check MySQL is running
2. Verify credentials in `.env`
3. Ensure database exists

```bash
mysql -u root -p -e "SHOW DATABASES;"
```

### Token Errors

1. Clear browser cookies/localStorage
2. Try logging in again
3. Check JWT_SECRET is set correctly

---

## Production Deployment

1. Build the project:

   ```bash
   npm run build
   ```

2. Set environment variables in production:
   - `NODE_ENV=production`
   - Use strong JWT secrets (32+ characters)
   - Configure proper database credentials

3. Start production server:

   ```bash
   npm run start
   ```

4. Set up reverse proxy (nginx/Apache)

5. Configure SSL certificate

---

## Next Steps

- Read [API Documentation](API_DOCUMENTATION.md)
- Read [Schema Documentation](SCHEMA.md)
- Read [Architecture Overview](ARCHITECTURE.md)
