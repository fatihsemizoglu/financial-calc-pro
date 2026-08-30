-- 017: Yorumlara hesaplama desteği + puanlama (rating)
-- comments artık blog post VEYA hesaplama hedefli olabilir; rating 1-5.

ALTER TABLE comments ALTER COLUMN blog_post_id DROP NOT NULL;
ALTER TABLE comments ADD COLUMN IF NOT EXISTS calculation_id UUID REFERENCES calculations(id) ON DELETE CASCADE;
ALTER TABLE comments ADD COLUMN IF NOT EXISTS rating SMALLINT;

-- En az bir hedef (blog yazısı veya hesaplama) zorunlu
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'comments_target_check'
  ) THEN
    ALTER TABLE comments ADD CONSTRAINT comments_target_check
      CHECK (blog_post_id IS NOT NULL OR calculation_id IS NOT NULL);
  END IF;
END $$;

-- Rating aralığı
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'comments_rating_check'
  ) THEN
    ALTER TABLE comments ADD CONSTRAINT comments_rating_check
      CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_comments_calculation_id ON comments(calculation_id);
CREATE INDEX IF NOT EXISTS idx_comments_calc_rating ON comments(calculation_id, rating) WHERE approved = true;
