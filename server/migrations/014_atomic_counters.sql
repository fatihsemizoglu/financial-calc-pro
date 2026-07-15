-- Atomic counter functions to prevent race conditions
-- These functions use SECURITY DEFINER to bypass RLS for public counter operations

-- Ensure unique constraint on traffic_stats.date (required by ON CONFLICT)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'traffic_stats_date_key'
  ) THEN
    ALTER TABLE traffic_stats ADD CONSTRAINT traffic_stats_date_key UNIQUE (date);
  END IF;
END $$;

-- Atomically increment view_count for a calculation by slug
CREATE OR REPLACE FUNCTION increment_view_count(calc_slug text)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_count integer;
BEGIN
  UPDATE calculations
  SET view_count = COALESCE(view_count, 0) + 1
  WHERE slug = calc_slug AND deleted_at IS NULL
  RETURNING COALESCE(view_count, 0) INTO new_count;

  RETURN COALESCE(new_count, 0);
END;
$$;

-- Atomically increment traffic stats for a given date
CREATE OR REPLACE FUNCTION increment_traffic_stats(stat_date text, is_uniq boolean)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO traffic_stats (date, page_views, unique_visitors)
  VALUES (stat_date, 1, CASE WHEN is_uniq THEN 1 ELSE 0 END)
  ON CONFLICT (date)
  DO UPDATE SET
    page_views = traffic_stats.page_views + 1,
    unique_visitors = traffic_stats.unique_visitors + (CASE WHEN is_uniq THEN 1 ELSE 0 END);
END;
$$;
