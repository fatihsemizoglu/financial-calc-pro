-- Migration: Add performance indexes
-- Date: 2026-01-20
-- Purpose: Optimize query performance for common operations

DELIMITER //

-- Helper procedure to create index if not exists
DROP PROCEDURE IF EXISTS create_index_if_not_exists//
CREATE PROCEDURE create_index_if_not_exists(
    IN p_table VARCHAR(64),
    IN p_index VARCHAR(64),
    IN p_columns VARCHAR(256)
)
BEGIN
    DECLARE index_exists INT DEFAULT 0;
    
    SELECT COUNT(*) INTO index_exists
    FROM information_schema.statistics
    WHERE table_schema = DATABASE()
    AND table_name = p_table
    AND index_name = p_index;
    
    IF index_exists = 0 THEN
        SET @sql = CONCAT('CREATE INDEX ', p_index, ' ON ', p_table, '(', p_columns, ')');
        PREPARE stmt FROM @sql;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
    END IF;
END//

DELIMITER ;

-- Categories table indexes
CALL create_index_if_not_exists('categories', 'idx_categories_slug', 'slug');
CALL create_index_if_not_exists('categories', 'idx_categories_order', '`order`');

-- Calculations table indexes (based on actual schema)
CALL create_index_if_not_exists('calculations', 'idx_calculations_category_id', 'category_id');
CALL create_index_if_not_exists('calculations', 'idx_calculations_featured', 'featured');
CALL create_index_if_not_exists('calculations', 'idx_calculations_order', '`order`');

-- Blog posts table indexes  
CALL create_index_if_not_exists('blog_posts', 'idx_blog_posts_published', 'published');
CALL create_index_if_not_exists('blog_posts', 'idx_blog_posts_published_created', 'published, created_at');
CALL create_index_if_not_exists('blog_posts', 'idx_blog_posts_category', 'category(191)');
CALL create_index_if_not_exists('blog_posts', 'idx_blog_posts_category_slug', 'category_slug');

-- Comments table indexes
CALL create_index_if_not_exists('comments', 'idx_comments_blog_post_approved', 'blog_post_id, approved');

-- Feedback table indexes
CALL create_index_if_not_exists('feedback', 'idx_feedback_read', '`read`');
CALL create_index_if_not_exists('feedback', 'idx_feedback_category', 'category(191)');

-- Traffic stats indexes
CALL create_index_if_not_exists('traffic_stats', 'idx_traffic_stats_date', 'date');

-- Media table indexes
CALL create_index_if_not_exists('media', 'idx_media_created', 'created_at');

-- Users table indexes (based on actual schema)
CALL create_index_if_not_exists('users', 'idx_users_is_active', 'is_active');
CALL create_index_if_not_exists('users', 'idx_users_role', 'role');

-- Cleanup
DROP PROCEDURE IF EXISTS create_index_if_not_exists;
