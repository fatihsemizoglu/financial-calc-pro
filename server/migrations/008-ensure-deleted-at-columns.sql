-- Ensure deleted_at columns exist for soft-delete functionality
ALTER TABLE categories ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP;
ALTER TABLE calculations ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP;
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP;

-- Add indexes for better query performance on deleted items
CREATE INDEX IF NOT EXISTS idx_categories_deleted ON categories(deleted_at) WHERE deleted_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_calculations_deleted ON calculations(deleted_at) WHERE deleted_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_blog_posts_deleted ON blog_posts(deleted_at) WHERE deleted_at IS NOT NULL;
