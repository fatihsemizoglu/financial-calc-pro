-- =============================================================================
-- Migration: Add blog_posts category_id and calculator_related_articles table
-- =============================================================================
-- This migration:
-- 1. Adds category_id column to blog_posts table (for proper category relationship)
-- 2. Creates calculator_related_articles table for many-to-many relationship
-- 3. Adds indexes for better query performance
-- =============================================================================

-- Step 1: Add category_id column to blog_posts table if it doesn't exist
-- The table already has category_slug, but we need category_id for proper relations

-- First, check if category_id column exists in blog_posts
SELECT COLUMN_NAME 
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = DATABASE() 
AND TABLE_NAME = 'blog_posts' 
AND COLUMN_NAME = 'category_id';

-- Add category_id column to blog_posts if needed
ALTER TABLE blog_posts 
ADD COLUMN category_id VARCHAR(36) DEFAULT NULL 
AFTER user_id;

-- Add foreign key constraint for category relationship
ALTER TABLE blog_posts 
ADD CONSTRAINT fk_blog_category 
FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL;

-- Add index for faster queries
ALTER TABLE blog_posts 
ADD INDEX idx_blog_category_id (category_id);

-- =============================================================================
-- Step 2: Create calculator_related_articles table
-- =============================================================================

CREATE TABLE IF NOT EXISTS calculator_related_articles (
  id VARCHAR(36) PRIMARY KEY,
  calculator_id VARCHAR(36) NOT NULL,
  blog_post_id VARCHAR(36) NOT NULL,
  sort_order INT DEFAULT 0 NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  -- Foreign keys
  CONSTRAINT fk_calc_article_calc FOREIGN KEY (calculator_id) 
    REFERENCES calculations(id) ON DELETE CASCADE,
  CONSTRAINT fk_calc_article_blog FOREIGN KEY (blog_post_id) 
    REFERENCES blog_posts(id) ON DELETE CASCADE,
  
  -- Unique constraint to prevent duplicate associations
  UNIQUE KEY uk_calc_blog (calculator_id, blog_post_id),
  
  -- Indexes for faster queries
  INDEX idx_calculator_id (calculator_id),
  INDEX idx_blog_post_id (blog_post_id),
  INDEX idx_sort_order (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- Step 3: Update existing blog posts to link category_id based on category_slug
-- =============================================================================

-- This updates existing blog posts to set their category_id based on matching category_slug
UPDATE blog_posts bp
JOIN categories c ON bp.category_slug = c.slug
SET bp.category_id = c.id
WHERE bp.category_id IS NULL AND bp.category_slug IS NOT NULL;

-- =============================================================================
-- Step 4: Add sample data for testing (optional)
-- =============================================================================

-- Insert sample related articles for existing calculators (uncomment if needed)
-- You'll need to adjust the IDs based on your actual data

-- Example: Link kıdem tazminatı calculator to relevant blog posts
-- INSERT INTO calculator_related_articles (id, calculator_id, blog_post_id, sort_order)
-- SELECT UUID(), c.id, bp.id, 0
-- FROM calculations c
-- JOIN blog_posts bp ON bp.category_id = c.category_id
-- WHERE c.slug = 'kidem-tazminati-hesaplama'
-- AND NOT EXISTS (
--   SELECT 1 FROM calculator_related_articles 
--   WHERE calculator_id = c.id AND blog_post_id = bp.id
-- );

-- =============================================================================
-- Verification queries
-- =============================================================================

-- Check blog_posts table structure
-- SHOW COLUMNS FROM blog_posts LIKE 'category_id';

-- Check calculator_related_articles table
-- SHOW CREATE TABLE calculator_related_articles;

-- List all related articles for a calculator
-- SELECT c.title as calculator_title, bp.title as article_title, cra.sort_order
-- FROM calculator_related_articles cra
-- JOIN calculations c ON cra.calculator_id = c.id
-- JOIN blog_posts bp ON cra.blog_post_id = bp.id
-- ORDER BY c.title, cra.sort_order;
