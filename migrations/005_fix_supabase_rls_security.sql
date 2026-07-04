-- ============================================================================
-- FinancialCalcPro Supabase Security Fix
-- Resolves Supabase security advisories:
--   - rls_disabled_in_public
--   - sensitive_columns_exposed
--
-- Run this in Supabase SQL Editor against project dkhbhrxpkfztkamyiddr.
-- The script is idempotent where practical and only touches tables that exist.
-- ============================================================================

BEGIN;

CREATE OR REPLACE FUNCTION public.table_exists(table_name text)
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_name = $1
  );
$$;

CREATE OR REPLACE FUNCTION public.column_exists(table_name text, column_name text)
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = $1
      AND column_name = $2
  );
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

DO $$
DECLARE
  table_name text;
  table_names text[] := ARRAY[
    'users', 'categories', 'calculations', 'blog_posts', 'comments',
    'feedback', 'site_settings', 'media', 'traffic_stats', 'search_history',
    'sessions', 'calculation_images', 'calculator_related_articles',
    'activity_logs', 'stories', 'newsletter', 'newsletter_subscriptions',
    'refresh_tokens', 'password_reset_tokens', 'social_accounts',
    'settings_audit_log', 'page_views'
  ];
BEGIN
  FOREACH table_name IN ARRAY table_names LOOP
    IF public.table_exists(table_name) THEN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', table_name);
      EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY', table_name);
    END IF;
  END LOOP;
END $$;

DO $$
DECLARE
  table_name text;
BEGIN
  FOR table_name IN
    SELECT t.table_name
    FROM information_schema.tables t
    WHERE t.table_schema = 'public'
      AND t.table_type = 'BASE TABLE'
  LOOP
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM anon', table_name);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM authenticated', table_name);
  END LOOP;
END $$;

REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM authenticated;

GRANT USAGE ON SCHEMA public TO service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Drop unsafe/old policies by known names. If a table does not exist, Supabase
-- may error on DROP POLICY; therefore these are wrapped in dynamic SQL.
DO $$
DECLARE
  item record;
BEGIN
  FOR item IN SELECT * FROM (VALUES
    ('users', 'Public read users'),
    ('users', 'Users can update own data'),
    ('users', 'Admin only insert users'),
    ('users', 'Admin only delete users'),
    ('users', 'Users can read own user row'),
    ('users', 'Users can update own user row'),
    ('users', 'Admins can manage users'),
    ('refresh_tokens', 'Users can manage own refresh tokens'),
    ('password_reset_tokens', 'Admins can manage password reset tokens'),
    ('social_accounts', 'Users can read own social accounts'),
    ('sessions', 'Admins can manage sessions'),
    ('activity_logs', 'Admins can read activity logs'),
    ('settings_audit_log', 'Admins can read settings audit log'),
    ('search_history', 'Admins can read search history'),
    ('traffic_stats', 'Admins can read traffic stats'),
    ('page_views', 'Admins can read page views'),
    ('categories', 'Public can read active categories'),
    ('categories', 'Admins can manage categories'),
    ('calculations', 'Public can read active calculations'),
    ('calculations', 'Admins can manage calculations'),
    ('blog_posts', 'Public can read published blog posts'),
    ('blog_posts', 'Admins can manage blog posts'),
    ('site_settings', 'Public can read site settings'),
    ('site_settings', 'Admins can manage site settings'),
    ('media', 'Public can read active media'),
    ('media', 'Admins can manage media'),
    ('calculation_images', 'Public can read calculation images'),
    ('calculation_images', 'Admins can manage calculation images'),
    ('calculator_related_articles', 'Public can read related articles'),
    ('calculator_related_articles', 'Admins can manage related articles'),
    ('stories', 'Public can read active stories'),
    ('stories', 'Admins can manage stories'),
    ('comments', 'Public can read approved comments'),
    ('comments', 'Public can create pending comments'),
    ('comments', 'Admins can manage comments'),
    ('feedback', 'Public read feedback'),
    ('feedback', 'Public can create feedback'),
    ('feedback', 'Admin only modify feedback'),
    ('feedback', 'Admins can manage feedback'),
    ('newsletter', 'Public can subscribe newsletter'),
    ('newsletter', 'Admins can manage newsletter'),
    ('newsletter_subscriptions', 'Public can create newsletter subscriptions'),
    ('newsletter_subscriptions', 'Admins can manage newsletter subscriptions'),
    ('comments', 'Public read comments'),
    ('comments', 'Public can create comments'),
    ('comments', 'Admin can update comments'),
    ('comments', 'Admin can delete comments'),
    ('traffic_stats', 'Public read traffic_stats'),
    ('traffic_stats', 'Admin only create traffic_stats'),
    ('traffic_stats', 'Admin only modify traffic_stats'),
    ('stories', 'Public can view active stories'),
    ('stories', 'Admin full access to stories')
  ) AS v(table_name, policy_name)
  LOOP
    IF public.table_exists(item.table_name) THEN
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', item.policy_name, item.table_name);
    END IF;
  END LOOP;
