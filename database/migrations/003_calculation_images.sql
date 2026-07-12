-- ============================================================================
-- Migration: Add Calculation Images Table
-- ============================================================================

-- Add mainImage column to calculations table
ALTER TABLE calculations ADD COLUMN main_image VARCHAR(500) NULL;

-- Create calculation_images table
CREATE TABLE IF NOT EXISTS calculation_images (
    id VARCHAR(36) PRIMARY KEY,
    calculation_id VARCHAR(36) NOT NULL,
    url VARCHAR(500) NOT NULL,
    alt_text VARCHAR(255),
    caption VARCHAR(255),
    order_index INT DEFAULT 0 NOT NULL,
    is_main BOOLEAN DEFAULT FALSE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL,
    INDEX idx_calculation_id (calculation_id),
    INDEX idx_order (order_index),
    INDEX idx_created_at (created_at)
);

-- ============================================================================
-- Rollback Script
-- ============================================================================

-- Drop calculation_images table
DROP TABLE IF EXISTS calculation_images;

-- Remove main_image column from calculations
ALTER TABLE calculations DROP COLUMN main_image;
