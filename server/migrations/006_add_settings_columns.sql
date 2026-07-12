-- Migration: Add enhanced settings columns to site_settings table
-- Run this to add theme_settings, ui_settings, and additional social media columns

-- Add theme_settings JSON column
ALTER TABLE site_settings
ADD COLUMN theme_settings TEXT NULL COMMENT 'Theme settings (colors, typography, dark mode)';

-- Add ui_settings JSON column
ALTER TABLE site_settings
ADD COLUMN ui_settings TEXT NULL COMMENT 'UI settings (animations, glassmorphism, shadows)';

-- Add YouTube social column
ALTER TABLE site_settings
ADD COLUMN social_youtube VARCHAR(255) NULL COMMENT 'YouTube profile URL';

-- Add TikTok social column
ALTER TABLE site_settings
ADD COLUMN social_tiktok VARCHAR(255) NULL COMMENT 'TikTok profile URL';

-- Add GitHub social column
ALTER TABLE site_settings
ADD COLUMN social_github VARCHAR(255) NULL COMMENT 'GitHub profile URL';

-- Add Telegram social column
ALTER TABLE site_settings
ADD COLUMN social_telegram VARCHAR(255) NULL COMMENT 'Telegram channel URL';

-- Add WhatsApp social column
ALTER TABLE site_settings
ADD COLUMN social_whatsapp VARCHAR(255) NULL COMMENT 'WhatsApp contact URL';

-- Add hero badge text
ALTER TABLE site_settings
ADD COLUMN hero_badge_text VARCHAR(100) NULL COMMENT 'Hero section badge text';

-- Add hero title 1
ALTER TABLE site_settings
ADD COLUMN hero_title1 VARCHAR(255) NULL COMMENT 'Hero section first title';

-- Add hero title 2
ALTER TABLE site_settings
ADD COLUMN hero_title2 VARCHAR(255) NULL COMMENT 'Hero section second title';

-- Add hero description
ALTER TABLE site_settings
ADD COLUMN hero_description TEXT NULL COMMENT 'Hero section description';

-- Add SEO keywords
ALTER TABLE site_settings
ADD COLUMN meta_keywords VARCHAR(500) NULL COMMENT 'SEO keywords';

-- Add OG Image URL
ALTER TABLE site_settings
ADD COLUMN og_image VARCHAR(500) NULL COMMENT 'Open Graph image URL';

-- Add Twitter handle
ALTER TABLE site_settings
ADD COLUMN twitter_handle VARCHAR(100) NULL COMMENT 'Twitter account handle';

-- Add site language
ALTER TABLE site_settings
ADD COLUMN site_language VARCHAR(10) DEFAULT 'tr' NULL COMMENT 'Site language code';

-- Add currency
ALTER TABLE site_settings
ADD COLUMN site_currency VARCHAR(10) DEFAULT 'TRY' NULL COMMENT 'Default currency code';

-- Add date format
ALTER TABLE site_settings
ADD COLUMN date_format VARCHAR(50) NULL COMMENT 'Date format string';

-- Add working hours
ALTER TABLE site_settings
ADD COLUMN working_hours VARCHAR(100) NULL COMMENT 'Working hours description';

-- Add city
ALTER TABLE site_settings
ADD COLUMN contact_city VARCHAR(100) NULL COMMENT 'City for contact info';

-- Add country
ALTER TABLE site_settings
ADD COLUMN contact_country VARCHAR(100) NULL COMMENT 'Country for contact info';

-- Add timezone
ALTER TABLE site_settings
ADD COLUMN site_timezone VARCHAR(50) DEFAULT 'Europe/Istanbul' NULL COMMENT 'Site timezone';
