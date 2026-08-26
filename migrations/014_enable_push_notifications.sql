-- ============================================================================
-- Enable Push Notifications (combines 006 schema + 009 RLS hardening)
-- Tables: push_subscriptions, notification_preferences, notification_history
-- Idempotent: safe to re-run.
-- ============================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- ── Helper functions ─────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.jwt_is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    OR (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
    OR (auth.jwt() ->> 'role') = 'admin',
    false
  );
$$;

-- ── push_subscriptions ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  user_agent TEXT,
  device_label VARCHAR(100),
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_seen_at TIMESTAMPTZ DEFAULT NOW(),
  failure_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user_id ON push_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_push_subscriptions_active ON push_subscriptions(is_active);
CREATE INDEX IF NOT EXISTS idx_push_subscriptions_endpoint ON push_subscriptions(endpoint);

-- ── notification_preferences ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notification_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  push_enabled BOOLEAN NOT NULL DEFAULT true,
  cat_central_bank BOOLEAN NOT NULL DEFAULT true,
  cat_tax_reminders BOOLEAN NOT NULL DEFAULT true,
  cat_legal_updates BOOLEAN NOT NULL DEFAULT true,
  cat_market_news BOOLEAN NOT NULL DEFAULT true,
  cat_calculation_updates BOOLEAN NOT NULL DEFAULT true,
  cat_blog_posts BOOLEAN NOT NULL DEFAULT true,
  cat_marketing BOOLEAN NOT NULL DEFAULT false,
  quiet_hours_enabled BOOLEAN NOT NULL DEFAULT false,
  quiet_hours_start TIME DEFAULT '22:00:00',
  quiet_hours_end TIME DEFAULT '08:00:00',
  timezone VARCHAR(64) DEFAULT 'Europe/Istanbul',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── notification_history ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notification_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  subscription_id UUID REFERENCES push_subscriptions(id) ON DELETE SET NULL,
  category VARCHAR(64),
  title VARCHAR(200) NOT NULL,
  body TEXT NOT NULL,
  icon_url TEXT,
  url TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'pending',
  status_code INT,
  error_message TEXT,
  delivered_at TIMESTAMPTZ,
  clicked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notification_history_user_id ON notification_history(user_id);
CREATE INDEX IF NOT EXISTS idx_notification_history_subscription_id ON notification_history(subscription_id);
CREATE INDEX IF NOT EXISTS idx_notification_history_status ON notification_history(status);
CREATE INDEX IF NOT EXISTS idx_notification_history_category ON notification_history(category);
CREATE INDEX IF NOT EXISTS idx_notification_history_created_at ON notification_history(created_at DESC);

-- ── updated_at triggers ──────────────────────────────────────────────────
DROP TRIGGER IF EXISTS trg_push_subscriptions_updated_at ON push_subscriptions;
CREATE TRIGGER trg_push_subscriptions_updated_at
  BEFORE UPDATE ON push_subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_notification_preferences_updated_at ON notification_preferences;
CREATE TRIGGER trg_notification_preferences_updated_at
  BEFORE UPDATE ON notification_preferences
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── Row-Level Security ───────────────────────────────────────────────────
ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_subscriptions FORCE ROW LEVEL SECURITY;

ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_preferences FORCE ROW LEVEL SECURITY;

ALTER TABLE notification_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_history FORCE ROW LEVEL SECURITY;

-- push_subscriptions policies
DROP POLICY IF EXISTS "Anyone can manage own push subscription" ON push_subscriptions;
DROP POLICY IF EXISTS "Anon can insert push subscriptions" ON push_subscriptions;
CREATE POLICY "Anon can insert push subscriptions"
  ON push_subscriptions FOR INSERT TO anon
  WITH CHECK (user_id IS NULL);

DROP POLICY IF EXISTS "Users can manage own push subscriptions" ON push_subscriptions;
CREATE POLICY "Users can manage own push subscriptions"
  ON push_subscriptions FOR ALL TO authenticated
  USING (user_id::text = auth.uid()::text)
  WITH CHECK (user_id::text = auth.uid()::text);

DROP POLICY IF EXISTS "Admins can manage push subscriptions" ON push_subscriptions;
CREATE POLICY "Admins can manage push subscriptions"
  ON push_subscriptions FOR ALL TO authenticated
  USING (public.jwt_is_admin())
  WITH CHECK (public.jwt_is_admin());

DROP POLICY IF EXISTS "Service role manages push subscriptions" ON push_subscriptions;
CREATE POLICY "Service role manages push subscriptions"
  ON push_subscriptions FOR ALL TO service_role
  USING (true) WITH CHECK (true);

-- notification_preferences policies
DROP POLICY IF EXISTS "Anon can manage own pref by sub id" ON notification_preferences;
DROP POLICY IF EXISTS "Anon can insert preference defaults" ON notification_preferences;
DROP POLICY IF EXISTS "Anon can insert default notification preferences" ON notification_preferences;
CREATE POLICY "Anon can insert default notification preferences"
  ON notification_preferences FOR INSERT TO anon
  WITH CHECK (user_id IS NULL);

DROP POLICY IF EXISTS "Users can manage own notification preferences" ON notification_preferences;
CREATE POLICY "Users can manage own notification preferences"
  ON notification_preferences FOR ALL TO authenticated
  USING (user_id::text = auth.uid()::text OR public.jwt_is_admin())
  WITH CHECK (user_id::text = auth.uid()::text OR public.jwt_is_admin());

DROP POLICY IF EXISTS "Admins can manage notification preferences" ON notification_preferences;
CREATE POLICY "Admins can manage notification preferences"
  ON notification_preferences FOR ALL TO authenticated
  USING (public.jwt_is_admin())
  WITH CHECK (public.jwt_is_admin());

-- notification_history policies
DROP POLICY IF EXISTS "Admins can read notification history" ON notification_history;
CREATE POLICY "Admins can read notification history"
  ON notification_history FOR SELECT TO authenticated
  USING (public.jwt_is_admin());

DROP POLICY IF EXISTS "Service role writes notification history" ON notification_history;
CREATE POLICY "Service role writes notification history"
  ON notification_history FOR INSERT TO service_role
  WITH CHECK (true);

-- ── Grants ───────────────────────────────────────────────────────────────
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON push_subscriptions TO anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON notification_preferences TO anon, authenticated, service_role;
GRANT SELECT, INSERT ON notification_history TO anon, authenticated, service_role;

COMMIT;

DO $$
BEGIN
  RAISE NOTICE '✅ push_subscriptions, notification_preferences, notification_history tables ready';
END $$;
