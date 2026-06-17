# FinancialCalcPro Backend Architecture

## Table of Contents

1. [Overview](#overview)
2. [Project Structure](#project-structure)
3. [Module Architecture](#module-architecture)
4. [Data Flow](#data-flow)
5. [API Endpoints](#api-endpoints)
6. [Type Definitions](#type-definitions)
7. [Security Architecture](#security-architecture)
8. [Error Handling Strategy](#error-handling-strategy)
9. [Validation Strategy](#validation-strategy)
10. [Logging Strategy](#logging-strategy)
11. [Database Migration Strategy](#database-migration-strategy)
12. [Implementation Phases](#implementation-phases)

---

## Overview

FinancialCalcPro is a financial calculation platform built with Express.js and MySQL. This architecture document outlines a modern, scalable, modular backend architecture following Clean Architecture principles and Domain-Driven Design (DDD) patterns.

### Current State Analysis

| Aspect     | Current               | Target                          |
| ---------- | --------------------- | ------------------------------- |
| Database   | MySQL (financialcalc) | MySQL + DrizzleORM              |
| Auth       | Custom scrypt + JWT   | bcrypt + JWT + Refresh Tokens   |
| Structure  | Flat storage pattern  | Modular Clean Architecture      |
| Validation | Manual                | Zod schema validation           |
| Logging    | Console only          | Winston/Pino structured logging |

### Key Design Goals

- **Modularity**: Each domain is isolated and independently testable
- **Scalability**: Horizontal scaling with stateless services
- **Security**: Industry-standard encryption and token management
- **Maintainability**: Clear separation of concerns
- **Observability**: Structured logging and error tracking

---

## Project Structure

```
server/
├── src/
│   ├── config/                    # Environment configuration
│   │   ├── index.ts               # Config loader
│   │   ├── env.validation.ts      # Env var validation
│   │   └── constants.ts           # App constants
│   │
│   ├── modules/                   # Feature modules (DDD)
│   │   ├── auth/                  # Authentication module
│   │   │   ├── controllers/       # Request handlers
│   │   │   │   ├── auth.controller.ts
│   │   │   │   └── refresh.controller.ts
│   │   │   ├── services/          # Business logic
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── token.service.ts
│   │   │   │   └── bcrypt.service.ts
│   │   │   ├── middlewares/       # Auth middleware
│   │   │   │   ├── auth.middleware.ts
│   │   │   │   ├── role.guard.ts
│   │   │   │   └── rate-limit.middleware.ts
│   │   │   ├── dto/               # Data transfer objects
│   │   │   │   ├── login.dto.ts
│   │   │   │   ├── register.dto.ts
│   │   │   │   └── refresh.dto.ts
│   │   │   ├── entities/          # Domain entities
│   │   │   │   └── user.entity.ts
│   │   │   ├── repositories/      # Data access
│   │   │   │   └── user.repository.ts
│   │   │   └── auth.module.ts     # Module definition
│   │   │
│   │   ├── users/                 # User management module
│   │   │   ├── controllers/
│   │   │   ├── services/
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   │
│   │   ├── mail/                  # Email module
│   │   │   ├── services/
│   │   │   │   ├── mail.service.ts
│   │   │   │   ├── template.service.ts
│   │   │   │   └── resend.service.ts
│   │   │   ├── templates/         # Email templates
│   │   │   │   ├── base.hbs
│   │   │   │   ├── welcome.hbs
│   │   │   │   ├── password-reset.hbs
│   │   │   │   └── newsletter.hbs
│   │   │   ├── interfaces/
│   │   │   └── mail.module.ts
│   │   │
│   │   ├── notifications/         # Admin notification module
│   │   │   ├── services/
│   │   │   │   └── notification.service.ts
│   │   │   ├── dto/
│   │   │   └── notifications.module.ts
│   │   │
│   │   └── newsletter/            # Newsletter module
│   │       ├── controllers/
│   │       ├── services/
│   │       │   ├── newsletter.service.ts
│   │       │   └── subscription.service.ts
│   │       ├── dto/
│   │       ├── entities/
│   │       └── newsletter.module.ts
│   │
│   ├── shared/                    # Shared utilities
│   │   ├── decorators/            # Custom decorators
│   │   │   ├── current-user.decorator.ts
│   │   │   ├── roles.decorator.ts
│   │   │   ├── public.decorator.ts
│   │   │   └── throttle.decorator.ts
│   │   ├── guards/                # Route guards
│   │   │   ├── auth.guard.ts
│   │   │   └── role.guard.ts
│   │   ├── filters/               # Exception filters
│   │   │   └── global-exception.filter.ts
│   │   ├── interceptors/          # Request/response interceptors
│   │   │   ├── logging.interceptor.ts
│   │   │   └── transformation.interceptor.ts
│   │   ├── utils/                 # Utility functions
│   │   │   ├── response.util.ts
│   │   │   ├── date.util.ts
│   │   │   └── crypto.util.ts
│   │   ├── types/                 # Global TypeScript types
│   │   │   ├── express.d.ts
│   │   │   └── common.types.ts
│   │   └── constants/             # Shared constants
│   │       └── index.ts
│   │
│   ├── database/                  # Database layer
│   │   ├── drizzle/
│   │   │   ├── schema/            # Table definitions
│   │   │   │   ├── index.ts
│   │   │   │   ├── users.schema.ts
│   │   │   │   └── ...
│   │   │   ├── migrations/        # Migration files
│   │   │   │   └── 001_initial.ts
│   │   │   ├── seeders/           # Seed data
│   │   │   │   └── index.ts
│   │   │   ├── connections.ts     # Connection management
│   │   │   └── index.ts
│   │   ├── migrations/            # SQL migrations (legacy)
│   │   │   ├── 001_...
│   │   │   └── ...
│   │   └── database.module.ts     # Database module
│   │
│   ├── app.ts                     # Application entry
│   ├── server.ts                  # Express server setup
│   └── main.ts                    # Bootstrap file
│
├── drizzle.config.ts              # Drizzle configuration
├── package.json
├── tsconfig.json
└── .env.example
```

### Directory Responsibilities

#### `src/config/`

Environment-based configuration with validation. All application settings are loaded from environment variables with type safety.

#### `src/modules/`

Feature-based modules following Domain-Driven Design. Each module is self-contained with its own controllers, services, DTOs, and entities.

#### `src/shared/`

Cross-cutting concerns used across all modules:

- **Decorators**: Custom metadata for routes and parameters
- **Guards**: Authorization and authentication guards
- **Filters**: Global exception handling
- **Interceptors**: Request/response transformation
- **Utils**: Reusable utility functions

#### `src/database/`

Database layer abstraction:

- **drizzle/schema/**: Type-safe table definitions
- **drizzle/migrations/**: Version-controlled schema changes
- **drizzle/seeders/**: Initial data seeding

---

## Module Architecture

### 1. Auth Module

The Auth module handles all authentication and authorization concerns.

#### Module Structure

```
auth/
├── controllers/
│   ├── auth.controller.ts      # Login, register, logout, password reset
│   └── refresh.controller.ts   # Token refresh handling
├── services/
│   ├── auth.service.ts         # Authentication business logic
│   ├── token.service.ts        # JWT token generation/validation
│   └── bcrypt.service.ts       # Password hashing (bcrypt)
├── middlewares/
│   ├── auth.middleware.ts      # JWT verification
│   ├── role.guard.ts           # Role-based access control
│   └── rate-limit.middleware.ts # Brute force protection
├── dto/
│   ├── login.dto.ts            # Login request validation
│   ├── register.dto.ts         # Registration request validation
│   ├── refresh.dto.ts          # Token refresh request validation
│   └── password.dto.ts         # Password change validation
├── entities/
│   └── user.entity.ts          # User domain entity
├── repositories/
│   └── user.repository.ts      # User data access abstraction
└── auth.module.ts              # Module export
```

#### Auth Flow Diagram

```mermaid
sequenceDiagram
    participant Client
    participant AuthController
    participant AuthService
    participant BcryptService
    participant TokenService
    participant UserRepository
    participant Database

    Client->>AuthController: POST /auth/login
    AuthController->>AuthService: validateLogin(dto)
    AuthService->>BcryptService: verifyPassword(password, hash)
    BcryptService-->>AuthService: valid: boolean
    AuthService->>UserRepository: findByUsername(username)
    UserRepository->>Database: Query user
    Database-->>UserRepository: User data
    UserRepository-->>AuthService: User entity

    alt Authentication successful
        AuthService->>TokenService: generateTokens(user)
        TokenService-->>AuthService: accessToken, refreshToken
        AuthService-->>AuthController: tokens
        AuthController-->>Client: { accessToken, refreshToken, user }
    else Authentication failed
        AuthService-->>AuthController: throw UnauthorizedException
        AuthController-->>Client: 401 Unauthorized
    end
```

#### Password Migration Strategy

The system will migrate from scrypt to bcrypt while maintaining backward compatibility:

1. **Phase 1**: Add `passwordHash` column to users table
2. **Phase 2**: On login, detect password algorithm (scrypt vs bcrypt)
3. **Phase 3**: If scrypt, verify with scrypt, then re-hash with bcrypt
4. **Phase 4**: Full bcrypt migration for new passwords only

### 2. Mail Module

The Mail module provides email sending capabilities using Resend.com.

#### Module Structure

```
mail/
├── services/
│   ├── mail.service.ts         # Main mail service interface
│   ├── resend.service.ts       # Resend.com API implementation
│   └── template.service.ts     # Handlebars template rendering
├── templates/
│   ├── base.hbs                # Base layout template
│   ├── welcome.hbs             # Welcome email
│   ├── password-reset.hbs      # Password reset email
│   ├── newsletter.hbs          # Newsletter email
│   └── notification.hbs        # Admin notification email
├── interfaces/
│   └── mail.interface.ts       # Mail service interface
└── mail.module.ts
```

#### Email Template System

Templates are rendered using Handlebars with the following structure:

```typescript
interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
  variables: string[];
}

interface SendMailOptions {
  to: string | string[];
  template: EmailTemplateName;
  subject?: string;
  variables: Record<string, any>;
  cc?: string[];
  bcc?: string[];
  replyTo?: string;
  attachments?: Attachment[];
}
```

#### Resend Integration

```typescript
import { Resend } from 'resend';

class ResendService {
  private client: Resend;

  async sendEmail(options: SendMailOptions): Promise<void> {
    const html = await this.templateService.render(options.template, options.variables);

    await this.client.emails.send({
      to: options.to,
      subject: options.subject,
      html,
      text: this.plainTextVersion(html),
    });
  }
}
```

### 3. Notification Module

The Notification module handles admin notifications and system alerts.

#### Module Structure

```
notifications/
├── services/
│   └── notification.service.ts  # Notification business logic
├── dto/
│   ├── send-notification.dto.ts
│   └── notification.types.ts
├── entities/
│   └── notification.entity.ts
└── notifications.module.ts
```

#### Features

- Dynamic subject and content generation
- Admin email notifications
- Bulk notification support
- Notification history tracking
- Priority levels (low, normal, high, urgent)

```typescript
interface NotificationPayload {
  type: 'admin_alert' | 'system_warning' | 'user_action' | 'report';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  subject: string;
  content: string;
  metadata?: Record<string, any>;
  recipients?: string[]; // Admin email addresses
}

class NotificationService {
  async sendAdminNotification(payload: NotificationPayload): Promise<void> {
    const adminEmails = await this.getAdminEmails();

    await this.mailService.send({
      to: adminEmails,
      template: 'notification',
      variables: {
        subject: payload.subject,
        content: payload.content,
        priority: payload.priority,
        metadata: payload.metadata,
      },
    });
  }
}
```

### 4. Newsletter Module

The Newsletter module manages newsletter subscriptions with double opt-in.

#### Module Structure

```
newsletter/
├── controllers/
│   └── newsletter.controller.ts  # Subscription endpoints
├── services/
│   ├── newsletter.service.ts     # Newsletter management
│   └── subscription.service.ts   # Subscription handling
├── dto/
│   ├── subscribe.dto.ts          # Subscription validation
│   └── newsletter.dto.ts         # Newsletter sending
├── entities/
│   └── subscriber.entity.ts      # Subscriber domain entity
├── repositories/
│   └── subscriber.repository.ts
└── newsletter.module.ts
```

#### Double Opt-in Flow

```mermaid
sequenceDiagram
    participant User
    participant NewsletterController
    participant SubscriptionService
    participant NewsletterRepository
    participant MailService
    participant Database

    User->>NewsletterController: POST /newsletter/subscribe
    NewsletterController->>SubscriptionService: subscribe(email)
    SubscriptionService->>NewsletterRepository: Create pending subscription
    SubscriptionService->>SubscriptionService: Generate confirmation token
    SubscriptionService->>MailService: Send confirmation email
    MailService-->>User: Click to confirm link

    User->>NewsletterController: GET /newsletter/confirm?token=xxx
    NewsletterController->>SubscriptionService: confirmSubscription(token)
    SubscriptionService->>NewsletterRepository: Update to confirmed
    SubscriptionService-->>NewsletterController: Success
    NewsletterController-->>User: Confirmation page
```

#### Newsletter Schema (New Tables)

```typescript
// newsletter_subscribers
newsletterSubscribers = mysqlTable('newsletter_subscribers', {
  id: varchar('id', { length: 36 }).primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  status: varchar('status', { length: 20 }).default('pending').notNull(),
  confirmationToken: varchar('confirmation_token', { length: 255 }),
  confirmedAt: datetime('confirmed_at'),
  unsubscribedAt: datetime('unsubscribed_at'),
  unsubscribeToken: varchar('unsubscribe_token', { length: 255 }),
  source: varchar('source', { length: 100 }),
  createdAt: datetime('created_at')
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  updatedAt: datetime('updated_at')
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});

// newsletter_campaigns
newsletterCampaigns = mysqlTable('newsletter_campaigns', {
  id: varchar('id', { length: 36 }).primaryKey(),
  subject: varchar('subject', { length: 255 }).notNull(),
  content: text('content').notNull(),
  status: varchar('status', { length: 20 }).default('draft').notNull(),
  scheduledAt: datetime('scheduled_at'),
  sentAt: datetime('sent_at'),
  recipientCount: int('recipient_count').default(0),
  createdBy: varchar('created_by', { length: 36 }),
  createdAt: datetime('created_at')
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});
```

---

## Data Flow

### Request Lifecycle

```mermaid
flowchart TD
    A[Client Request] --> B[Rate Limiting]
    B --> C[Helmet Security Headers]
    C --> D[CORS Validation]
    D --> E[Session Cookie Auth]
    E --> F[JWT Bearer Auth]
    F --> G[Route Matching]
    G --> H[Validation DTO]
    H --> I[Controller]
    I --> J[Service Layer]
    J --> K[Repository]
    K --> L[Database]
    L --> K
    K --> J
    J --> I
    I --> M[Response Transform]
    M --> N[Response]
```

### Module Data Flow

```mermaid
flowchart LR
    subgraph Controllers
        A[AuthController]
        B[UsersController]
        C[NewsletterController]
    end

    subgraph Services
        D[AuthService]
        E[UserService]
        F[NewsletterService]
    end

    subgraph Repositories
        G[UserRepository]
        H[SubscriberRepository]
    end

    subgraph Database
        I[(MySQL)]
    end

    A --> D
    B --> E
    C --> F
    D --> G
    E --> G
    F --> H
    G --> I
    H --> I
```

---

## API Endpoints

### Authentication Module

| Method | Endpoint                    | Auth   | Description               |
| ------ | --------------------------- | ------ | ------------------------- |
| POST   | `/api/auth/register`        | Public | User registration         |
| POST   | `/api/auth/login`           | Public | User login                |
| POST   | `/api/auth/logout`          | Public | User logout               |
| POST   | `/api/auth/refresh`         | Public | Refresh access token      |
| POST   | `/api/auth/forgot-password` | Public | Request password reset    |
| POST   | `/api/auth/reset-password`  | Public | Reset password with token |
| GET    | `/api/auth/me`              | JWT    | Get current user          |
| PUT    | `/api/auth/password`        | JWT    | Change password           |

### Users Module

| Method | Endpoint                | Auth  | Description        |
| ------ | ----------------------- | ----- | ------------------ |
| GET    | `/api/users`            | Admin | List all users     |
| GET    | `/api/users/:id`        | JWT   | Get user by ID     |
| PUT    | `/api/users/:id`        | JWT   | Update user        |
| DELETE | `/api/users/:id`        | Admin | Delete user        |
| PUT    | `/api/users/:id/role`   | Admin | Update user role   |
| PUT    | `/api/users/:id/status` | Admin | Toggle user status |

### Newsletter Module

| Method | Endpoint                             | Auth   | Description               |
| ------ | ------------------------------------ | ------ | ------------------------- |
| POST   | `/api/newsletter/subscribe`          | Public | Subscribe to newsletter   |
| GET    | `/api/newsletter/confirm`            | Public | Confirm subscription      |
| POST   | `/api/newsletter/unsubscribe`        | Public | Unsubscribe               |
| GET    | `/api/newsletter/unsubscribe/:token` | Public | Unsubscribe via link      |
| GET    | `/api/newsletter/status`             | JWT    | Check subscription status |
| POST   | `/api/newsletter/send`               | Admin  | Send newsletter campaign  |
| GET    | `/api/newsletter/subscribers`        | Admin  | List subscribers          |
| GET    | `/api/newsletter/stats`              | Admin  | Get newsletter statistics |

### Notifications Module

| Method | Endpoint                     | Auth  | Description               |
| ------ | ---------------------------- | ----- | ------------------------- |
| POST   | `/api/notifications/send`    | Admin | Send admin notification   |
| GET    | `/api/notifications/history` | Admin | View notification history |

### Mail Module

Mail module is internal and not exposed via REST API. Used by other modules for email sending.

---

## Type Definitions

### Core Types

```typescript
// src/shared/types/common.types.ts

// User Roles
export type UserRole = 'admin' | 'editor' | 'user' | 'viewer';

// Subscription Status
export type SubscriptionStatus = 'pending' | 'confirmed' | 'unsubscribed';

// Notification Priority
export type NotificationPriority = 'low' | 'normal' | 'high' | 'urgent';

// Generic API Response
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: {
    timestamp: string;
    requestId: string;
  };
}

// Paginated Response
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// API Error
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
}
```

### Express Extensions

```typescript
// src/shared/types/express.d.ts

import type { User } from '@/modules/auth/entities/user.entity';

declare global {
  namespace Express {
    interface Request {
      user?: User;
      requestId?: string;
      startTime?: number;
    }

    interface Response {
      locals: {
        requestId?: string;
        startTime?: number;
      };
    }
  }
}
```

### Auth Types

```typescript
// src/modules/auth/dto/auth.types.ts

export interface JwtPayload {
  userId: string;
  role: UserRole;
  type: 'access' | 'refresh';
  iat: number;
  exp: number;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface AuthenticatedUser {
  id: string;
  username: string;
  email: string | null;
  role: UserRole;
}
```

---

## Security Architecture

### Authentication Flow

```mermaid
flowchart TD
    A[Login] --> B{Valid Credentials?}
    B -->|No| C[Return 401]
    B -->|Yes| D[Generate Access Token 15min]
    D --> E[Generate Refresh Token 7d]
    E --> F[Store Refresh Token in DB]
    F --> G[Return Both Tokens]

    H[API Request] --> I{Access Token Valid?}
    H -->|No| J[Return 401]
    I -->|Yes| K[Process Request]

    L[Token Refresh] --> M{Refresh Token Valid?}
    M -->|No| N[Return 401]
    M -->|Yes| O[Generate New Access Token]
    O --> P[Return New Access Token]
```

### Role-Based Access Control

```typescript
// src/modules/auth/middleware/role.guard.ts

import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@reflector/reflector';
import { UserRole } from '@/shared/types/common.types';

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    const hasRole = requiredRoles.some((role) => user.role === role);

    if (!hasRole) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}
```

### Password Security

```typescript
// Bcrypt Configuration
const BCRYPT_ROUNDS = 12;

// Password Requirements
const PASSWORD_REQUIREMENTS = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
  maxAge: 90, // days
};
```

### Rate Limiting

```typescript
// Rate Limit Configuration
const RATE_LIMITS = {
  auth: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 attempts per window
    message: 'Too many login attempts',
  },
  api: {
    windowMs: 60 * 1000, // 1 minute
    max: 100, // 100 requests per minute
  },
  newsletter: {
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // 10 subscriptions per hour
  },
};
```

---

## Error Handling Strategy

### Global Exception Filter

```typescript
// src/shared/filters/global-exception.filter.ts

import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status: number;
    let message: string;
    let code: string;
    let details: any;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'object') {
        message = (exceptionResponse as any).message || exception.message;
        code = (exceptionResponse as any).code || 'HTTP_ERROR';
        details = (exceptionResponse as any).details;
      } else {
        message = exceptionResponse as string;
        code = 'HTTP_ERROR';
      }
    } else if (exception instanceof Error) {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      message = 'Internal server error';
      code = 'INTERNAL_ERROR';

      this.logger.error(`Unhandled exception: ${exception.message}`, exception.stack);
    }

    response.status(status).json({
      success: false,
      error: {
        code,
        message,
        details,
      },
      meta: {
        timestamp: new Date().toISOString(),
        requestId: request.headers['x-request-id'],
        path: request.path,
        method: request.method,
      },
    });
  }
}
```

### Error Codes

```typescript
// src/shared/constants/error-codes.ts

export const ERROR_CODES = {
  // Authentication
  AUTH_INVALID_CREDENTIALS: 'AUTH_INVALID_CREDENTIALS',
  AUTH_TOKEN_EXPIRED: 'AUTH_TOKEN_EXPIRED',
  AUTH_TOKEN_INVALID: 'AUTH_TOKEN_INVALID',
  AUTH_UNAUTHORIZED: 'AUTH_UNAUTHORIZED',

  // User
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  USER_ALREADY_EXISTS: 'USER_ALREADY_EXISTS',
  USER_INACTIVE: 'USER_INACTIVE',

  // Validation
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  VALIDATION_INVALID_EMAIL: 'VALIDATION_INVALID_EMAIL',
  VALIDATION_PASSWORD_WEAK: 'VALIDATION_PASSWORD_WEAK',

  // Database
  DB_CONSTRAINT_VIOLATION: 'DB_CONSTRAINT_VIOLATION',
  DB_CONNECTION_ERROR: 'DB_CONNECTION_ERROR',

  // Rate Limiting
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',

  // Newsletter
  NEWSLETTER_ALREADY_SUBSCRIBED: 'NEWSLETTER_ALREADY_SUBSCRIBED',
  NEWSLETTER_NOT_SUBSCRIBED: 'NEWSLETTER_NOT_SUBSCRIBED',
  NEWSLETTER_INVALID_TOKEN: 'NEWSLETTER_INVALID_TOKEN',
} as const;
```

### Custom Exceptions

```typescript
// src/shared/exceptions/base.exception.ts

export class BaseException extends Error {
  constructor(
    public readonly code: string,
    public readonly message: string,
    public readonly statusCode: number,
    public readonly details?: any,
  ) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class UnauthorizedException extends BaseException {
  constructor(message: string = 'Unauthorized', code: string = 'UNAUTHORIZED') {
    super(code, message, 401);
  }
}

export class ForbiddenException extends BaseException {
  constructor(message: string = 'Forbidden', code: string = 'FORBIDDEN') {
    super(code, message, 403);
  }
}

export class NotFoundException extends BaseException {
  constructor(message: string = 'Not found', code: string = 'NOT_FOUND') {
    super(code, message, 404);
  }
}

export class ValidationException extends BaseException {
  constructor(message: string, details?: any) {
    super('VALIDATION_ERROR', message, 400, details);
  }
}

export class ConflictException extends BaseException {
  constructor(message: string, code: string = 'CONFLICT') {
    super(code, message, 409);
  }
}

export class TooManyRequestsException extends BaseException {
  constructor(message: string = 'Too many requests') {
    super('RATE_LIMIT_EXCEEDED', message, 429);
  }
}
```

---

## Validation Strategy

### Zod Schema Validation

```typescript
// src/modules/auth/dto/login.dto.ts

import { z } from 'zod';
import { zodValidationError } from '@/shared/utils/zod.util';

export const loginSchema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(50, 'Username must be at most 50 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),

  password: z.string().min(8, 'Password must be at least 8 characters'),

  remember: z.boolean().optional().default(false),
});

export type LoginDto = z.infer<typeof loginSchema>;

// Validation function
export function validateLoginDto(data: unknown): LoginDto {
  return loginSchema.parse(data);
}

// Safe validation with error mapping
export function safeValidateLoginDto(data: unknown): {
  success: boolean;
  data?: LoginDto;
  errors?: Record<string, string>;
} {
  const result = loginSchema.safeParse(data);

  if (result.success) {
    return { success: true, data: result.data };
  }

  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const path = issue.path.join('.');
    errors[path] = issue.message;
  }

  return { success: false, errors };
}
```

### DTO Examples

```typescript
// src/modules/newsletter/dto/subscribe.dto.ts

export const subscribeSchema = z.object({
  email: z.string().email('Please enter a valid email address').toLowerCase(),

  source: z.string().optional().default('website'),

  consent: z.boolean().refine((val) => val === true, 'You must accept the newsletter terms'),
});

export type SubscribeDto = z.infer<typeof subscribeSchema>;
```

### Custom Validators

```typescript
// Password strength validator

export const passwordStrengthSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^a-zA-Z0-9]/, 'Password must contain at least one special character');

// Email uniqueness validator
export async function uniqueEmail(email: string): Promise<boolean> {
  const user = await userRepository.findByEmail(email);
  return !user;
}

export const emailSchema = z.string().email().refine(uniqueEmail, {
  message: 'This email is already registered',
});
```

---

## Logging Strategy

### Winston Logger Configuration

```typescript
// src/shared/utils/logger.ts

import winston from 'winston';
import path from 'path';

const { combine, timestamp, printf, colorize, errors } = winston.format;

// Custom log format
const logFormat = printf(({ level, message, timestamp, requestId, userId, ...metadata }) => {
  let msg = `${timestamp} [${level}]`;
  if (requestId) msg += ` [${requestId}]`;
  if (userId) msg += ` [${userId}]`;
  msg += `: ${message}`;

  if (Object.keys(metadata).length > 0) {
    msg += ` ${JSON.stringify(metadata)}`;
  }

  return msg;
});

// Create logger
export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: combine(timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), errors({ stack: true }), logFormat),
  defaultMeta: {
    service: 'financial-calc-pro',
    version: process.env.npm_package_version || '1.0.0',
  },
  transports: [
    // Console transport
    new winston.transports.Console({
      format: combine(colorize(), timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), logFormat),
    }),

    // Error log file
    new winston.transports.File({
      filename: path.join('logs', 'error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),

    // Combined log file
    new winston.transports.File({
      filename: path.join('logs', 'combined.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),

    // JSON log file for production
    new winston.transports.File({
      filename: path.join('logs', 'json.log'),
      format: combine(timestamp(), winston.format.json()),
    }),
  ],
});

// Request logger middleware
export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const startTime = Date.now();
  const requestId = crypto.randomUUID();

  req.headers['x-request-id'] = requestId;
  res.setHeader('x-request-id', requestId);

  logger.info('Request started', {
    requestId,
    method: req.method,
    path: req.path,
    query: req.query,
  });

  res.on('finish', () => {
    const duration = Date.now() - startTime;

    logger.info('Request completed', {
      requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
    });
  });

  next();
}
```

### Log Levels

| Level     | Usage                                   |
| --------- | --------------------------------------- |
| `error`   | Application errors, uncaught exceptions |
| `warn`    | Warning conditions, recoverable errors  |
| `info`    | Informational key events messages,      |
| `http`    | HTTP request/response logs              |
| `debug`   | Detailed debugging information          |
| `verbose` | Verbose output for troubleshooting      |

### Structured Logging

```typescript
// Example: Auth service logging

async login(email: string, password: string): Promise<TokenPair> {
  logger.info('Login attempt', { email, requestId: this.requestId });

  try {
    const user = await this.userRepository.findByEmail(email);

    if (!user) {
      logger.warn('Login failed - user not found', { email, requestId: this.requestId });
      throw new UnauthorizedException('Invalid credentials');
    }

    const isValid = await this.bcryptService.compare(password, user.passwordHash);

    if (!isValid) {
      logger.warn('Login failed - invalid password', { userId: user.id, requestId: this.requestId });
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.tokenService.generateTokens(user);

    logger.info('Login successful', { userId: user.id, requestId: this.requestId });

    return tokens;
  } catch (error) {
    logger.error('Login error', {
      email,
      error: error.message,
      stack: error.stack,
      requestId: this.requestId
    });
    throw error;
  }
}
```

---

## Database Migration Strategy

### Migration Plan

#### Phase 1: Schema Preparation

```typescript
// database/migrations/001_initial/schema.ts

import { mysqlTable, varchar, text, int, boolean, datetime, json } from 'drizzle-orm/mysql-core';

export const users = mysqlTable('users', {
  id: varchar('id', { length: 36 }).primaryKey(),
  username: varchar('username', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }),
  password: varchar('password', { length: 255 }).notNull(),
  passwordHash: varchar('password_hash', { length: 255 }),
  salt: varchar('salt', { length: 255 }),
  role: varchar('role', { length: 50 }).default('user').notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  lastLogin: datetime('last_login'),
  createdAt: datetime('created_at')
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  updatedAt: datetime('updated_at')
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});
```

#### Phase 2: Data Migration Script

```typescript
// database/migrations/scripts/migrate-passwords.ts

import { getPool } from '@/database';
import { scryptSync, randomBytes, timingSafeEqual } from 'crypto';

interface LegacyUser {
  id: string;
  password: string;
  salt?: string;
  password_hash?: string;
}

async function migratePasswords() {
  const pool = getPool();
  const [users]: [LegacyUser[]] = await pool.query(
    'SELECT id, password, salt, password_hash FROM users',
  );

  const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1, dkLen: 64 };

  for (const user of users) {
    if (user.password_hash) continue; // Already migrated

    if (user.salt) {
      // User has scrypt-salted password
      const { hash } = hashPassword(user.password, user.salt);
      await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [hash, user.id]);
    } else {
      // Legacy plain text password - migrate to bcrypt
      const bcrypt = require('bcrypt');
      const saltRounds = 12;
      const passwordHash = await bcrypt.hash(user.password, saltRounds);

      await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, user.id]);
    }
  }

  console.log(`Migrated ${users.length} users`);
}
```

#### Phase 3: Newsletter Tables

```typescript
// database/migrations/002_newsletter/schema.ts

export const newsletterSubscribers = mysqlTable('newsletter_subscribers', {
  id: varchar('id', { length: 36 }).primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  status: varchar('status', { length: 20 }).default('pending').notNull(),
  confirmationToken: varchar('confirmation_token', { length: 255 }),
  confirmedAt: datetime('confirmed_at'),
  unsubscribedAt: datetime('unsubscribed_at'),
  unsubscribeToken: varchar('unsubscribe_token', { length: 255 }),
  source: varchar('source', { length: 100 }),
  createdAt: datetime('created_at')
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  updatedAt: datetime('updated_at')
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});

export const newsletterCampaigns = mysqlTable('newsletter_campaigns', {
  id: varchar('id', { length: 36 }).primaryKey(),
  subject: varchar('subject', { length: 255 }).notNull(),
  content: text('content').notNull(),
  status: varchar('status', { length: 20 }).default('draft').notNull(),
  scheduledAt: datetime('scheduled_at'),
  sentAt: datetime('sent_at'),
  recipientCount: int('recipient_count').default(0),
  createdBy: varchar('created_by', { length: 36 }),
  createdAt: datetime('created_at')
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});
```

### Migration Commands

```bash
# Run migrations
npm run db:migrate

# Create new migration
npm run db:migrate:create migration-name

# Push schema changes (development)
npm run db:push

# Seed initial data
npm run db:seed

# Rollback last migration
npm run db:migrate:down
```

---

## Implementation Phases

### Phase 1: Foundation

- [ ] Set up new folder structure
- [ ] Configure TypeScript paths
- [ ] Set up Winston logger
- [ ] Create global exception filter
- [ ] Implement environment config validation
- [ ] Set up DrizzleORM connection

### Phase 2: Auth Module

- [ ] Create bcrypt service
- [ ] Implement token service with JWT
- [ ] Build authentication controller
- [ ] Implement auth middleware
- [ ] Create role-based guards
- [ ] Add rate limiting
- [ ] Migrate existing users (scrypt -> bcrypt)

### Phase 3: Mail Module

- [ ] Set up Resend integration
- [ ] Create email templates (Handlebars)
- [ ] Implement template service
- [ ] Add async email sending with queue

### Phase 4: Newsletter Module

- [ ] Create newsletter schema
- [ ] Implement subscription service
- [ ] Build double opt-in flow
- [ ] Create subscriber management
- [ ] Build admin panel endpoints

### Phase 5: Notifications Module

- [ ] Create notification service
- [ ] Implement admin notification flow
- [ ] Add notification history tracking

### Phase 6: Migration & Testing

- [ ] Migrate existing routes to modules
- [ ] Write unit tests
- [ ] Integration testing
- [ ] Performance testing
- [ ] Documentation

### Phase 7: Deployment

- [ ] CI/CD pipeline setup
- [ ] Production environment config
- [ ] Monitoring setup
- [ ] Logging aggregation
- [ ] Backup strategy

---

## Appendix

### Environment Variables

```env
# Server
NODE_ENV=development
PORT=3000
API_PREFIX=api

# Database
DATABASE_URL=mysql://user:password@localhost:3306/financialcalc
DB_POOL_MIN=2
DB_POOL_MAX=10

# JWT
JWT_SECRET=your-super-secret-key-min-32-chars
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# Security
BCRYPT_ROUNDS=12
PASSWORD_PEPPER=your-pepper-string
SALT_LENGTH=16

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Resend (Email)
RESEND_API_KEY=re_xxxxxxxx
RESEND_FROM_EMAIL=noreply@financialcalcpro.com
RESEND_FROM_NAME=FinancialCalcPro

# Logging
LOG_LEVEL=info
LOG_DIR=./logs

# Redis (Optional - for sessions/caching)
REDIS_URL=redis://localhost:6379
```

### Dependencies to Add

```json
{
  "dependencies": {
    "bcrypt": "^5.1.1",
    "jsonwebtoken": "^9.0.2",
    "resend": "^3.2.0",
    "handlebars": "^4.7.8",
    "winston": "^3.11.0",
    "zod": "^3.22.4",
    "reflect-metadata": "^0.2.1"
  },
  "devDependencies": {
    "@types/bcrypt": "^5.0.2",
    "@types/jsonwebtoken": "^9.0.5",
    "@types/winston": "^2.4.4"
  }
}
```

### Performance Considerations

1. **Database Connection Pooling**: Use Drizzle's connection pooling
2. **Caching**: Implement Redis caching for frequently accessed data
3. **Rate Limiting**: Protect against brute force and DDoS
4. **Compression**: Enable gzip compression for responses
5. **CDN**: Serve static assets from CDN
6. **Async Processing**: Use queues for emails and notifications

### Security Checklist

- [ ] HTTPS only in production
- [ ] Secure HTTP headers (Helmet.js)
- [ ] CORS properly configured
- [ ] Rate limiting on all endpoints
- [ ] Input validation on all requests
- [ ] Password hashing with bcrypt
- [ ] JWT with short expiry
- [ ] Refresh token rotation
- [ ] SQL injection prevention
- [ ] XSS protection
- [ ] CSRF protection for forms
- [ ] Audit logging for admin actions
- [ ] Regular security updates

---

## Conclusion

This architecture provides a solid foundation for FinancialCalcPro's backend, following industry best practices for:

1. **Modularity**: Clear separation of concerns with domain-driven design
2. **Security**: Industry-standard encryption and authentication
3. **Maintainability**: Clean code with comprehensive type safety
4. **Scalability**: Stateless design ready for horizontal scaling
5. **Observability**: Structured logging and error tracking

The phased implementation approach ensures incremental migration with minimal disruption to the existing system.
