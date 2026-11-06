-- ============================================================================
-- Team Members Schema — Ekibimiz Bölümü & Yönetimi
-- Table: team_members
-- ============================================================================

BEGIN;

CREATE TABLE IF NOT EXISTS team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(150) NOT NULL,
  title VARCHAR(150) NOT NULL,
  bio TEXT,
  specialties TEXT[] NOT NULL DEFAULT '{}',
  photo_url TEXT,
  whatsapp VARCHAR(50),
  social_links JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order INT NOT NULL DEFAULT 100,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_team_members_active_sort
  ON team_members(is_active, sort_order ASC, created_at ASC);

CREATE OR REPLACE FUNCTION public.set_team_members_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_team_members_updated_at') THEN
    CREATE TRIGGER trg_team_members_updated_at
      BEFORE UPDATE ON team_members
      FOR EACH ROW EXECUTE FUNCTION public.set_team_members_updated_at();
  END IF;
END $$;

ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read active team_members" ON team_members;
CREATE POLICY "Public can read active team_members"
  ON team_members FOR SELECT TO anon, authenticated
  USING (is_active = true);

DROP POLICY IF EXISTS "Service role manages team_members" ON team_members;
CREATE POLICY "Service role manages team_members"
  ON team_members FOR ALL TO service_role USING (true) WITH CHECK (true);

GRANT SELECT ON team_members TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON team_members TO service_role;

INSERT INTO team_members (name, title, bio, specialties, photo_url, whatsapp, social_links, sort_order, is_active)
SELECT v.name, v.title, v.bio, v.specialties, v.photo_url, v.whatsapp, v.social_links::jsonb, v.sort_order, v.is_active
FROM (VALUES
  (
    'Fatih Semizoğlu',
    'Kurucu & Baş Finansal Analist',
    '10 yılı aşkın finans, vergi mevzuatı ve yazılım mimarisi tecrübesiyle FinancialCalcPro''nun kurucusu. Karmaşık vergi algoritmaları ve finansal modelleme üzerine odaklanmaktadır.',
    ARRAY['Vergi Hukuku', 'Finansal Modelleme', 'Yatırım Analizi', 'Sistem Mimarisi'],
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    '+905550000001',
    '{"linkedin": "https://linkedin.com", "twitter": "https://x.com", "github": "https://github.com", "email": "fatih@financialcalcpro.com"}',
    1,
    true
  ),
  (
    'Ahmet Yılmaz',
    'Kıdemli Muhasebe & SGK Uzmanı (SMMM)',
    'Bordro, kıdem/ihbar tazminatları, asgari işçilik ve SGK teşvikleri konusunda uzman serbest muhasebeci mali müşavir.',
    ARRAY['Bordro & Maaş', 'SGK Mevzuatı', 'Kıdem & İhbar', 'İş Hukuku'],
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    '+905550000002',
    '{"linkedin": "https://linkedin.com", "email": "ahmet@financialcalcpro.com"}',
    2,
    true
  ),
  (
    'Zeynep Kaya',
    'Bankacılık & Kredi Danışmanı',
    'Konut, ticari ve taşıt kredileri ile bileşik faiz amortisman tabloları konusunda uzman bankacılık geçmişli analist.',
    ARRAY['Konut Kredisi', 'Bileşik Faiz', 'Mevduat Getirisi', 'Nakit Akışı'],
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
    '+905550000003',
    '{"linkedin": "https://linkedin.com", "twitter": "https://x.com", "email": "zeynep@financialcalcpro.com"}',
    3,
    true
  ),
  (
    'Mehmet Demir',
    'Yazılım Mühendisi & Veri Analisti',
    'TCMB EVDS ve TÜİK makroekonomik verilerinin anlık entegrasyonu, endeks algoritmaları ve veri görselleştirme uzmanı.',
    ARRAY['TCMB EVDS Entegrasyonu', 'Enflasyon Endeksleri', 'Veri Analitiği', 'API Mimarisi'],
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    '+905550000004',
    '{"linkedin": "https://linkedin.com", "github": "https://github.com", "email": "mehmet@financialcalcpro.com"}',
    4,
    true
  )
) AS v(name, title, bio, specialties, photo_url, whatsapp, social_links, sort_order, is_active)
WHERE NOT EXISTS (SELECT 1 FROM team_members);

COMMIT;

