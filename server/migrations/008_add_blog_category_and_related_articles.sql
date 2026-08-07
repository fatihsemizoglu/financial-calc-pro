-- =============================================================================
-- Migration: Add blog_posts category_id and calculator_related_articles table (PostgreSQL)
-- =============================================================================

-- Step 1: Add category_id column to blog_posts table if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'blog_posts' AND column_name = 'category_id'
  ) THEN
    ALTER TABLE blog_posts ADD COLUMN category_id VARCHAR(36) DEFAULT NULL;
  END IF;
END $$;

-- Add foreign key constraint (only if not exists)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'fk_blog_category' AND table_name = 'blog_posts'
  ) THEN
    ALTER TABLE blog_posts 
    ADD CONSTRAINT fk_blog_category 
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_blog_category_id ON blog_posts (category_id);

-- =============================================================================
-- Step 2: Create calculator_related_articles table
-- =============================================================================

CREATE TABLE IF NOT EXISTS calculator_related_articles (
  id VARCHAR(36) PRIMARY KEY,
  calculator_id VARCHAR(36) NOT NULL,
  blog_post_id VARCHAR(36) NOT NULL,
  sort_order INT DEFAULT 0 NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Foreign keys
  CONSTRAINT fk_calc_article_calc FOREIGN KEY (calculator_id) 
    REFERENCES calculations(id) ON DELETE CASCADE,
  CONSTRAINT fk_calc_article_blog FOREIGN KEY (blog_post_id) 
    REFERENCES blog_posts(id) ON DELETE CASCADE,
  
  -- Unique constraint to prevent duplicate associations
  CONSTRAINT uk_calc_blog UNIQUE (calculator_id, blog_post_id)
);

-- Indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_calculator_id ON calculator_related_articles (calculator_id);
CREATE INDEX IF NOT EXISTS idx_blog_post_id ON calculator_related_articles (blog_post_id);
CREATE INDEX IF NOT EXISTS idx_sort_order ON calculator_related_articles (sort_order);

-- =============================================================================
-- Step 3: Update existing blog posts to link category_id based on category_slug
-- =============================================================================

UPDATE blog_posts bp
SET category_id = c.id
FROM categories c
WHERE bp.category_slug = c.slug
  AND bp.category_id IS NULL
  AND bp.category_slug IS NOT NULL;
