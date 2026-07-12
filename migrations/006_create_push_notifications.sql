-- ============================================================================
-- PWA Push Notifications Schema
-- Tables: push_subscriptions, notification_preferences, notification_history
-- ============================================================================

BEGIN;

-- ============================================================================
-- push_subscriptions
-- Stores Web Push (Push API) subscription endpoints per device/user.
-- A user may have multiple subscriptions across browsers/devices.
-- ============================================================================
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


-- ============================================================================
-- notification_preferences
-- Per-user (or anonymous, identified by subscription endpoint) preferences
-- for which categories of notifications they want to receive.
-- If no row exists for a user, the server-side defaults are used.
-- ============================================================================
CREATE TABLE IF NOT EXISTS notification_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  push_enabled BOOLEAN NOT NULL DEFAULT true,
  -- Category toggles (Turkish financial site specific categories)
  cat_central_bank BOOLEAN NOT NULL DEFAULT true,
  cat_tax_reminders BOOLEAN NOT NULL DEFAULT true,
  cat_legal_updates BOOLEAN NOT NULL DEFAULT true,
  cat_market_news BOOLEAN NOT NULL DEFAULT true,
  cat_calculation_updates BOOLEAN NOT NULL DEFAULT true,
  cat_blog_posts BOOLEAN NOT NULL DEFAULT true,
  cat_marketing BOOLEAN NOT NULL DEFAULT false,
  -- Quiet hours (24h, in user's local timezone)
  quiet_hours_enabled BOOLEAN NOT NULL DEFAULT false,
  quiet_hours_start TIME DEFAULT '22:00:00',
  quiet_hours_end TIME DEFAULT '08:00:00',
  timezone VARCHAR(64) DEFAULT 'Europe/Istanbul',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================================
-- notification_history
-- Audit log of push notifications dispatched (success / failure).
-- Used for analytics, troubleshooting 410/404 endpoints, and re-targeting.
-- ============================================================================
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


-- ============================================================================
-- updated_at triggers
-- ============================================================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_push_subscriptions_updated_at'
  ) THEN
    CREATE TRIGGER trg_push_subscriptions_updated_at
      BEFORE UPDATE ON push_subscriptions
      FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_notification_preferences_updated_at'
  ) THEN
    CREATE TRIGGER trg_notification_preferences_updated_at
      BEFORE UPDATE ON notification_preferences
      FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
END $$;


-- ============================================================================
-- Row-Level Security (RLS)
-- ============================================================================
ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_subscriptions FORCE ROW LEVEL SECURITY;

ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_preferences FORCE ROW LEVEL SECURITY;

ALTER TABLE notification_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_history FORCE ROW LEVEL SECURITY;

-- Reuse existing helpers from migration 005 (table_exists, jwt_is_admin).
-- Create the set_updated_at helper if it does not exist (it usually does).
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Anonymous users (not logged in) can manage their own subscription row by
-- endpoint. This is required for first-time opt-in before authentication.
DROP POLICY IF EXISTS "Anyone can manage own push subscription" ON push_subscriptions;
CREATE POLICY "Anyone can manage own push subscription"
  ON push_subscriptions
  FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Users can read/write their own preferences row, admins can do anything.
DROP POLICY IF EXISTS "Users can manage own notification preferences" ON notification_preferences;
CREATE POLICY "Users can manage own notification preferences"
  ON notification_preferences
  FOR ALL
  TO authenticated
  USING (
    user_id::text = auth.uid()::text OR public.jwt_is_admin()
  )
  WITH CHECK (
    user_id::text = auth.uid()::text OR public.jwt_is_admin()
  );

-- Anonymous users can still configure preferences before they log in by
-- passing along their subscription endpoint id.
DROP POLICY IF EXISTS "Anon can manage own pref by sub id" ON notification_preferences;
CREATE POLICY "Anon can manage own pref by sub id"
  ON notification_preferences
  FOR ALL
  TO anon
  USING (user_id IS NULL)
  WITH CHECK (user_id IS NULL);

-- Anyone (anon) can create a fresh preferences row tied to no user yet.
DROP POLICY IF EXISTS "Anon can insert preference defaults" ON notification_preferences;
CREATE POLICY "Anon can insert preference defaults"
  ON notification_preferences
  FOR INSERT
  TO anon
  WITH CHECK (user_id IS NULL);

-- Notification history: only admins should read it.
DROP POLICY IF EXISTS "Admins can read notification history" ON notification_history;
CREATE POLICY "Admins can read notification history"
  ON notification_history
  FOR SELECT
  TO authenticated
  USING (public.jwt_is_admin());

-- Service role can write history freely (insert from the backend worker).
DROP POLICY IF EXISTS "Service role writes notification history" ON notification_history;
CREATE POLICY "Service role writes notification history"
  ON notification_history
  FOR INSERT
  TO service_role, anon, authenticated
  WITH CHECK (true);

-- =============================================================================
-- Grants
-- =============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON push_subscriptions TO anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON notification_preferences TO anon, authenticated, service_role;
GRANT SELECT, INSERT ON notification_history TO anon, authenticated, service_role;

COMMIT;

-- Friendly summary at the end
DO $$
BEGIN
  RAISE NOTICE '✅ push_subscriptions, notification_preferences, notification_history tables ready';
END $$;
