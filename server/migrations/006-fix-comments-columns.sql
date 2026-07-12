-- Fix comments table column names to match application expectations
-- The app uses author_name and author_email but Supabase table has name and email

-- Option 1: Rename columns (preferred, keeps data)
ALTER TABLE comments RENAME COLUMN name TO author_name;
ALTER TABLE comments RENAME COLUMN email TO author_email;

-- Option 2: If columns don't exist at all, add them
-- ALTER TABLE comments ADD COLUMN IF NOT EXISTS author_name VARCHAR(255);
-- ALTER TABLE comments ADD COLUMN IF NOT EXISTS author_email VARCHAR(255);
