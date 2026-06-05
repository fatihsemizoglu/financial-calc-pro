import {
  mysqlTable,
  serial,
  varchar,
  timestamp,
  boolean,
  int,
  text,
  mysqlEnum,
} from 'drizzle-orm/mysql-core';
import { relations } from 'drizzle-orm';

// User roles enum
export const UserRole = {
  ADMIN: 'admin',
  EDITOR: 'editor',
  USER: 'user',
  VIEWER: 'viewer',
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

// Auth provider enum
export const AuthProvider = {
  LOCAL: 'local',
  GOOGLE: 'google',
  GITHUB: 'github',
} as const;

export type AuthProvider = (typeof AuthProvider)[keyof typeof AuthProvider];

// Newsletter subscriber status enum
export const NewsletterStatus = {
  PENDING: 'pending',
  ACTIVE: 'active',
  UNSUBSCRIBED: 'unsubscribed',
} as const;

export type NewsletterStatus = (typeof NewsletterStatus)[keyof typeof NewsletterStatus];

// Users table
export const users = mysqlTable('users', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  username: varchar('username', { length: 50 }).notNull().unique(),
  password_hash: varchar('password_hash', { length: 255 }).notNull(),
  password_algorithm: varchar('password_algorithm', { length: 10 }).default('bcrypt').notNull(),
  role: mysqlEnum(Object.values(UserRole) as [string, ...string[]])
    .default('user')
    .notNull(),
  provider: mysqlEnum(Object.values(AuthProvider) as [string, ...string[]])
    .default('local')
    .notNull(),
  provider_id: varchar('provider_id', { length: 255 }),
  is_active: boolean('is_active').default(true).notNull(),
  email_verified: boolean('email_verified').default(false).notNull(),
  last_login_at: timestamp('last_login_at'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
});

// Refresh tokens table
export const refreshTokens = mysqlTable('refresh_tokens', {
  id: serial('id').primaryKey(),
  user_id: int('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  token: varchar('token', { length: 255 }).notNull().unique(),
  expires_at: timestamp('expires_at').notNull(),
  revoked_at: timestamp('revoked_at'),
  created_at: timestamp('created_at').defaultNow().notNull(),
});

// Password reset tokens table
export const passwordResetTokens = mysqlTable('password_reset_tokens', {
  id: serial('id').primaryKey(),
  user_id: int('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  token: varchar('token', { length: 255 }).notNull().unique(),
  expires_at: timestamp('expires_at').notNull(),
  used_at: timestamp('used_at'),
  created_at: timestamp('created_at').defaultNow().notNull(),
});

// Newsletter subscribers table
export const newsletterSubscribers = mysqlTable('newsletter_subscribers', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  token: varchar('token', { length: 255 }).notNull().unique(),
  status: mysqlEnum(Object.values(NewsletterStatus) as [string, ...string[]])
    .default('pending')
    .notNull(),
  subscribed_at: timestamp('subscribed_at').defaultNow().notNull(),
  unsubscribed_at: timestamp('unsubscribed_at'),
  confirmed_at: timestamp('confirmed_at'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  refreshTokens: many(refreshTokens, { relationName: 'userRefreshTokens' }),
  passwordResetTokens: many(passwordResetTokens, { relationName: 'userPasswordResetTokens' }),
}));

export const refreshTokensRelations = relations(refreshTokens, ({ one }) => ({
  user: one(users, {
    fields: [refreshTokens.user_id],
    references: [users.id],
    relationName: 'userRefreshTokens',
  }),
}));

export const passwordResetTokensRelations = relations(passwordResetTokens, ({ one }) => ({
  user: one(users, {
    fields: [passwordResetTokens.user_id],
    references: [users.id],
    relationName: 'userPasswordResetTokens',
  }),
}));

// Type exports
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type RefreshToken = typeof refreshTokens.$inferSelect;
export type NewRefreshToken = typeof refreshTokens.$inferInsert;
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;
export type NewPasswordResetToken = typeof passwordResetTokens.$inferInsert;
export type NewsletterSubscriber = typeof newsletterSubscribers.$inferSelect;
export type NewNewsletterSubscriber = typeof newsletterSubscribers.$inferInsert;
