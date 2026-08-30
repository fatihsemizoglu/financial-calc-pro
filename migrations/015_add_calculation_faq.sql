-- 015: Calculations tablosuna FAQ desteği (FAQPage structured data / rich results)
-- faq: [{ question: string, answer: string }, ...] — max 10 önerilir (Google limiti)
ALTER TABLE calculations ADD COLUMN IF NOT EXISTS faq JSONB;

-- Kolon üzerine GIN index (faq içeriğinde arama yapılacaksa ileride faydalı)
CREATE INDEX IF NOT EXISTS idx_calculations_faq ON calculations USING GIN (faq);
