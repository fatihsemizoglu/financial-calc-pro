-- Migration: Add calculationType and customHtml columns to calculations table
-- Run this SQL to update the database schema

-- Add calculation_type column (default to 'standard' for existing records)
ALTER TABLE calculations ADD COLUMN calculation_type VARCHAR(50) DEFAULT 'standard';

-- Add custom_html column
ALTER TABLE calculations ADD COLUMN custom_html TEXT;

-- Update existing records to have calculation_type = 'standard'
UPDATE calculations SET calculation_type = 'standard' WHERE calculation_type IS NULL;

-- Verify the changes
SELECT id, title, calculation_type, custom_html FROM calculations LIMIT 5;
