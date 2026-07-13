-- Create newsletter table in Supabase
CREATE TABLE IF NOT EXISTS newsletter (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  active BOOLEAN DEFAULT true,
  unsubscribed_at TIMESTAMPTZ,
  source TEXT,
  tags TEXT[],
  unsubscribe_token UUID DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_newsletter_email ON newsletter(email);
CREATE INDEX IF NOT EXISTS idx_newsletter_active ON newsletter(active) WHERE active = true;

-- Enable RLS
ALTER TABLE newsletter ENABLE ROW LEVEL SECURITY;

-- Create policy for public read/write (for subscribe endpoint)
CREATE POLICY "Allow public subscribe"
  ON newsletter
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Create policy for public read (checking if email exists)
CREATE POLICY "Allow public read"
  ON newsletter
  FOR SELECT
  TO anon
  USING (true);

-- Create policy for public update (unsubscribe)
CREATE POLICY "Allow public update"
  ON newsletter
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

-- Create policy for authenticated users (admin)
CREATE POLICY "Allow authenticated full access"
  ON newsletter
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);