END $$;

-- Sensitive/private tables: no anon read.
DO $$
BEGIN
  IF public.table_exists('users') THEN
    CREATE POLICY "Users can read own user row"
      ON public.users FOR SELECT TO authenticated
      USING (id::text = auth.uid()::text OR public.jwt_is_admin());
    CREATE POLICY "Users can update own user row"
      ON public.users FOR UPDATE TO authenticated
      USING (id::text = auth.uid()::text OR public.jwt_is_admin())
      WITH CHECK (id::text = auth.uid()::text OR public.jwt_is_admin());
    CREATE POLICY "Admins can manage users"
      ON public.users FOR ALL TO authenticated
      USING (public.jwt_is_admin())
      WITH CHECK (public.jwt_is_admin());
  END IF;

  IF public.table_exists('refresh_tokens') THEN
    CREATE POLICY "Users can manage own refresh tokens"
      ON public.refresh_tokens FOR ALL TO authenticated
      USING (user_id::text = auth.uid()::text OR public.jwt_is_admin())
      WITH CHECK (user_id::text = auth.uid()::text OR public.jwt_is_admin());
  END IF;

  IF public.table_exists('password_reset_tokens') THEN
    CREATE POLICY "Admins can manage password reset tokens"
      ON public.password_reset_tokens FOR ALL TO authenticated
      USING (public.jwt_is_admin())
      WITH CHECK (public.jwt_is_admin());
  END IF;

  IF public.table_exists('social_accounts') THEN
    CREATE POLICY "Users can read own social accounts"
      ON public.social_accounts FOR SELECT TO authenticated
      USING (user_id::text = auth.uid()::text OR public.jwt_is_admin());
  END IF;

  IF public.table_exists('sessions') THEN
    CREATE POLICY "Admins can manage sessions"
      ON public.sessions FOR ALL TO authenticated
      USING (public.jwt_is_admin())
      WITH CHECK (public.jwt_is_admin());
  END IF;

  IF public.table_exists('activity_logs') THEN
    CREATE POLICY "Admins can read activity logs"
      ON public.activity_logs FOR SELECT TO authenticated
      USING (public.jwt_is_admin());
  END IF;

  IF public.table_exists('settings_audit_log') THEN
    CREATE POLICY "Admins can read settings audit log"
      ON public.settings_audit_log FOR SELECT TO authenticated
      USING (public.jwt_is_admin());
  END IF;

  IF public.table_exists('search_history') THEN
    CREATE POLICY "Admins can read search history"
      ON public.search_history FOR SELECT TO authenticated
      USING (public.jwt_is_admin());
  END IF;

  IF public.table_exists('traffic_stats') THEN
    CREATE POLICY "Admins can read traffic stats"
      ON public.traffic_stats FOR SELECT TO authenticated
      USING (public.jwt_is_admin());
  END IF;

  IF public.table_exists('page_views') THEN
    CREATE POLICY "Admins can read page views"
      ON public.page_views FOR SELECT TO authenticated
      USING (public.jwt_is_admin());
  END IF;
END $$;

-- Public content tables: read only safe rows.
DO $$
DECLARE
  condition_sql text;
