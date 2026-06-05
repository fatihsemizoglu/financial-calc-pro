// ============================================================================
// FinancialCalcPro Extended Drizzle ORM Schema for MySQL
// Additional tables for Auth, Newsletter, and Social Login
// ============================================================================

import {
  mysqlTable,
  varchar,
  text,
  int,
  boolean,
  datetime,
  json,
  primaryKey,
  uniqueIndex,
} from 'drizzle-orm/mysql-core';
import { relations, sql } from 'drizzle-orm';

// Import existing schema
import { users, categories, calculations, blogPosts, comments } from './schema.js';

// ============================================================================
// 12. REFRESH TOKENS TABLE (JWT Refresh Token Storage)
// ============================================================================

export const refreshTokens = mysqlTable(
  'refresh_tokens',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    userId: varchar('user_id', { length: 36 }).notNull(),
    token: varchar('token', { length: 500 }).notNull().unique(),
    expiresAt: datetime('expires_at').notNull(),
    revokedAt: datetime('revoked_at'),
    createdAt: datetime('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    userAgent: varchar('user_agent', { length: 500 }),
    ipAddress: varchar('ip_address', { length: 45 }),
  },
  (table) => ({
    idxUserId: uniqueIndex('idx_refresh_token_user_id').on(table.userId),
    idxToken: uniqueIndex('idx_refresh_token_token').on(table.token),
    idxExpiresAt: uniqueIndex('idx_refresh_token_expires_at').on(table.expiresAt),
  }),
);

// ============================================================================
// 13. NEWSLETTER SUBSCRIPTIONS TABLE
// ============================================================================

export const newsletterSubscriptions = mysqlTable(
  'newsletter_subscriptions',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    firstName: varchar('first_name', { length: 255 }),
    status: varchar('status', { length: 50 }).default('pending').notNull(), // pending, active, unsubscribed
    confirmationToken: varchar('confirmation_token', { length: 255 }),
    confirmedAt: datetime('confirmed_at'),
    unsubscribedAt: datetime('unsubscribed_at'),
    subscriberIp: varchar('subscriber_ip', { length: 45 }),
    source: varchar('source', { length: 100 }).default('website'),
    createdAt: datetime('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: datetime('updated_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => ({
    idxEmail: uniqueIndex('idx_newsletter_email').on(table.email),
    idxStatus: uniqueIndex('idx_newsletter_status').on(table.status),
    idxToken: uniqueIndex('idx_newsletter_token').on(table.confirmationToken),
  }),
);

// ============================================================================
// 14. SOCIAL LOGIN ACCOUNTS TABLE
// ============================================================================

export const socialAccounts = mysqlTable(
  'social_accounts',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    userId: varchar('user_id', { length: 36 }),
    provider: varchar('provider', { length: 50 }).notNull(), // google, github
    providerId: varchar('provider_id', { length: 255 }).notNull(),
    email: varchar('email', { length: 255 }),
    displayName: varchar('display_name', { length: 255 }),
    avatarUrl: varchar('avatar_url', { length: 500 }),
    accessToken: varchar('access_token', { length: 500 }),
    refreshToken: varchar('refresh_token', { length: 500 }),
    tokenExpiresAt: datetime('token_expires_at'),
    createdAt: datetime('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: datetime('updated_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => ({
    idxUserId: uniqueIndex('idx_social_account_user_id').on(table.userId),
    idxProvider: uniqueIndex('idx_social_account_provider').on(table.provider),
    idxProviderId: uniqueIndex('idx_social_account_provider_id').on(table.providerId),
    idxEmail: uniqueIndex('idx_social_account_email').on(table.email),
  }),
);

// ============================================================================
// 15. PASSWORD RESET TOKENS TABLE
// ============================================================================

export const passwordResetTokens = mysqlTable(
  'password_reset_tokens',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    userId: varchar('user_id', { length: 36 }).notNull(),
    token: varchar('token', { length: 255 }).notNull().unique(),
    expiresAt: datetime('expires_at').notNull(),
    usedAt: datetime('used_at'),
    createdAt: datetime('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    ipAddress: varchar('ip_address', { length: 45 }),
  },
  (table) => ({
    idxUserId: uniqueIndex('idx_password_reset_user_id').on(table.userId),
    idxToken: uniqueIndex('idx_password_reset_token').on(table.token),
    idxExpiresAt: uniqueIndex('idx_password_reset_expires_at').on(table.expiresAt),
  }),
);

// ============================================================================
// 16. ACTIVITY LOG TABLE (For admin notifications)
// ============================================================================

export const activityLogs = mysqlTable(
  'activity_logs',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    userId: varchar('user_id', { length: 36 }),
    action: varchar('action', { length: 100 }).notNull(), // comment_added, message_received, etc.
    entityType: varchar('entity_type', { length: 50 }).notNull(), // blog, category, comment, message, calculation
    entityId: varchar('entity_id', { length: 36 }),
    metadata: json('metadata'),
    ipAddress: varchar('ip_address', { length: 45 }),
    userAgent: varchar('user_agent', { length: 500 }),
    createdAt: datetime('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => ({
    idxUserId: uniqueIndex('idx_activity_log_user_id').on(table.userId),
    idxAction: uniqueIndex('idx_activity_log_action').on(table.action),
    idxEntityType: uniqueIndex('idx_activity_log_entity_type').on(table.entityType),
    idxCreatedAt: uniqueIndex('idx_activity_log_created_at').on(table.createdAt),
  }),
);

// ============================================================================
// 17. SITE SETTINGS AUDIT TABLE
// ============================================================================

export const settingsAuditLog = mysqlTable(
  'settings_audit_log',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    userId: varchar('user_id', { length: 36 }).notNull(),
    settingKey: varchar('setting_key', { length: 255 }).notNull(),
    oldValue: text('old_value'),
    newValue: text('new_value'),
    createdAt: datetime('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => ({
    idxUserId: uniqueIndex('idx_settings_audit_user_id').on(table.userId),
    idxSettingKey: uniqueIndex('idx_settings_audit_key').on(table.settingKey),
    idxCreatedAt: uniqueIndex('idx_settings_audit_created_at').on(table.createdAt),
  }),
);

