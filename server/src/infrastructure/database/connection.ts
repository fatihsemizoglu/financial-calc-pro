import { createClient, SupabaseClient } from '@supabase/supabase-js';

let pool: SupabaseClient | null = null;

export async function initializeDatabase(): Promise<SupabaseClient> {
  if (pool) return pool;

  const supabaseUrl = process.env.SUPABASE_URL || 'https://dkhbhrxpkfztkamyiddr.supabase.co';
  const supabaseKey =
    process.env.SUPABASE_ANON_KEY ||
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRraGJocnhwa2Z6dGthbXlpZGRyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY1NTE2NzYsImV4cCI6MjA4MjEyNzY3Nn0.FORmc2XTaYtxD8wjDH2svwTHKfAYF8eX7cNXjF-SeZ0';

  pool = createClient(supabaseUrl, supabaseKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  return pool;
}

export function getPool(): SupabaseClient {
  if (!pool) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return pool;
}

export async function closeDatabase(): Promise<void> {
  pool = null;
}

export default { initializeDatabase, getPool, closeDatabase };