BEGIN
  IF public.table_exists('categories') THEN
    GRANT SELECT ON public.categories TO anon, authenticated;

    condition_sql := 'true';
    IF public.column_exists('categories', 'is_active') THEN
      condition_sql := condition_sql || ' AND COALESCE(is_active, true) = true';
    END IF;
    IF public.column_exists('categories', 'deleted_at') THEN
      condition_sql := condition_sql || ' AND deleted_at IS NULL';
    END IF;

    EXECUTE format(
      'CREATE POLICY %I ON public.categories FOR SELECT TO anon, authenticated USING (%s)',
      'Public can read active categories',
      condition_sql
    );

    CREATE POLICY "Admins can manage categories"
      ON public.categories FOR ALL TO authenticated
      USING (public.jwt_is_admin()) WITH CHECK (public.jwt_is_admin());
  END IF;

  IF public.table_exists('calculations') THEN
    GRANT SELECT ON public.calculations TO anon, authenticated;

    condition_sql := 'true';
    IF public.column_exists('calculations', 'is_active') THEN
      condition_sql := condition_sql || ' AND COALESCE(is_active, true) = true';
    END IF;
    IF public.column_exists('calculations', 'deleted_at') THEN
      condition_sql := condition_sql || ' AND deleted_at IS NULL';
    END IF;

    EXECUTE format(
      'CREATE POLICY %I ON public.calculations FOR SELECT TO anon, authenticated USING (%s)',
      'Public can read active calculations',
      condition_sql
    );

    CREATE POLICY "Admins can manage calculations"
      ON public.calculations FOR ALL TO authenticated
      USING (public.jwt_is_admin()) WITH CHECK (public.jwt_is_admin());
  END IF;

  IF public.table_exists('blog_posts') THEN
    GRANT SELECT ON public.blog_posts TO anon, authenticated;

    condition_sql := 'true';
    IF public.column_exists('blog_posts', 'published') THEN
      condition_sql := condition_sql || ' AND COALESCE(published, false) = true';
    END IF;
    IF public.column_exists('blog_posts', 'deleted_at') THEN
      condition_sql := condition_sql || ' AND deleted_at IS NULL';
    END IF;

    EXECUTE format(
      'CREATE POLICY %I ON public.blog_posts FOR SELECT TO anon, authenticated USING (%s)',
      'Public can read published blog posts',
      condition_sql
    );

    CREATE POLICY "Admins can manage blog posts"
      ON public.blog_posts FOR ALL TO authenticated
      USING (public.jwt_is_admin()) WITH CHECK (public.jwt_is_admin());
  END IF;

  IF public.table_exists('site_settings') THEN
    GRANT SELECT ON public.site_settings TO anon, authenticated;
    CREATE POLICY "Public can read site settings"
      ON public.site_settings FOR SELECT TO anon, authenticated
      USING (true);
    CREATE POLICY "Admins can manage site settings"
      ON public.site_settings FOR ALL TO authenticated
      USING (public.jwt_is_admin()) WITH CHECK (public.jwt_is_admin());
  END IF;

  IF public.table_exists('media') THEN
    GRANT SELECT ON public.media TO anon, authenticated;

    condition_sql := 'true';
    IF public.column_exists('media', 'deleted_at') THEN
      condition_sql := condition_sql || ' AND deleted_at IS NULL';
    END IF;

    EXECUTE format(
      'CREATE POLICY %I ON public.media FOR SELECT TO anon, authenticated USING (%s)',
      'Public can read active media',
      condition_sql
    );

    CREATE POLICY "Admins can manage media"
      ON public.media FOR ALL TO authenticated
      USING (public.jwt_is_admin()) WITH CHECK (public.jwt_is_admin());
  END IF;

  IF public.table_exists('calculation_images') THEN
    GRANT SELECT ON public.calculation_images TO anon, authenticated;
    CREATE POLICY "Public can read calculation images"
      ON public.calculation_images FOR SELECT TO anon, authenticated
      USING (true);
    CREATE POLICY "Admins can manage calculation images"
      ON public.calculation_images FOR ALL TO authenticated
      USING (public.jwt_is_admin()) WITH CHECK (public.jwt_is_admin());
  END IF;

  IF public.table_exists('calculator_related_articles') THEN
    GRANT SELECT ON public.calculator_related_articles TO anon, authenticated;
    CREATE POLICY "Public can read related articles"
      ON public.calculator_related_articles FOR SELECT TO anon, authenticated
      USING (true);
    CREATE POLICY "Admins can manage related articles"
      ON public.calculator_related_articles FOR ALL TO authenticated
      USING (public.jwt_is_admin()) WITH CHECK (public.jwt_is_admin());
  END IF;

  IF public.table_exists('stories') THEN
    GRANT SELECT ON public.stories TO anon, authenticated;

    condition_sql := 'true';
    IF public.column_exists('stories', 'is_active') THEN
      condition_sql := condition_sql || ' AND COALESCE(is_active, true) = true';
    END IF;

    EXECUTE format(
      'CREATE POLICY %I ON public.stories FOR SELECT TO anon, authenticated USING (%s)',
      'Public can read active stories',
      condition_sql
    );

    CREATE POLICY "Admins can manage stories"
      ON public.stories FOR ALL TO authenticated
      USING (public.jwt_is_admin()) WITH CHECK (public.jwt_is_admin());
  END IF;
