-- Add phone column to feedback table for consultancy form
ALTER TABLE feedback ADD COLUMN IF NOT EXISTS phone VARCHAR(50);

-- Make email optional (allow empty)
ALTER TABLE feedback ALTER COLUMN email DROP NOT NULL;

-- Optional: index phone lookups
CREATE INDEX IF NOT EXISTS idx_feedback_phone ON feedback (phone);
