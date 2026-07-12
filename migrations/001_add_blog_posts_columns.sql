-- Blog posts tablosuna eksik sütunları ekle
-- Bu migration, blog_posts tablosunda eksik olan sütunları ekler

-- view_count sütunu (opsiyonel - zaten varsa hata vermez)
ALTER TABLE blog_posts 
  ADD COLUMN IF NOT EXISTS view_count INTEGER DEFAULT 0;

-- scheduled_at sütunu (içerik planlama için)
ALTER TABLE blog_posts 
  ADD COLUMN IF NOT EXISTS scheduled_at TIMESTAMP WITH TIME ZONE;

-- badge sütunu (rozet: new, popular, editor_pick)
ALTER TABLE blog_posts 
  ADD COLUMN IF NOT EXISTS badge VARCHAR(50);

-- category_slug sütunu
ALTER TABLE blog_posts 
  ADD COLUMN IF NOT EXISTS category_slug VARCHAR(255);

-- SEO alanları
ALTER TABLE blog_posts 
  ADD COLUMN IF NOT EXISTS seo_title VARCHAR(255),
  ADD COLUMN IF NOT EXISTS seo_description TEXT,
  ADD COLUMN IF NOT EXISTS seo_keywords VARCHAR(500);

-- Meta alanları
ALTER TABLE blog_posts 
  ADD COLUMN IF NOT EXISTS meta_title VARCHAR(255),
  ADD COLUMN IF NOT EXISTS meta_description TEXT;

-- featured_image (image_url yerine)
ALTER TABLE blog_posts 
  ADD COLUMN IF NOT EXISTS featured_image VARCHAR(500);

-- deleted_at (soft delete için)
ALTER TABLE blog_posts 
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

-- category sütunu
ALTER TABLE blog_posts 
  ADD COLUMN IF NOT EXISTS category VARCHAR(255);

-- keywords sütunu
ALTER TABLE blog_posts 
  ADD COLUMN IF NOT EXISTS keywords VARCHAR(500);

-- Index'ler (performans için)
CREATE INDEX IF NOT EXISTS idx_blog_posts_slug ON blog_posts(slug);
CREATE INDEX IF NOT EXISTS idx_blog_posts_published ON blog_posts(published);
CREATE INDEX IF NOT EXISTS idx_blog_posts_deleted ON blog_posts(deleted_at);
CREATE INDEX IF NOT EXISTS idx_blog_posts_scheduled ON blog_posts(scheduled_at) WHERE scheduled_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_blog_posts_category ON blog_posts(category);
CREATE INDEX IF NOT EXISTS idx_blog_posts_badge ON blog_posts(badge);
