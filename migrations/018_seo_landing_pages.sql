-- 018: Programmatik SEO landing sayfaları
-- Örn. "100.000 TL Kredi 36 Ay Taksit Hesaplama" — hesaplayıcı + varsayılan
-- girdiler + SEO metni + FAQ ile hazır sayfalar. /hesapla/:slug üzerinden
-- servis edilir, sitemap'e dahildir.

CREATE TABLE IF NOT EXISTS seo_landing_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  meta_title TEXT,
  meta_description TEXT,
  intro TEXT,
  calculation_id UUID NOT NULL REFERENCES calculations(id) ON DELETE CASCADE,
  default_inputs JSONB NOT NULL DEFAULT '{}'::jsonb,
  faq JSONB,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_seo_landing_active ON seo_landing_pages(is_active, updated_at DESC);

ALTER TABLE seo_landing_pages ENABLE ROW LEVEL SECURITY;

-- Herkes aktif landing sayfalarını görebilir (public okuma)
DROP POLICY IF EXISTS "Anyone can view active landing pages" ON seo_landing_pages;
CREATE POLICY "Anyone can view active landing pages"
  ON seo_landing_pages FOR SELECT
  USING (is_active = true);

-- Yönetim service-role üzerinden yapılır (script/admin backend)
