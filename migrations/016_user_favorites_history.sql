-- 016: Hesap geçmişi + favoriler (giriş yapmış kullanıcılar için)
-- Not: user_id TEXT — hem custom JWT userId (users.id VARCHAR(36)) hem
-- Supabase auth uid (uuid string) bu kolonda saklanabilir.

CREATE TABLE IF NOT EXISTS user_favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  calculation_id UUID NOT NULL REFERENCES calculations(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, calculation_id)
);
CREATE INDEX IF NOT EXISTS idx_user_favorites_user ON user_favorites(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS calculation_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  calculation_id UUID NOT NULL REFERENCES calculations(id) ON DELETE CASCADE,
  inputs JSONB,
  results JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_calc_history_user ON calculation_history(user_id, created_at DESC);

-- RLS: kullanıcılar yalnızca kendi satırlarını yönetir
ALTER TABLE user_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE calculation_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own favorites" ON user_favorites;
CREATE POLICY "Users manage own favorites"
  ON user_favorites FOR ALL
  TO authenticated
  USING (auth.uid()::text = user_id)
  WITH CHECK (auth.uid()::text = user_id);

DROP POLICY IF EXISTS "Users manage own history" ON calculation_history;
CREATE POLICY "Users manage own history"
  ON calculation_history FOR ALL
  TO authenticated
  USING (auth.uid()::text = user_id)
  WITH CHECK (auth.uid()::text = user_id);
