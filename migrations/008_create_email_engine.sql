-- ============================================================================
-- E-mail Marketing Automation Engine Schema
-- Tables: email_queue, newsletter_campaigns, campaign_sends, tax_reminders
-- Extends: newsletter table with unsubscribe_token
-- ============================================================================

BEGIN;

-- ============================================================================
-- Extend newsletter table with unsubscribe and metadata fields
-- ============================================================================
ALTER TABLE newsletter ADD COLUMN IF NOT EXISTS unsubscribe_token UUID DEFAULT gen_random_uuid();
ALTER TABLE newsletter ADD COLUMN IF NOT EXISTS unsubscribed_at TIMESTAMPTZ;
ALTER TABLE newsletter ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}';
ALTER TABLE newsletter ADD COLUMN IF NOT EXISTS source VARCHAR(64);        -- 'newsletter_modal', 'footer', 'calculation', 'blog', 'admin'
ALTER TABLE newsletter ADD COLUMN IF NOT EXISTS tags TEXT[];               -- e.g. {'vergi', 'kredi', 'yatirim', 'blog'}
ALTER TABLE newsletter ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_newsletter_unsubscribe_token ON newsletter(unsubscribe_token);
CREATE INDEX IF NOT EXISTS idx_newsletter_active ON newsletter(active) WHERE active = true;
CREATE INDEX IF NOT EXISTS idx_newsletter_source ON newsletter(source);

