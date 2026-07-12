-- Create page_views table for analytics
CREATE TABLE IF NOT EXISTS page_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_address VARCHAR(45),
  user_agent TEXT,
  path VARCHAR(500),
  referrer VARCHAR(500),
  country VARCHAR(100),
  city VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_page_views_created_at ON page_views(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_page_views_path ON page_views(path);
CREATE INDEX IF NOT EXISTS idx_page_views_ip ON page_views(ip_address);

-- Also ensure traffic_stats has proper columns
ALTER TABLE traffic_stats ADD COLUMN IF NOT EXISTS unique_visitors INTEGER DEFAULT 0;
