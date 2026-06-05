-- Migration: Add fulltext search indexes
-- Date: 2026-01-20
-- Purpose: Enable high-performance fulltext search on calculations and blog posts

-- Add fulltext index on calculations table (title, description, keywords)
-- First check if index exists
SET @exist := (SELECT COUNT(*) FROM information_schema.statistics 
               WHERE table_schema = DATABASE() 
               AND table_name = 'calculations' 
               AND index_name = 'idx_ft_calculations');

SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE calculations ADD FULLTEXT INDEX idx_ft_calculations (title, description, keywords)',
    'SELECT "Index idx_ft_calculations already exists"');

PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add fulltext index on blog_posts table (title, excerpt, content)
SET @exist := (SELECT COUNT(*) FROM information_schema.statistics 
               WHERE table_schema = DATABASE() 
               AND table_name = 'blog_posts' 
               AND index_name = 'idx_ft_blog_posts');

SET @sqlstmt := IF(@exist = 0, 
    'ALTER TABLE blog_posts ADD FULLTEXT INDEX idx_ft_blog_posts (title, excerpt, content)',
    'SELECT "Index idx_ft_blog_posts already exists"');

PREPARE stmt FROM @sqlstmt;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Note: FULLTEXT indexes require InnoDB (MySQL 5.6+) or MyISAM engine
-- Query usage: 
-- SELECT * FROM calculations WHERE MATCH(title, description, keywords) AGAINST('arama terimi' IN BOOLEAN MODE);
-- SELECT * FROM blog_posts WHERE MATCH(title, excerpt, content) AGAINST('arama terimi' IN BOOLEAN MODE);
