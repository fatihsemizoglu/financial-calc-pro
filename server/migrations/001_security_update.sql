-- FinancialCalcPro Security Migration
-- Plan C: Add password hashing columns and migrate existing passwords
-- Run this script on your MySQL database

-- ============================================
-- STEP 1: Add new columns for password hashing
-- ============================================

ALTER TABLE users ADD COLUMN salt VARCHAR(255) NULL;
ALTER TABLE users ADD COLUMN password_hash VARCHAR(255) NULL;

-- ============================================
-- STEP 2: Migrate existing admin password
-- The default admin user has password 'admin123'
-- We'll hash it with scrypt (same as server implementation)
-- 
-- Salt: random 32-byte hex string
-- Hash: scrypt(password + pepper, salt, N=16384, r=8, p=1, dkLen=64)
-- ============================================

-- Generate salt and hash for admin123
-- This is a placeholder - run the Node.js migration script for real values
-- The server will handle password verification using the new auth system

-- ============================================
-- STEP 3: Verify migration
-- ============================================

-- Check if columns were added
SELECT id, username, salt, password_hash FROM users WHERE username = 'admin';

-- Expected result after migration:
-- id | username | salt | password_hash
-- xxx| admin    | xxx  | xxx

-- ============================================
-- NOTE: After running this SQL, run the Node.js
-- migration script to hash the existing password:
-- node server/migrate-passwords.js
-- ============================================
