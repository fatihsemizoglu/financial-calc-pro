-- Update existing feedback records to have proper default values
-- This ensures old messages show up correctly in the admin panel

-- Set default category for NULL/empty values
UPDATE feedback SET category = 'genel' WHERE category IS NULL OR category = '';

-- Set default source for NULL/empty values  
-- Old messages were likely from the contact form
UPDATE feedback SET source = 'iletisim' WHERE source IS NULL OR source = '';
