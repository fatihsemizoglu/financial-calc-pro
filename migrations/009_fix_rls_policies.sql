-- ============================================================================
-- FinancialCalcPro RLS Policy Hardening
-- Tightens over-permissive policies introduced in migrations 006 and 008
-- before the application stops using the service-role fallback.
-- ============================================================================

BEGIN;

-- Reuse helper from migration 005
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

-- ============================================================================
-- push_subscriptions (from migration 006)
-- ============================================================================

-- Drop over-permissive policy
DROP POLICY IF EXISTS "Anyone can manage own push subscription" ON push_subscriptions;

-- Anon can only create new subscriptions
CREATE POLICY "Anon can insert push subscriptions"
  ON push_subscriptions FOR INSERT TO anon
  WITH CHECK (user_id IS NULL);

-- Authenticated users can manage their own subscriptions
CREATE POLICY "Users can manage own push subscriptions"
  ON push_subscriptions FOR ALL TO authenticated
  USING (user_id::text = auth.uid()::text)
  WITH CHECK (user_id::text = auth.uid()::text);

-- Admins can manage all subscriptions
CREATE POLICY "Admins can manage push subscriptions"
  ON push_subscriptions FOR ALL TO authenticated
  USING (public.jwt_is_admin())
  WITH CHECK (public.jwt_is_admin());

-- Service role bypass
DROP POLICY IF EXISTS "Service role manages push subscriptions" ON push_subscriptions;
CREATE POLICY "Service role manages push subscriptions"
  ON push_subscriptions FOR ALL TO service_role
  USING (true) WITH CHECK (true);

-- ============================================================================
-- notification_preferences (from migration 006)
-- ============================================================================

DROP POLICY IF EXISTS "Anon can manage own pref by sub id" ON notification_preferences;
DROP POLICY IF EXISTS "Anon can insert preference defaults" ON notification_preferences;

-- Anonymous users can create a global default preferences row with no user_id
CREATE POLICY "Anon can insert default notification preferences"
  ON notification_preferences FOR INSERT TO anon
  WITH CHECK (user_id IS NULL);

-- Authenticated users manage own preferences
CREATE POLICY "Users can manage own notification preferences"
  ON notification_preferences FOR ALL TO authenticated
  USING (user_id::text = auth.uid()::text OR public.jwt_is_admin())
  WITH CHECK (user_id::text = auth.uid()::text OR public.jwt_is_admin());

-- Admins can manage all preferences
CREATE POLICY "Admins can manage notification preferences"
  ON notification_preferences FOR ALL TO authenticated
  USING (public.jwt_is_admin())
  WITH CHECK (public.jwt_is_admin());

-- ============================================================================
-- notification_history (from migration 006)
-- ============================================================================

DROP POLICY IF EXISTS "Service role writes notification history" ON notification_history;
CREATE POLICY "Service role writes notification history"
  ON notification_history FOR INSERT TO service_role
  WITH CHECK (true);

-- ============================================================================
-- newsletter (from migration 008)
-- ============================================================================

-- Drop over-permissive policy
DROP POLICY IF EXISTS "Anyone can manage own subscription" ON newsletter;

-- Anon can subscribe
CREATE POLICY "Anon can insert newsletter subscription"
  ON newsletter FOR INSERT TO anon, authenticated
  WITH CHECK (true);

-- Admins can manage all subscriptions
CREATE POLICY "Admins can manage newsletter"
  ON newsletter FOR ALL TO authenticated
  USING (public.jwt_is_admin())
  WITH CHECK (public.jwt_is_admin());

-- ============================================================================
-- email_queue / newsletter_campaigns / campaign_sends (from migration 008)
-- ============================================================================

DROP POLICY IF EXISTS "Service role manages email_queue" ON email_queue;
CREATE POLICY "Service role manages email_queue"
  ON email_queue FOR ALL TO service_role
  USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role manages campaigns" ON newsletter_campaigns;
CREATE POLICY "Service role manages campaigns"
  ON newsletter_campaigns FOR ALL TO service_role
  USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role manages campaign_sends" ON campaign_sends;
CREATE POLICY "Service role manages campaign_sends"
  ON campaign_sends FOR ALL TO service_role
  USING (true) WITH CHECK (true);

-- ============================================================================
-- tax_reminders (from migration 008)
-- ============================================================================

DROP POLICY IF EXISTS "Service role manages tax_reminders" ON tax_reminders;
CREATE POLICY "Service role manages tax_reminders"
  ON tax_reminders FOR ALL TO service_role
  USING (true) WITH CHECK (true);

-- ============================================================================
-- rate_sources / exchange_rates / gold_prices / interest_rates (from migration 007)
-- ============================================================================

DROP POLICY IF EXISTS "Service role manages rate_sources" ON rate_sources;
CREATE POLICY "Service role manages rate_sources"
  ON rate_sources FOR ALL TO service_role
  USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role manages exchange_rates" ON exchange_rates;
CREATE POLICY "Service role manages exchange_rates"
  ON exchange_rates FOR ALL TO service_role
  USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role manages gold_prices" ON gold_prices;
CREATE POLICY "Service role manages gold_prices"
  ON gold_prices FOR ALL TO service_role
  USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role manages interest_rates" ON interest_rates;
CREATE POLICY "Service role manages interest_rates"
  ON interest_rates FOR ALL TO service_role
  USING (true) WITH CHECK (true);

COMMIT;
