import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { AsyncLocalStorage } from 'async_hooks';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import SupabasePool from './lib/supabase-pool.js';
import { logger } from './lib/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Try multiple paths for different environments.
// .env.local önce denenir (Vite ile uyumlu: yerel override kazanır).
const envPaths = [
  path.resolve(process.cwd(), '.env.local'),
  path.resolve(process.cwd(), '.env'),
  path.resolve(__dirname, '..', '.env.local'),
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
// Per-request RLS client context. When set, getSupabase() returns this client
// instead of the global service-role pool so that Supabase RLS policies run
// against the current user's token.
const supabaseContext = new AsyncLocalStorage<SupabaseClient>();

export function getSupabase(): SupabaseClient {
  const client = supabaseContext.getStore();
  if (!client) {
    throw new Error(
      'No request-scoped Supabase client found. ' +
        'Make sure bindSupabaseClient middleware is active or wrap the call with runWithServiceRole().',
    );
  }
  return client;
}

/**
 * Create a request-scoped Supabase client that sends the user's access token.
 * Supabase applies RLS policies based on this token.
 */
export function createSupabaseClient(authToken?: string): SupabaseClient {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_ANON_KEY for RLS client');
  }

  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    global: {
      headers: authToken
        ? {
            Authorization: `Bearer ${authToken}`,
            'User-Agent': 'FinancialCalcPro/1.0',
          }
        : {
            'User-Agent': 'FinancialCalcPro/1.0',
          },
    },
  });
}

/**
 * Run the callback with a request-scoped Supabase client.
 */
export function runWithSupabase<T>(client: SupabaseClient, callback: () => T): T {
  return supabaseContext.run(client, callback);
}

/**
 * Get the service-role Supabase client directly (for background workers, seeding, etc.)
 */
export function getServiceRoleClient(): SupabaseClient {
  return SupabasePool.getInstance();
}

/**
 * Execute a callback with the service-role context, so that `getSupabase()`
 * returns a client with full database privileges (bypasses RLS).
 */
export function runWithServiceRole<T>(callback: () => T): T {
  return supabaseContext.run(SupabasePool.getInstance(), callback);
}

/**
 * Execute a Supabase RPC call atomically via a service-role client.
 * If the RPC fails (e.g. migration not yet applied or transient network
 * error), the call is retried up to `retries` times before falling back to
 * the provided fallback function (also running with service-role privileges).
 */
export async function runRpcWithFallback<T>(
  rpcName: string,
  rpcArgs: Record<string, unknown>,
  fallback: () => Promise<T>,
  logTag: string,
  retries = 0,
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await runWithServiceRole(async () => {
        const sb = getSupabase();
        const { data, error } = await sb.rpc(rpcName, rpcArgs);
        if (error) throw error;
        return data as T;
      });
    } catch (rpcError) {
      lastError = rpcError;
      if (attempt < retries) {
        logger.debug(`[${logTag}] RPC ${rpcName} failed (attempt ${attempt + 1}), retrying`, {
          error: rpcError instanceof Error ? rpcError.message : String(rpcError),
        });
      }
    }
  }

  logger.debug(`[${logTag}] RPC ${rpcName} failed, using fallback`, {
    error: lastError instanceof Error ? lastError.message : String(lastError),
  });
  try {
    return await runWithServiceRole(fallback);
  } catch {
    return undefined as unknown as T;
  }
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