END $$;

-- Public submissions: insert allowed, public read blocked or constrained.
DO $$
DECLARE
  condition_sql text;
BEGIN
  IF public.table_exists('comments') THEN
    GRANT INSERT, SELECT ON public.comments TO anon, authenticated;

    condition_sql := 'true';
    IF public.column_exists('comments', 'approved') THEN
      condition_sql := condition_sql || ' AND COALESCE(approved, false) = true';
    ELSE
      -- If there is no approval column, comments may contain emails; block public SELECT.
      condition_sql := 'false';
    END IF;
    IF public.column_exists('comments', 'deleted_at') THEN
      condition_sql := condition_sql || ' AND deleted_at IS NULL';
    END IF;

    EXECUTE format(
      'CREATE POLICY %I ON public.comments FOR SELECT TO anon, authenticated USING (%s)',
      'Public can read approved comments',
      condition_sql
    );

    condition_sql := 'true';
    IF public.column_exists('comments', 'approved') THEN
      condition_sql := 'COALESCE(approved, false) = false';
    END IF;

    EXECUTE format(
      'CREATE POLICY %I ON public.comments FOR INSERT TO anon, authenticated WITH CHECK (%s)',
      'Public can create pending comments',
      condition_sql
    );

    CREATE POLICY "Admins can manage comments"
      ON public.comments FOR ALL TO authenticated
      USING (public.jwt_is_admin()) WITH CHECK (public.jwt_is_admin());
  END IF;

  IF public.table_exists('feedback') THEN
    GRANT INSERT ON public.feedback TO anon, authenticated;
    CREATE POLICY "Public can create feedback"
      ON public.feedback FOR INSERT TO anon, authenticated
      WITH CHECK (true);
    CREATE POLICY "Admins can manage feedback"
      ON public.feedback FOR ALL TO authenticated
      USING (public.jwt_is_admin()) WITH CHECK (public.jwt_is_admin());
  END IF;

  IF public.table_exists('newsletter') THEN
    GRANT INSERT ON public.newsletter TO anon, authenticated;
    CREATE POLICY "Public can subscribe newsletter"
      ON public.newsletter FOR INSERT TO anon, authenticated
      WITH CHECK (true);
    CREATE POLICY "Admins can manage newsletter"
      ON public.newsletter FOR ALL TO authenticated
      USING (public.jwt_is_admin()) WITH CHECK (public.jwt_is_admin());
  END IF;

  IF public.table_exists('newsletter_subscriptions') THEN
    GRANT INSERT ON public.newsletter_subscriptions TO anon, authenticated;
    CREATE POLICY "Public can create newsletter subscriptions"
      ON public.newsletter_subscriptions FOR INSERT TO anon, authenticated
      WITH CHECK (true);
    CREATE POLICY "Admins can manage newsletter subscriptions"
      ON public.newsletter_subscriptions FOR ALL TO authenticated
      USING (public.jwt_is_admin()) WITH CHECK (public.jwt_is_admin());
  END IF;
END $$;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role;

SELECT
  n.nspname AS schema_name,
  c.relname AS table_name,
  c.relrowsecurity AS rls_enabled,
  c.relforcerowsecurity AS rls_forced
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relkind = 'r'
ORDER BY c.relname;

COMMIT;
