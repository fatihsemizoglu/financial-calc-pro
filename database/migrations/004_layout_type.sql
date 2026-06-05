-- Add layoutType column to calculations table for dynamic card sizing
-- Layout types: 'full-width', 'sidebar-right', 'sidebar-left'

ALTER TABLE calculations ADD COLUMN layout_type VARCHAR(50) NULL DEFAULT 'sidebar-right';

-- Set default value for existing records
UPDATE calculations SET layout_type = 'sidebar-right' WHERE layout_type IS NULL;

-- Add index for better query performance
CREATE INDEX idx_calculations_layout_type ON calculations(layout_type);
