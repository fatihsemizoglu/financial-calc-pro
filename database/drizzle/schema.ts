// ============================================================================
// FinancialCalcPro Drizzle ORM Schema for PostgreSQL
// Supabase Compatible - Extended with Auth & Newsletter
// ============================================================================

import {
  pgTable,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  json,
  decimal,
  bigint,
  serial,
  primaryKey,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { relations, sql } from 'drizzle-orm';

// ============================================================================
// 1. USERS TABLE (Extended with OAuth fields)
// ============================================================================

export const users = pgTable(
  'users',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    username: varchar('username', { length: 255 }).notNull(),
    password: varchar('password', { length: 255 }),
    email: varchar('email', { length: 255 }),
    role: varchar('role', { length: 50 }).default('user').notNull(),
    permissions: text('permissions'),
    isActive: boolean('is_active').default(true).notNull(),
    lastLogin: timestamp('last_login'),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updated_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),

    // Password Reset Fields
    resetToken: varchar('reset_token', { length: 255 }),
    resetTokenExpiry: timestamp('reset_token_expiry'),

    // Email Verification Fields
    emailVerified: boolean('email_verified').default(false),
    verificationToken: varchar('verification_token', { length: 255 }),

    // OAuth Fields
    hasPassword: boolean('has_password').default(false),
    avatarUrl: varchar('avatar_url', { length: 500 }),
    provider: varchar('provider', { length: 50 }), // google, github
    providerId: varchar('provider_id', { length: 255 }),

    // Newsletter
    newsletterSubscribed: boolean('newsletter_subscribed').default(false),
  },
  (table) => ({
    idxUsername: uniqueIndex('idx_username').on(table.username),
    idxEmail: uniqueIndex('idx_email').on(table.email),
    idxRole: uniqueIndex('idx_role').on(table.role),
    idxActive: uniqueIndex('idx_active').on(table.isActive),
    idxProvider: uniqueIndex('idx_provider').on(table.provider),
  }),
);

// ============================================================================
// 2. CATEGORIES TABLE
// ============================================================================

export const categories = pgTable(
  'categories',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    name: varchar('name', { length: 255 }).notNull(),
    slug: varchar('slug', { length: 255 }).notNull().unique(),
    description: text('description'),
    icon: varchar('icon', { length: 255 }),
    orderIndex: integer('order_index').default(0).notNull(),
    isActive: boolean('is_active').default(true).notNull(),
    metaTitle: varchar('meta_title', { length: 255 }),
    metaDescription: text('meta_description'),
    keywords: text('keywords'),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updated_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    deletedAt: timestamp('deleted_at'),
  },
  (table) => ({
    idxSlug: uniqueIndex('idx_categories_slug').on(table.slug),
    idxActive: uniqueIndex('idx_categories_active').on(table.isActive),
    idxOrder: uniqueIndex('idx_categories_order').on(table.orderIndex),
  }),
);

// ============================================================================
// 3. CALCULATIONS TABLE
// ============================================================================

export const calculations = pgTable(
  'calculations',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    categoryId: varchar('category_id', { length: 36 }),
    userId: varchar('user_id', { length: 36 }),
    title: varchar('title', { length: 255 }).notNull(),
    slug: varchar('slug', { length: 255 }).notNull().unique(),
    description: text('description'),
    calculationType: varchar('calculation_type', { length: 50 }).default('standard').notNull(),
    formula: json('formula'),
    fields: json('fields'),
    explanation: text('explanation'),
    exampleData: json('example_data'),
    showJournalEntry: boolean('show_journal_entry').default(false).notNull(),
    journalTemplate: text('journal_template'),
    featured: boolean('featured').default(false).notNull(),
    orderIndex: integer('order_index').default(0).notNull(),
    customHtml: text('custom_html'),
    metaTitle: varchar('meta_title', { length: 255 }),
    metaDescription: text('meta_description'),
    keywords: text('keywords'),
    badge: varchar('badge', { length: 50 }),
    isActive: boolean('is_active').default(true).notNull(),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updated_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    deletedAt: timestamp('deleted_at'),
  },
  (table) => ({
    idxCategoryId: uniqueIndex('idx_calculations_category_id').on(table.categoryId),
    idxUserId: uniqueIndex('idx_calculations_user_id').on(table.userId),
    idxSlug: uniqueIndex('idx_calculations_slug').on(table.slug),
    idxType: uniqueIndex('idx_calculations_type').on(table.calculationType),
    idxFeatured: uniqueIndex('idx_calculations_featured').on(table.featured),
    idxActive: uniqueIndex('idx_calculations_active').on(table.isActive),
    idxOrder: uniqueIndex('idx_calculations_order').on(table.orderIndex),
    idxCreatedAt: uniqueIndex('idx_calculations_created_at').on(table.createdAt),
  }),
);

