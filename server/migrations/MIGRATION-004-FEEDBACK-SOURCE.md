# Feedback Source Column Migration

## SQL to Run in Supabase SQL Editor

Go to: https://app.supabase.com/project/YOUR_PROJECT/sql

Run this SQL:

```sql
-- Add source column to feedback table if it doesn't exist
ALTER TABLE feedback ADD COLUMN IF NOT EXISTS source VARCHAR(50);

-- Set default source for existing records that have NULL
UPDATE feedback SET source = 'iletisim' WHERE source IS NULL;
```

## What This Does

1. Adds a `source` column to track where the message came from:
   - `iletisim` - Contact page
   - `hesaplama` - Calculation detail page
   - `blog` - Blog detail page

2. Sets existing messages to `iletisim` as default

## After Migration

The admin panel will show:

- **Kategori** column with color-coded badges (Genel, Öneri, İstek, Şikayet, Yardım, İş Birliği)
- **Kaynak** column showing where the message originated (📧 İletişim, 🔢 Hesaplama, 📝 Blog)
