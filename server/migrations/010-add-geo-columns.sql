-- Add additional geo columns to page_views table for MaxMind GeoIP
ALTER TABLE page_views ADD COLUMN IF NOT EXISTS region VARCHAR(100);
ALTER TABLE page_views ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION;
ALTER TABLE page_views ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;

-- Create index on country for faster location queries
CREATE INDEX IF NOT EXISTS idx_page_views_country ON page_views(country);
CREATE INDEX IF NOT EXISTS idx_page_views_city ON page_views(city);