// ============================================================================
// 4. BLOG POSTS TABLE
// ============================================================================

export const blogPosts = pgTable(
  'blog_posts',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    userId: varchar('user_id', { length: 36 }),
    categoryId: varchar('category_id', { length: 36 }),
    title: varchar('title', { length: 255 }).notNull(),
    slug: varchar('slug', { length: 255 }).notNull().unique(),
    excerpt: text('excerpt'),
    content: text('content').notNull(),
    featuredImage: varchar('featured_image', { length: 500 }),
    author: varchar('author', { length: 255 }).default('Admin').notNull(),
    tags: text('tags'),
    seoTitle: varchar('seo_title', { length: 255 }),
    seoDescription: text('seo_description'),
    seoKeywords: text('seo_keywords'),
    metaTitle: varchar('meta_title', { length: 255 }),
    metaDescription: text('meta_description'),
    published: boolean('published').default(false).notNull(),
    publishedAt: timestamp('published_at'),
    viewCount: integer('view_count').default(0).notNull(),
    keywords: text('keywords'),
    badge: varchar('badge', { length: 50 }),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updated_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    deletedAt: timestamp('deleted_at'),
  },
  (table) => ({
    idxUserId: uniqueIndex('idx_blog_user_id').on(table.userId),
    idxCategoryId: uniqueIndex('idx_blog_category_id').on(table.categoryId),
    idxSlug: uniqueIndex('idx_blog_slug').on(table.slug),
    idxPublished: uniqueIndex('idx_blog_published').on(table.published),
    idxPublishedAt: uniqueIndex('idx_blog_published_at').on(table.publishedAt),
    idxCreatedAt: uniqueIndex('idx_blog_created_at').on(table.createdAt),
    idxViewCount: uniqueIndex('idx_blog_view_count').on(table.viewCount),
  }),
);

// ============================================================================
// 5. COMMENTS TABLE
// ============================================================================

export const comments = pgTable(
  'comments',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    blogPostId: varchar('blog_post_id', { length: 36 }).notNull(),
    userId: varchar('user_id', { length: 36 }),
    authorName: varchar('author_name', { length: 255 }).notNull(),
    authorEmail: varchar('author_email', { length: 255 }).notNull(),
    content: text('content').notNull(),
    approved: boolean('approved').default(false).notNull(),
    parentId: varchar('parent_id', { length: 36 }),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updated_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    deletedAt: timestamp('deleted_at'),
  },
  (table) => ({
    idxBlogPostId: uniqueIndex('idx_comments_blog_post_id').on(table.blogPostId),
    idxUserId: uniqueIndex('idx_comments_user_id').on(table.userId),
    idxApproved: uniqueIndex('idx_comments_approved').on(table.approved),
    idxCreatedAt: uniqueIndex('idx_comments_created_at').on(table.createdAt),
    idxParentId: uniqueIndex('idx_comments_parent_id').on(table.parentId),
  }),
);

// ============================================================================
// 6. FEEDBACK TABLE
// ============================================================================

export const feedback = pgTable(
  'feedback',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    fullName: varchar('full_name', { length: 255 }).notNull(),
    category: varchar('category', { length: 50 }).default('genel').notNull(),
    name: varchar('name', { length: 255 }).notNull(),
    email: varchar('email', { length: 255 }).notNull(),
    subject: varchar('subject', { length: 255 }).notNull(),
    message: text('message').notNull(),
    read: boolean('read').default(false).notNull(),
    readAt: timestamp('read_at'),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updated_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => ({
    idxCategory: uniqueIndex('idx_category').on(table.category),
    idxRead: uniqueIndex('idx_read').on(table.read),
    idxCreatedAt: uniqueIndex('idx_created_at').on(table.createdAt),
    idxEmail: uniqueIndex('idx_email').on(table.email),
  }),
);

// ============================================================================
// 7. MEDIA TABLE
// ============================================================================

