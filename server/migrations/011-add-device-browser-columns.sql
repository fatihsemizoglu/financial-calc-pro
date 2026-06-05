-- Add device and browser tracking columns
ALTER TABLE page_views ADD COLUMN IF NOT EXISTS device_type VARCHAR(50);
ALTER TABLE page_views ADD COLUMN IF NOT EXISTS browser VARCHAR(50);
ALTER TABLE page_views ADD COLUMN IF NOT EXISTS os VARCHAR(50);
ALTER TABLE page_views ADD COLUMN IF NOT EXISTS search_term VARCHAR(200);

-- Create indexes for device, browser,search queries
CREATE INDEX IF NOT EXISTS idx_page_views_device ON page_views(device_type);
CREATE INDEX IF NOT EXISTS idx_page_views_browser ON page_views(browser);
CREATE INDEX IF NOT EXISTS idx_page_views_search ON page_views(search_term) WHERE search_term IS NOT NULL;
