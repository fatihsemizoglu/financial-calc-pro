-- Migration: Add performance indexes (PostgreSQL)
-- Date: 2026-01-20 (rewritten for PostgreSQL)
-- Purpose: Optimize query performance for common operations

-- Categories table indexes
CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories (slug);
CREATE INDEX IF NOT EXISTS idx_categories_order ON categories ("order");
CREATE INDEX IF NOT EXISTS idx_categories_deleted_at ON categories (deleted_at) WHERE deleted_at IS NULL;

-- Calculations table indexes
CREATE INDEX IF NOT EXISTS idx_calculations_slug ON calculations (slug);
CREATE INDEX IF NOT EXISTS idx_calculations_category_id ON calculations (category_id);
CREATE INDEX IF NOT EXISTS idx_calculations_featured ON calculations (featured) WHERE featured = true;
CREATE INDEX IF NOT EXISTS idx_calculations_order ON calculations ("order");
CREATE INDEX IF NOT EXISTS idx_calculations_deleted_at ON calculations (deleted_at) WHERE deleted_at IS NULL;

-- Blog posts table indexes
CREATE INDEX IF NOT EXISTS idx_blog_posts_slug ON blog_posts (slug);
CREATE INDEX IF NOT EXISTS idx_blog_posts_published ON blog_posts (published) WHERE published = true;
CREATE INDEX IF NOT EXISTS idx_blog_posts_published_created ON blog_posts (published, created_at);
CREATE INDEX IF NOT EXISTS idx_blog_posts_category_slug ON blog_posts (category_slug);
CREATE INDEX IF NOT EXISTS idx_blog_posts_deleted_at ON blog_posts (deleted_at) WHERE deleted_at IS NULL;

-- Comments table indexes
CREATE INDEX IF NOT EXISTS idx_comments_blog_post_approved ON comments (blog_post_id, approved);
CREATE INDEX IF NOT EXISTS idx_comments_blog_post_id ON comments (blog_post_id);

-- Feedback table indexes
CREATE INDEX IF NOT EXISTS idx_feedback_read ON feedback ("read") WHERE "read" = false;

-- Traffic stats indexes
CREATE INDEX IF NOT EXISTS idx_traffic_stats_date ON traffic_stats (date);

-- Media table indexes
CREATE INDEX IF NOT EXISTS idx_media_created ON media (created_at);

-- Users table indexes
CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);
CREATE INDEX IF NOT EXISTS idx_users_is_active ON users (is_active) WHERE is_active = true;

-- Calculator related articles indexes
CREATE INDEX IF NOT EXISTS idx_cra_calculator_id ON calculator_related_articles (calculator_id);
CREATE INDEX IF NOT EXISTS idx_cra_blog_post_id ON calculator_related_articles (blog_post_id);
