-- Migration: PostgreSQL Full-Text Search Indexes
-- Replaces previous MySQL FULLTEXT index migration (004_add_fulltext_search.sql)
-- Compatible with Supabase / PostgreSQL

-- Add tsvector generated columns for calculations
ALTER TABLE calculations ADD COLUMN IF NOT EXISTS search_vector tsvector
  GENERATED ALWAYS AS (
    to_tsvector('turkish', coalesce(title, '')) ||
    to_tsvector('turkish', coalesce(description, '')) ||
    to_tsvector('turkish', coalesce(keywords, ''))
  ) STORED;

CREATE INDEX IF NOT EXISTS idx_ft_calculations ON calculations USING GIN (search_vector);

-- Add tsvector generated columns for blog_posts
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS search_vector tsvector
  GENERATED ALWAYS AS (
    to_tsvector('turkish', coalesce(title, '')) ||
    to_tsvector('turkish', coalesce(excerpt, '')) ||
    to_tsvector('turkish', coalesce(content, ''))
  ) STORED;

CREATE INDEX IF NOT EXISTS idx_ft_blog_posts ON blog_posts USING GIN (search_vector);

-- Usage with Supabase .textSearch():
-- sb.from('calculations').select().textSearch('search_vector', 'arama terimi', { config: 'turkish' })