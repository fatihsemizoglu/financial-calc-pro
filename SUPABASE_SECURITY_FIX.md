# Supabase Security Fix — RLS Disabled / Sensitive Columns Exposed

Bu çalışma Supabase uyarılarını hedefler:

- `rls_disabled_in_public`
- `sensitive_columns_exposed`

## Uygulama

1. Supabase Dashboard → **SQL Editor** açın.
2. `migrations/005_fix_supabase_rls_security.sql` dosyasının tamamını çalıştırın.
3. Backend ortam değişkenlerine mutlaka ekleyin:

```env
SUPABASE_SERVICE_ROLE_KEY=...
```

Backend artık mümkünse service role key ile çalışır. `SUPABASE_ANON_KEY` yalnızca fallback olarak kalmıştır.

## Ne değişti?

- Bilinen public uygulama tablolarında RLS etkinleştirildi ve zorlandı.
- `anon` / `authenticated` için eski geniş `GRANT ALL` yetkileri geri alındı.
- `users`, `feedback`, `refresh_tokens`, `password_reset_tokens` gibi hassas tablolar public okumaya kapatıldı.
- İçerik tablolarında yalnızca güvenli public okuma policy’leri bırakıldı.
- `server/disable_rls_for_admin.sql` artık RLS kapatmaz; uyarı döndürür.

## Doğrulama sorguları

```sql
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;
```

```sql
SELECT grantee, table_name, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND grantee IN ('anon', 'authenticated')
ORDER BY table_name, grantee, privilege_type;
```

`users`, `feedback`, `refresh_tokens`, `password_reset_tokens` gibi hassas tablolarda `anon` için `SELECT` görünmemelidir.
