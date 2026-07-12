-- Add badge column to calculations table
ALTER TABLE calculations ADD COLUMN IF NOT EXISTS badge VARCHAR(20) DEFAULT NULL;

-- Add badge column to blog_posts table  
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS badge VARCHAR(20) DEFAULT NULL;

-- Add index for badge filtering
CREATE INDEX IF NOT EXISTS idx_calculations_badge ON calculations(badge);
CREATE INDEX IF NOT EXISTS idx_blog_posts_badge ON blog_posts(badge);
