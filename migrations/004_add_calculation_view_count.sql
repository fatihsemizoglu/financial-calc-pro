-- Migration 004: Add view_count column to calculations table
-- Tracks how many times each calculation has been viewed

ALTER TABLE calculations ADD COLUMN IF NOT EXISTS view_count INTEGER NOT NULL DEFAULT 0;

-- Create index for efficient sorting by view count
CREATE INDEX IF NOT EXISTS idx_calculations_view_count ON calculations(view_count DESC);