// ============================================================================
// RELATIONS
// ============================================================================

// Refresh Tokens Relations
export const refreshTokensRelations = relations(refreshTokens, ({ one }) => ({
  user: one(users, {
    fields: [refreshTokens.userId],
    references: [users.id],
  }),
}));

// Newsletter Subscriptions Relations
export const newsletterSubscriptionsRelations = relations(
  newsletterSubscriptions,
  ({ many }) => ({}),
);

// Social Accounts Relations
export const socialAccountsRelations = relations(socialAccounts, ({ one }) => ({
  user: one(users, {
    fields: [socialAccounts.userId],
    references: [users.id],
  }),
}));

// Password Reset Tokens Relations
export const passwordResetTokensRelations = relations(passwordResetTokens, ({ one }) => ({
  user: one(users, {
    fields: [passwordResetTokens.userId],
    references: [users.id],
  }),
}));

// Activity Logs Relations
export const activityLogsRelations = relations(activityLogs, ({ one }) => ({
  user: one(users, {
    fields: [activityLogs.userId],
    references: [users.id],
  }),
}));

// Settings Audit Log Relations
export const settingsAuditLogRelations = relations(settingsAuditLog, ({ one }) => ({
  user: one(users, {
    fields: [settingsAuditLog.userId],
    references: [users.id],
  }),
}));

// ============================================================================
// TYPE EXPORTS
// ============================================================================

export type RefreshToken = typeof refreshTokens.$inferSelect;
export type NewRefreshToken = typeof refreshTokens.$inferInsert;
export type NewsletterSubscription = typeof newsletterSubscriptions.$inferSelect;
export type NewNewsletterSubscription = typeof newsletterSubscriptions.$inferInsert;
export type SocialAccount = typeof socialAccounts.$inferSelect;
export type NewSocialAccount = typeof socialAccounts.$inferInsert;
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;
export type NewPasswordResetToken = typeof passwordResetTokens.$inferInsert;
export type ActivityLog = typeof activityLogs.$inferSelect;
export type NewActivityLog = typeof activityLogs.$inferInsert;
export type SettingsAuditLog = typeof settingsAuditLog.$inferSelect;
export type NewSettingsAuditLog = typeof settingsAuditLog.$inferInsert;
