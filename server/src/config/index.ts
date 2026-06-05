// ============================================================================
// Configuration Management
// Environment-based configuration
// ============================================================================

import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export const config = {
  // Server
  nodeEnv: process.env.NODE_ENV || 'development',
  NODE_ENV: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3001', 10),
  PORT: parseInt(process.env.PORT || '3001', 10),
  apiPrefix: process.env.API_PREFIX || '/api',

  // Database
  databaseUrl: process.env.DATABASE_URL || '',
  DB_HOST: process.env.DB_HOST || '127.0.0.1',
  DB_PORT: parseInt(process.env.DB_PORT || '3306', 10),
  DB_USER: process.env.DB_USER || 'root',
  DB_PASSWORD: process.env.DB_PASSWORD || '',
  DB_NAME: process.env.DB_NAME || 'financialcalcpro',

  // JWT Configuration
  jwt: {
    secret:
      process.env.JWT_SECRET ||
      (() => {
        throw new Error('JWT_SECRET environment variable is required');
      })(),
    accessTokenExpiry: process.env.JWT_ACCESS_TOKEN_EXPIRY || '15m',
    refreshTokenExpiry: process.env.JWT_REFRESH_TOKEN_EXPIRY || '7d',
    issuer: process.env.JWT_ISSUER || 'financialcalcpro',
    audience: process.env.JWT_AUDIENCE || 'financialcalcpro-users',
  },

  JWT_SECRET:
    process.env.JWT_SECRET ||
    (() => {
      throw new Error('JWT_SECRET environment variable is required');
    })(),
  JWT_ACCESS_EXPIRY: process.env.JWT_ACCESS_TOKEN_EXPIRY || '15m',
  JWT_REFRESH_SECRET:
    process.env.JWT_REFRESH_SECRET ||
    process.env.JWT_SECRET ||
    (() => {
      throw new Error('JWT_SECRET environment variable is required');
    })(),
  JWT_REFRESH_EXPIRY: process.env.JWT_REFRESH_TOKEN_EXPIRY || '7d',

  // Password Configuration
  password: {
    saltRounds: parseInt(process.env.PASSWORD_SALT_ROUNDS || '10', 10),
    resetTokenExpiry: parseInt(process.env.PASSWORD_RESET_TOKEN_EXPIRY || '3600', 10),
    minLength: parseInt(process.env.PASSWORD_MIN_LENGTH || '8', 10),
  },

  BCRYPT_ROUNDS: parseInt(process.env.PASSWORD_SALT_ROUNDS || '10', 10),

  // Email Configuration (Resend)
  email: {
    apiKey: process.env.RESEND_API_KEY || '',
    fromEmail: process.env.EMAIL_FROM || 'noreply@financialcalcpro.com',
    fromName: process.env.EMAIL_FROM_NAME || 'FinancialCalcPro',
    adminEmail: process.env.ADMIN_EMAIL || 'admin@financialcalcpro.com',
    frontendUrl: process.env.FRONTEND_URL || 'https://financialcalcpro.vercel.app',
  },

  MAIL_FROM: process.env.EMAIL_FROM || 'noreply@financialcalcpro.com',
  MAIL_FROM_NAME: process.env.EMAIL_FROM_NAME || 'FinancialCalcPro',
  SITE_URL:
    process.env.FRONTEND_URL || process.env.SITE_URL || 'https://financialcalcpro.vercel.app',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'admin@financialcalcpro.com',
  RESEND_API_KEY: process.env.RESEND_API_KEY || '',

  // OAuth Configuration
  oauth: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      callbackUrl:
        process.env.GOOGLE_CALLBACK_URL ||
        'https://financialcalcpro.vercel.app/api/auth/oauth/google/callback',
      scopes: ['openid', 'email', 'profile'],
    },
    github: {
      clientId: process.env.GITHUB_CLIENT_ID || '',
      clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
      callbackUrl:
        process.env.GITHUB_CALLBACK_URL ||
        'https://financialcalcpro.vercel.app/api/auth/oauth/github/callback',
      scopes: ['read:user', 'user:email'],
    },
  },

  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
    max: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
    authMax: parseInt(process.env.RATE_LIMIT_AUTH_MAX || '10', 10),
  },

  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: process.env.LOG_FORMAT || 'json',
    directory: process.env.LOG_DIRECTORY || './logs',
  },

  // CORS
  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') || ['https://financialcalcpro.vercel.app'],
    credentials: true,
  },

  // Session
  session: {
    secret:
      process.env.SESSION_SECRET ||
      (() => {
        throw new Error('SESSION_SECRET environment variable is required');
      })(),
    name: 'financialcalcpro_session',
    maxAge: parseInt(process.env.SESSION_MAX_AGE || '86400000', 10),
  },
};

// Validate required environment variables
export function validateConfig(): void {
  const required = ['databaseUrl'];
  const missing = required.filter((key) => !config[key as keyof typeof config]);

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

export default config;
