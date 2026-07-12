-- Add source column to feedback table
ALTER TABLE feedback ADD COLUMN IF NOT EXISTS source VARCHAR(50);

-- Set default source for existing records
UPDATE feedback SET source = 'iletisim' WHERE source IS NULL;
