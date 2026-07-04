@echo off
REM Reset Admin Password Script
REM Reads SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from .env.local (do NOT hardcode keys here).
if not exist .env.local (
  echo .env.local not found. Create it with SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first.
  exit /b 1
)
for /f "usebackq tokens=1,2 delims==" %%a in (".env.local") do (
  set "%%a=%%b"
)
if "%SUPABASE_SERVICE_ROLE_KEY%"=="" (
  echo SUPABASE_SERVICE_ROLE_KEY missing in .env.local
  exit /b 1
)
npx tsx scripts/reset-admin-direct.mjs FinancialCalc2026! admin
