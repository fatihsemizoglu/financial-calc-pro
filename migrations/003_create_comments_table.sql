-- Comments tablosu oluştur
CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  blog_post_id UUID NOT NULL REFERENCES blog_posts(id) ON DELETE CASCADE,
  author_name VARCHAR(255) NOT NULL,
  author_email VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  approved BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index'ler
CREATE INDEX IF NOT EXISTS idx_comments_blog_post_id ON comments(blog_post_id);
CREATE INDEX IF NOT EXISTS idx_comments_approved ON comments(approved, created_at DESC);

-- RLS politikaları
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Herkes onaylanmış yorumları görebilir
CREATE POLICY "Anyone can view approved comments" ON comments
  FOR SELECT
  USING (approved = true);

-- Herkes yorum oluşturabilir
CREATE POLICY "Anyone can create comments" ON comments
  FOR INSERT
  WITH CHECK (true);

-- Admin tüm yorumları görebilir
CREATE POLICY "Admin can view all comments" ON comments
  FOR ALL
  USING (true);
