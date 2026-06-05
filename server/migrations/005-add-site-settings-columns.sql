-- Add missing columns to site_settings table
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS working_hours VARCHAR(100);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS site_language VARCHAR(10) DEFAULT 'tr';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS site_timezone VARCHAR(50) DEFAULT 'Europe/Istanbul';
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS map_url VARCHAR(500);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS seo TEXT;
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS time_format VARCHAR(20);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS currency VARCHAR(10);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS region VARCHAR(10);
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS date_format VARCHAR(20);