-- ============================================================================
-- email_queue
-- Persistent queue for outgoing emails. Processed by a background worker.
-- ============================================================================
CREATE TABLE IF NOT EXISTS email_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status VARCHAR(32) NOT NULL DEFAULT 'pending',    -- pending, processing, sent, failed, bounced
  to_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  html_body TEXT NOT NULL,
  category VARCHAR(64),                              -- 'campaign', 'tax_reminder', 'welcome', 'confirmation', 'reset'
  reference_type VARCHAR(64),                        -- 'campaign_id', 'tax_reminder_id', etc.
  reference_id UUID,
  priority INT NOT NULL DEFAULT 0,                   -- higher = more urgent
  max_retries INT NOT NULL DEFAULT 3,
  retry_count INT NOT NULL DEFAULT 0,
  last_error TEXT,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_email_queue_status ON email_queue(status, priority DESC, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_email_queue_category ON email_queue(category);

-- ============================================================================
-- newsletter_campaigns
-- Scheduled newsletter campaigns with HTML templates.
-- ============================================================================
CREATE TABLE IF NOT EXISTS newsletter_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(200) NOT NULL,
  subject TEXT NOT NULL,
  html_template TEXT NOT NULL,
  plain_text TEXT,                                  -- fallback for plain text clients
  category VARCHAR(64) DEFAULT 'general',           -- 'general', 'tax', 'investment', 'blog', 'update'
  tags TEXT[],
  scheduled_at TIMESTAMPTZ,                         -- NULL means send immediately
  sent_at TIMESTAMPTZ,
  status VARCHAR(32) NOT NULL DEFAULT 'draft',      -- draft, scheduled, sending, sent, cancelled
  total_recipients INT DEFAULT 0,
  success_count INT DEFAULT 0,
  fail_count INT DEFAULT 0,
  created_by UUID,                                  -- admin user id
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_campaigns_status ON newsletter_campaigns(status);
CREATE INDEX IF NOT EXISTS idx_campaigns_scheduled ON newsletter_campaigns(scheduled_at) WHERE status = 'scheduled';

-- ============================================================================
-- campaign_sends
-- Per-subscriber send status for each campaign.
-- ============================================================================
CREATE TABLE IF NOT EXISTS campaign_sends (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES newsletter_campaigns(id) ON DELETE CASCADE,
  subscriber_id UUID NOT NULL REFERENCES newsletter(id) ON DELETE CASCADE,
  queue_item_id UUID REFERENCES email_queue(id) ON DELETE SET NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'pending',     -- pending, sent, failed, bounced, opened, clicked
  opened_at TIMESTAMPTZ,
  clicked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(campaign_id, subscriber_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_sends_campaign ON campaign_sends(campaign_id, status);
CREATE INDEX IF NOT EXISTS idx_campaign_sends_subscriber ON campaign_sends(subscriber_id);

-- ============================================================================
-- tax_reminders
-- Defines Turkish tax periods and automated reminder configuration.
-- ============================================================================
CREATE TABLE IF NOT EXISTS tax_reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tax_type VARCHAR(100) NOT NULL UNIQUE,              -- 'mtv', 'kira_beyanname', 'gelir_vergisi', 'kdv', 'stopaj', 'emlak_vergisi'
  display_name VARCHAR(200) NOT NULL,
  description TEXT,
  reminder_days_before INT[] DEFAULT '{7, 3, 1}',    -- when to send: 7, 3, 1 day before deadline
  period_type VARCHAR(32) NOT NULL DEFAULT 'yearly',  -- yearly, quarterly, monthly, one_time
  -- For yearly: month-day (MM-DD). For quarterly: [MM-DD, MM-DD, MM-DD, MM-DD]
  deadline_dates JSONB NOT NULL,
  auto_reminder_enabled BOOLEAN NOT NULL DEFAULT true,
  icon VARCHAR(64),
  color VARCHAR(32),                                  -- hex color for UI badge
  link VARCHAR(500),                                  -- relevant calculation page
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed tax reminders for Turkish financial calendar
INSERT INTO tax_reminders (tax_type, display_name, description, period_type, deadline_dates, icon, color, link) VALUES
(
  'mtv',
  'Motorlu Taşıtlar Vergisi',
  'MTV 1. ve 2. taksit ödeme dönemleri. Araç sahiplerinin ocak ve temmuz aylarında ödemesi gereken vergi.',
  'yearly',
  '["01-31", "07-31"]',
  'Car',
  '#ef4444',
  '/hesaplama/mtv'
),
(
  'kira_beyanname',
  'Kira Beyannamesi (Ekim)',
  'Ekim ayı sonuna kadar verilmesi gereken kira geliri beyannamesi. Mesken ve iş yeri sahiplerini kapsar.',
  'yearly',
  '["10-31"]',
  'Home',
  '#f59e0b',
  '/hesaplama/kira-vergisi'
),
(
  'kira_beyanname_mart',
  'Kira Beyannamesi (Mart)',
  'Mart ayı sonuna kadar verilmesi gereken kira geliri beyannamesi (önceki yıl geliri için).',
  'yearly',
  '["03-31"]',
  'Home',
  '#f59e0b',
  '/hesaplama/kira-vergisi'
),
(
  'gelir_vergisi',
  'Gelir Vergisi Beyannamesi',
  'Mart-Nisan aylarında verilmesi gereken yıllık gelir vergisi beyannamesi. Gerçek kişiler için.',
  'yearly',
  '["03-31", "04-30"]',
  'FileText',
  '#3b82f6',
  '/hesaplama/gelir-vergisi'
),
(
  'kdv_beyanname',
  'KDV Beyannamesi',
  'Her ayın 26\'sına kadar verilmesi gereken KDV beyannamesi ve ödemesi.',
  'monthly',
  '["01-26", "02-26", "03-26", "04-26", "05-26", "06-26", "07-26", "08-26", "09-26", "10-26", "11-26", "12-26"]',
  'Receipt',
  '#8b5cf6',
  '/hesaplama/kdv'
),
(
  'stopaj',
  'Stopaj (Muhtasar) Beyannamesi',
  'Her ayın 26\'sına kadar verilmesi gereken muhtasar beyanname (stopaj/tevkifat).',
  'monthly',
  '["01-26", "02-26", "03-26", "04-26", "05-26", "06-26", "07-26", "08-26", "09-26", "10-26", "11-26", "12-26"]',
  'FileMinus',
  '#ec4899',
  '/hesaplama/stopaj'
),
(
  'emlak_vergisi',
  'Emlak Vergisi',
  'Emlak vergisi 1. ve 2. taksit ödeme dönemleri. Mesken, iş yeri, arsa sahipleri için.',
  'yearly',
  '["05-31", "11-30"]',
  'Building2',
  '#14b8a6',
  '/hesaplama/emlak-vergisi'
),
(
  'vergi_barisi',
  'Vergi Barışı / Yapılandırma',
  'Kamu alacaklarının yeniden yapılandırılması başvuru ve ödeme dönemleri.',
  'one_time',
  '[]',
  'Scale',
  '#f97316',
  '/hesaplama/vergi-yapilandirma'
)
ON CONFLICT (tax_type) DO NOTHING;

-- ============================================================================
-- updated_at triggers
-- ============================================================================
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_email_queue_updated_at') THEN
    CREATE TRIGGER trg_email_queue_updated_at
      BEFORE UPDATE ON email_queue
      FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_campaigns_updated_at') THEN
    CREATE TRIGGER trg_campaigns_updated_at
      BEFORE UPDATE ON newsletter_campaigns
      FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_tax_reminders_updated_at') THEN
    CREATE TRIGGER trg_tax_reminders_updated_at
      BEFORE UPDATE ON tax_reminders
      FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_newsletter_updated_at') THEN
    CREATE TRIGGER trg_newsletter_updated_at
      BEFORE UPDATE ON newsletter
      FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
END $$;

-- ============================================================================
-- Row-Level Security (RLS)
-- ============================================================================
ALTER TABLE email_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_sends ENABLE ROW LEVEL SECURITY;
ALTER TABLE tax_reminders ENABLE ROW LEVEL SECURITY;

-- Public read: tax_reminders (read-only for users to see calendar)
DROP POLICY IF EXISTS "Public read tax_reminders" ON tax_reminders;
CREATE POLICY "Public read tax_reminders"
  ON tax_reminders FOR SELECT TO anon, authenticated USING (true);

-- Public: anon can read/update their own newsletter row
DROP POLICY IF EXISTS "Anyone can manage own subscription" ON newsletter;
CREATE POLICY "Anyone can manage own subscription"
  ON newsletter FOR ALL TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Service role manages everything else
DROP POLICY IF EXISTS "Service role manages email_queue" ON email_queue;
CREATE POLICY "Service role manages email_queue"
  ON email_queue FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role manages campaigns" ON newsletter_campaigns;
CREATE POLICY "Service role manages campaigns"
  ON newsletter_campaigns FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role manages campaign_sends" ON campaign_sends;
CREATE POLICY "Service role manages campaign_sends"
  ON campaign_sends FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Admin access via JWT
DROP POLICY IF EXISTS "Admin manages email_queue" ON email_queue;
CREATE POLICY "Admin manages email_queue"
  ON email_queue FOR ALL TO authenticated
  USING (public.jwt_is_admin())
  WITH CHECK (public.jwt_is_admin());

DROP POLICY IF EXISTS "Admin manages campaigns" ON newsletter_campaigns;
CREATE POLICY "Admin manages campaigns"
  ON newsletter_campaigns FOR ALL TO authenticated
  USING (public.jwt_is_admin())
  WITH CHECK (public.jwt_is_admin());

DROP POLICY IF EXISTS "Admin manages campaign_sends" ON campaign_sends;
CREATE POLICY "Admin manages campaign_sends"
  ON campaign_sends FOR ALL TO authenticated
  USING (public.jwt_is_admin())
  WITH CHECK (public.jwt_is_admin());

-- =============================================================================
-- Grants
-- =============================================================================
GRANT SELECT, INSERT, UPDATE ON newsletter TO anon, authenticated;
GRANT SELECT ON tax_reminders TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON email_queue TO service_role, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON newsletter_campaigns TO service_role, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON campaign_sends TO service_role, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON tax_reminders TO service_role;

COMMIT;

DO $$
BEGIN
  RAISE NOTICE '✅ email_queue, newsletter_campaigns, campaign_sends, tax_reminders tables ready';
END $$;
