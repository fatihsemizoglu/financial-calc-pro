-- ============================================================================
-- Real-time Rates Engine Schema
-- Tables: exchange_rates, gold_prices, interest_rates, rate_sources
-- ============================================================================

BEGIN;

-- ============================================================================
-- rate_sources
-- Tracks which data sources we fetch from and their health status.
-- ============================================================================
CREATE TABLE IF NOT EXISTS rate_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  display_name VARCHAR(200) NOT NULL,
  base_url TEXT,
  api_key_required BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_fetch_at TIMESTAMPTZ,
  last_fetch_status VARCHAR(32) DEFAULT 'never',
  last_error TEXT,
  fetch_count INT NOT NULL DEFAULT 0,
  failure_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rate_sources_active ON rate_sources(is_active);

-- Seed default source
INSERT INTO rate_sources (name, display_name, base_url, is_active)
VALUES ('tcmb', 'Türkiye Cumhuriyet Merkez Bankası', 'https://www.tcmb.gov.tr/kurlar/today.xml', true)
ON CONFLICT (name) DO NOTHING;

-- ============================================================================
-- exchange_rates
-- Stores currency exchange rates (against TRY and USD base).
-- ============================================================================
CREATE TABLE IF NOT EXISTS exchange_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID REFERENCES rate_sources(id) ON DELETE SET NULL,
  currency_code VARCHAR(10) NOT NULL,       -- USD, EUR, GBP, JPY, CHF, etc.
  currency_name VARCHAR(100),               -- ABD Doları, Euro, etc.
  unit INT NOT NULL DEFAULT 1,               -- 1 or 100 (for JPY, etc.)
  buy_rate DECIMAL(18, 6),
  sell_rate DECIMAL(18, 6),
  forex_buy DECIMAL(18, 6),
  forex_sell DECIMAL(18, 6),
  change_rate DECIMAL(10, 4),               -- % change from previous
  update_type VARCHAR(32) DEFAULT 'normal',  -- normal, delayed, forecast
  is_effective BOOLEAN NOT NULL DEFAULT true,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_exchange_rates_currency ON exchange_rates(currency_code);
CREATE INDEX IF NOT EXISTS idx_exchange_rates_fetched_at ON exchange_rates(fetched_at DESC);
CREATE INDEX IF NOT EXISTS idx_exchange_rates_effective ON exchange_rates(currency_code, is_effective) WHERE is_effective = true;

-- ============================================================================
-- gold_prices
-- Stores gold and precious metal prices.
-- ============================================================================
CREATE TABLE IF NOT EXISTS gold_prices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID REFERENCES rate_sources(id) ON DELETE SET NULL,
  gold_type VARCHAR(50) NOT NULL,            -- gram, quarter, half, full, republic, ounce, silver, platinum
  display_name VARCHAR(100) NOT NULL,         -- Gram Altın, Çeyrek Altın, etc.
  buy_rate DECIMAL(18, 6),
  sell_rate DECIMAL(18, 6),
  change_rate DECIMAL(10, 4),
  is_effective BOOLEAN NOT NULL DEFAULT true,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gold_prices_type ON gold_prices(gold_type);
CREATE INDEX IF NOT EXISTS idx_gold_prices_fetched_at ON gold_prices(fetched_at DESC);
CREATE INDEX IF NOT EXISTS idx_gold_prices_effective ON gold_prices(gold_type, is_effective) WHERE is_effective = true;

-- ============================================================================
-- interest_rates
-- Stores current interest/credit rates (average from banks).
-- ============================================================================
CREATE TABLE IF NOT EXISTS interest_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID REFERENCES rate_sources(id) ON DELETE SET NULL,
  rate_type VARCHAR(50) NOT NULL,            -- mevduat, kredi, konut, ihtiyac, tasit, mevduat_faizi
  display_name VARCHAR(100) NOT NULL,         -- Mevduat Faizi, Konut Kredisi, etc.
  min_rate DECIMAL(10, 4),
  max_rate DECIMAL(10, 4),
  avg_rate DECIMAL(10, 4) NOT NULL,
  term_months INT,                            -- 1, 3, 6, 12, etc. NULL for general
  bank_count INT,                             -- Number of banks included in avg
  is_effective BOOLEAN NOT NULL DEFAULT true,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_interest_rates_type ON interest_rates(rate_type);
CREATE INDEX IF NOT EXISTS idx_interest_rates_fetched_at ON interest_rates(fetched_at DESC);
CREATE INDEX IF NOT EXISTS idx_interest_rates_effective ON interest_rates(rate_type, is_effective) WHERE is_effective = true;

-- ============================================================================
-- Create the set_updated_at helper if not already defined
-- ============================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ============================================================================
-- updated_at triggers
-- ============================================================================
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_rate_sources_updated_at') THEN
    CREATE TRIGGER trg_rate_sources_updated_at
      BEFORE UPDATE ON rate_sources
      FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
END $$;

-- ============================================================================
-- Row-Level Security (RLS) - rates are public read data
-- ============================================================================
ALTER TABLE rate_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE exchange_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE gold_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE interest_rates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read rate_sources" ON rate_sources;
CREATE POLICY "Public can read rate_sources"
  ON rate_sources FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can read exchange_rates" ON exchange_rates;
CREATE POLICY "Public can read exchange_rates"
  ON exchange_rates FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can read gold_prices" ON gold_prices;
CREATE POLICY "Public can read gold_prices"
  ON gold_prices FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can read interest_rates" ON interest_rates;
CREATE POLICY "Public can read interest_rates"
  ON interest_rates FOR SELECT TO anon, authenticated USING (true);

-- Service role can write all rate tables
DROP POLICY IF EXISTS "Service role manages rate_sources" ON rate_sources;
CREATE POLICY "Service role manages rate_sources"
  ON rate_sources FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role manages exchange_rates" ON exchange_rates;
CREATE POLICY "Service role manages exchange_rates"
  ON exchange_rates FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role manages gold_prices" ON gold_prices;
CREATE POLICY "Service role manages gold_prices"
  ON gold_prices FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role manages interest_rates" ON interest_rates;
CREATE POLICY "Service role manages interest_rates"
  ON interest_rates FOR ALL TO service_role USING (true) WITH CHECK (true);

-- =============================================================================
-- Grants
-- =============================================================================
GRANT SELECT ON rate_sources TO anon, authenticated;
GRANT SELECT ON exchange_rates TO anon, authenticated;
GRANT SELECT ON gold_prices TO anon, authenticated;
GRANT SELECT ON interest_rates TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON rate_sources TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON exchange_rates TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON gold_prices TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON interest_rates TO service_role;

COMMIT;

DO $$
BEGIN
  RAISE NOTICE '✅ rate_sources, exchange_rates, gold_prices, interest_rates tables ready';
END $$;