export const media = pgTable(
  'media',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    filename: varchar('filename', { length: 255 }).notNull(),
    path: varchar('path', { length: 500 }).notNull(),
    url: varchar('url', { length: 500 }).notNull(),
    size: integer('size').notNull(),
    mimetype: varchar('mimetype', { length: 100 }).notNull(),
    altText: varchar('alt_text', { length: 255 }),
    caption: varchar('caption', { length: 255 }),
    uploadedBy: varchar('uploaded_by', { length: 36 }),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updated_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    deletedAt: timestamp('deleted_at'),
  },
  (table) => ({
    idxMimetype: uniqueIndex('idx_mimetype').on(table.mimetype),
    idxUploadedBy: uniqueIndex('idx_uploaded_by').on(table.uploadedBy),
    idxCreatedAt: uniqueIndex('idx_created_at').on(table.createdAt),
  }),
);

// ============================================================================
// 8. TRAFFIC STATS TABLE
// ============================================================================

export const trafficStats = pgTable(
  'traffic_stats',
  {
    id: serial('id').primaryKey(),
    date: timestamp('date').notNull(),
    pageViews: integer('page_views').default(0).notNull(),
    uniqueVisitors: integer('unique_visitors').default(0).notNull(),
    sessions: integer('sessions').default(0).notNull(),
    bounceRate: decimal('bounce_rate', { precision: 5, scale: 2 }),
    avgSessionDuration: integer('avg_session_duration'),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updated_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => ({
    ukDate: uniqueIndex('uk_date').on(table.date),
    idxDate: uniqueIndex('idx_date').on(table.date),
  }),
);

// ============================================================================
// 9. SITE SETTINGS TABLE
// ============================================================================

export const siteSettings = pgTable('site_settings', {
  id: varchar('id', { length: 36 }).primaryKey().default('default'),
  siteName: varchar('site_name', { length: 255 }).default('FinancialCalcPro').notNull(),
  siteSlogan: varchar('site_slogan', { length: 255 }),
  siteDescription: text('site_description'),
  logo: varchar('logo', { length: 500 }),
  favicon: varchar('favicon', { length: 500 }),
  contactEmail: varchar('contact_email', { length: 255 }),
  contactPhone: varchar('contact_phone', { length: 50 }),
  contactAddress: text('contact_address'),
  socialFacebook: varchar('social_facebook', { length: 500 }),
  socialTwitter: varchar('social_twitter', { length: 500 }),
  socialLinkedin: varchar('social_linkedin', { length: 500 }),
  socialInstagram: varchar('social_instagram', { length: 500 }),
  socialYoutube: varchar('social_youtube', { length: 500 }),
  socialTiktok: varchar('social_tiktok', { length: 500 }),
  aboutText: text('about_text'),
  footerText: text('footer_text'),
  metaDescription: text('meta_description'),
  themeSettings: json('theme_settings'),
  uiSettings: json('ui_settings'),
  heroBadgeText: varchar('hero_badge_text', { length: 100 }),
  heroTitle1: varchar('hero_title1', { length: 255 }),
  heroTitle2: varchar('hero_title2', { length: 255 }),
  heroDescription: text('hero_description'),
  googleAnalyticsId: varchar('google_analytics_id', { length: 50 }),
  maintenanceMode: boolean('maintenance_mode').default(false).notNull(),
  createdAt: timestamp('created_at')
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
  updatedAt: timestamp('updated_at')
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});

// ============================================================================
// 10. SEARCH HISTORY TABLE
// ============================================================================

export const searchHistory = pgTable(
  'search_history',
  {
    id: serial('id').primaryKey(),
    query: varchar('query', { length: 255 }).notNull(),
    resultsCount: integer('results_count').default(0).notNull(),
    searchType: varchar('search_type', { length: 50 }).default('general').notNull(),
    userIp: varchar('user_ip', { length: 45 }),
    userSession: varchar('user_session', { length: 255 }),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => ({
    idxQuery: uniqueIndex('idx_query').on(table.query),
    idxSearchType: uniqueIndex('idx_search_type').on(table.searchType),
    idxCreatedAt: uniqueIndex('idx_created_at').on(table.createdAt),
    idxSession: uniqueIndex('idx_session').on(table.userSession),
  }),
);

// ============================================================================
// 11. SESSIONS TABLE
// ============================================================================

export const sessions = pgTable(
  'sessions',
  {
    sessionId: varchar('session_id', { length: 128 }).primaryKey(),
    expires: integer('expires').notNull(),
    data: text('data'),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updated_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => ({
    idxExpires: uniqueIndex('idx_expires').on(table.expires),
  }),
);

// ============================================================================
// RELATIONS
// ============================================================================

// Users Relations
export const usersRelations = relations(users, ({ many }) => ({
  calculations: many(calculations),
  blogPosts: many(blogPosts),
  comments: many(comments),
  media: many(media),
}));

// Categories Relations
export const categoriesRelations = relations(categories, ({ many }) => ({
  calculations: many(calculations),
  blogPosts: many(blogPosts),
}));

// Calculations Relations
export const calculationsRelations = relations(calculations, ({ one, many }) => ({
  category: one(categories, {
    fields: [calculations.categoryId],
    references: [categories.id],
  }),
  user: one(users, {
    fields: [calculations.userId],
    references: [users.id],
  }),
  images: many(calculationImages),
}));

// Blog Posts Relations
export const blogPostsRelations = relations(blogPosts, ({ one, many }) => ({
  user: one(users, {
    fields: [blogPosts.userId],
    references: [users.id],
  }),
  category: one(categories, {
    fields: [blogPosts.categoryId],
    references: [categories.id],
  }),
  comments: many(comments),
}));

// Comments Relations
export const commentsRelations = relations(comments, ({ one }) => ({
  blogPost: one(blogPosts, {
    fields: [comments.blogPostId],
    references: [blogPosts.id],
  }),
  user: one(users, {
    fields: [comments.userId],
    references: [users.id],
  }),
  parent: one(comments, {
    fields: [comments.parentId],
    references: [comments.id],
  }),
}));

// Media Relations
export const mediaRelations = relations(media, ({ one }) => ({
  uploadedBy: one(users, {
    fields: [media.uploadedBy],
    references: [users.id],
  }),
}));

// ============================================================================
// TYPE EXPORTS
// ============================================================================

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type Calculation = typeof calculations.$inferSelect;
export type NewCalculation = typeof calculations.$inferInsert;
export type BlogPost = typeof blogPosts.$inferSelect;
export type NewBlogPost = typeof blogPosts.$inferInsert;
export type Comment = typeof comments.$inferSelect;
export type NewComment = typeof comments.$inferInsert;
export type Feedback = typeof feedback.$inferSelect;
export type NewFeedback = typeof feedback.$inferInsert;
export type Medium = typeof media.$inferSelect;
export type NewMedium = typeof media.$inferInsert;
export type TrafficStat = typeof trafficStats.$inferSelect;
export type NewTrafficStat = typeof trafficStats.$inferInsert;
export type SiteSetting = typeof siteSettings.$inferSelect;
export type NewSiteSetting = typeof siteSettings.$inferInsert;
export type SearchHistoryRecord = typeof searchHistory.$inferSelect;
export type NewSearchHistoryRecord = typeof searchHistory.$inferInsert;
export type Session = typeof sessions.$inferSelect;
export type NewSession = typeof sessions.$inferInsert;

// ============================================================================
// 12. CALCULATION IMAGES TABLE
// ============================================================================

export const calculationImages = pgTable(
  'calculation_images',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    calculationId: varchar('calculation_id', { length: 36 }).notNull(),
    url: varchar('url', { length: 500 }).notNull(),
    altText: varchar('alt_text', { length: 255 }),
    caption: varchar('caption', { length: 255 }),
    orderIndex: integer('order_index').default(0).notNull(),
    isMain: boolean('is_main').default(false).notNull(),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updated_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => ({
    idxCalculationId: uniqueIndex('idx_calculation_images_calculation_id').on(table.calculationId),
    idxOrderIndex: uniqueIndex('idx_calculation_images_order_index').on(table.orderIndex),
    idxCreatedAt: uniqueIndex('idx_calculation_images_created_at').on(table.createdAt),
  }),
);

export type CalculationImage = typeof calculationImages.$inferSelect;
export type NewCalculationImage = typeof calculationImages.$inferInsert;

// ============================================================================
// RELATIONS
// ============================================================================

// Calculation Images Relations
export const calculationImagesRelations = relations(calculationImages, ({ one }) => ({
  calculation: one(calculations, {
    fields: [calculationImages.calculationId],
    references: [calculations.id],
  }),
}));

// ============================================================================
// 13. CALCULATOR RELATED ARTICLES TABLE (Many-to-Many)
// ============================================================================

export const calculatorRelatedArticles = pgTable(
  'calculator_related_articles',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    calculatorId: varchar('calculator_id', { length: 36 }).notNull(),
    blogPostId: varchar('blog_post_id', { length: 36 }).notNull(),
    sortOrder: integer('sort_order').default(0).notNull(),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updated_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => ({
    idxCalculatorId: uniqueIndex('idx_calculator_id').on(table.calculatorId),
    idxBlogPostId: uniqueIndex('idx_blog_post_id').on(table.blogPostId),
    idxSortOrder: uniqueIndex('idx_sort_order').on(table.sortOrder),
  }),
);

export type CalculatorRelatedArticle = typeof calculatorRelatedArticles.$inferSelect;
export type NewCalculatorRelatedArticle = typeof calculatorRelatedArticles.$inferInsert;

// ============================================================================
// RELATIONS
// ============================================================================

// Calculator Related Articles Relations
export const calculatorRelatedArticlesRelations = relations(
  calculatorRelatedArticles,
  ({ one }) => ({
    calculator: one(calculations, {
      fields: [calculatorRelatedArticles.calculatorId],
      references: [calculations.id],
    }),
    blogPost: one(blogPosts, {
      fields: [calculatorRelatedArticles.blogPostId],
      references: [blogPosts.id],
    }),
  }),
);

// ============================================================================
// 14. ACTIVITY LOG TABLE (Audit Trail)
// ============================================================================

export const activityLogs = pgTable(
  'activity_logs',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    userId: varchar('user_id', { length: 36 }),
    username: varchar('username', { length: 255 }),
    action: varchar('action', { length: 50 }).notNull(), // create, update, delete, login, logout, restore
    entityType: varchar('entity_type', { length: 50 }).notNull(), // category, calculation, blog_post, comment, feedback, media, user, settings
    entityId: varchar('entity_id', { length: 36 }),
    entityName: varchar('entity_name', { length: 255 }),
    details: text('details'), // JSON with change details
    ipAddress: varchar('ip_address', { length: 45 }),
    userAgent: text('user_agent'),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => ({
    idxUserId: uniqueIndex('idx_activity_user_id').on(table.userId),
    idxAction: uniqueIndex('idx_activity_action').on(table.action),
    idxEntityType: uniqueIndex('idx_activity_entity_type').on(table.entityType),
    idxEntityId: uniqueIndex('idx_activity_entity_id').on(table.entityId),
    idxCreatedAt: uniqueIndex('idx_activity_created_at').on(table.createdAt),
  }),
);

export type ActivityLog = typeof activityLogs.$inferSelect;
export type NewActivityLog = typeof activityLogs.$inferInsert;

// ============================================================================
// 15. STORIES TABLE (Instagram-like Stories Section)
// ============================================================================

export const stories = pgTable(
  'stories',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    title: varchar('title', { length: 200 }).notNull(),
    description: text('description'),
    imageUrl: varchar('image_url', { length: 500 }).notNull(),
    link: varchar('link', { length: 500 }),
    storyType: varchar('story_type', { length: 50 }).default('custom').notNull(), // 'custom' or 'featured-calculator'
    calculatorId: varchar('calculator_id', { length: 36 }), // Reference to featured calculator
    orderIndex: integer('order_index').default(0).notNull(),
    isActive: boolean('is_active').default(true).notNull(),
    createdAt: timestamp('created_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp('updated_at')
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => ({
    idxStoryType: uniqueIndex('idx_stories_story_type').on(table.storyType),
    idxCalculatorId: uniqueIndex('idx_stories_calculator_id').on(table.calculatorId),
    idxOrderIndex: uniqueIndex('idx_stories_order_index').on(table.orderIndex),
    idxIsActive: uniqueIndex('idx_stories_is_active').on(table.isActive),
    idxCreatedAt: uniqueIndex('idx_stories_created_at').on(table.createdAt),
  }),
);

export type Story = typeof stories.$inferSelect;
export type NewStory = typeof stories.$inferInsert;

// ============================================================================
// RELATIONS
// ============================================================================

// Stories Relations
export const storiesRelations = relations(stories, ({ one }) => ({
  calculator: one(calculations, {
    fields: [stories.calculatorId],
    references: [calculations.id],
  }),
}));
