import { SupabaseClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import SupabasePool from './lib/supabase-pool.js';
import { logger } from './lib/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Try multiple paths for different environments
const envPaths = [
  path.resolve(process.cwd(), '.env'),
  path.resolve(__dirname, '..', '.env'),
  path.resolve(__dirname, '..', '..', '.env'),
];

let envLoaded = false;
for (const envPath of envPaths) {
  const result = dotenv.config({ path: envPath });
  if (!result.error) {
    envLoaded = true;
    break;
  }
}

if (!envLoaded) {
  logger.warn('⚠️  .env file not found in expected locations');
}

// Lazy credential validation - prevents crash at module import time
// Credentials are validated when getSupabase() is first called (via SupabasePool)
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  logger.warn('⚠️  Supabase credentials not found at startup. Will retry on first database call.');
  logger.warn('SUPABASE_URL:', supabaseUrl ? '✅ SET' : '❌ MISSING');
  logger.warn(
    'SUPABASE_SERVICE_ROLE_KEY or SUPABASE_ANON_KEY:',
    supabaseKey ? '✅ SET' : '❌ MISSING',
  );
  logger.warn('Environment:', process.env.NODE_ENV);
}

// Use singleton pool instead of creating multiple instances
export function getSupabase(): SupabaseClient {
  return SupabasePool.getInstance();
}

export async function testConnection(retries = 3): Promise<boolean> {
  return SupabasePool.testConnection(retries);
}

export async function initializeDatabase() {
  try {
    const connected = await testConnection();
    if (!connected) {
      throw new Error('Supabase connection failed');
    }
    logger.info('✅ Database initialized successfully');
    return true;
  } catch (error) {
    logger.error('❌ Database initialization error:', error);
    return false;
  }
}
