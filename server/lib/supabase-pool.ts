import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { setGlobalDispatcher, Agent } from 'undici';
import { logger } from './logger.js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const keepAliveAgent = new Agent({
  connections: 50,
  keepAliveTimeout: 30_000,
  keepAliveMaxTimeout: 60_000,
  headersTimeout: 30_000,
  bodyTimeout: 30_000,
});
setGlobalDispatcher(keepAliveAgent);

// Load environment variables from multiple possible locations
// (.env.local önce — Vite ile uyumlu yerel override önceliği)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPaths = [
  path.resolve(process.cwd(), '.env.local'),
  path.resolve(process.cwd(), '.env'),
  path.resolve(__dirname, '..', '.env.local'),
  path.resolve(__dirname, '..', '.env'),
  path.resolve(__dirname, '..', '..', '.env'),
];

for (const envPath of envPaths) {
  const result = dotenv.config({ path: envPath });
  if (!result.error) break;
}

/**
 * Supabase Connection Pool
 * Manages a single singleton instance of SupabaseClient to prevent connection leaks
 * All storage classes should use this pool instead of creating their own instances
 */
class SupabasePool {
  private static instance: SupabaseClient | null = null;
  private static initialized = false;
  private static readonly maxRetries = 3;
  private static retryCount = 0;

  /**
   * Get pooled Supabase client instance
   * Returns the same instance for all subsequent calls
   */
  static getInstance(): SupabaseClient {
    if (!SupabasePool.instance) {
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

      if (!supabaseUrl || !supabaseKey) {
        throw new Error(
          '❌ Missing Supabase credentials for connection pool!\n' +
            'Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env file',
        );
      }

      SupabasePool.instance = createClient(supabaseUrl, supabaseKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
        global: {
          headers: {
            'User-Agent': 'FinancialCalcPro/1.0',
          },
          // Global dispatcher handles keep-alive via undici setGlobalDispatcher above
        },
      });

      SupabasePool.initialized = true;
      logger.info(
        process.env.SUPABASE_SERVICE_ROLE_KEY
          ? '✅ Supabase connection pool initialized with service role key'
          : '⚠️ Supabase connection pool initialized with anon key fallback',
      );
    }

    return SupabasePool.instance;
  }

  /**
   * Test the connection pool
   */
  static async testConnection(retries = 3): Promise<boolean> {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const client = SupabasePool.getInstance();
        const startTime = Date.now();

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10_000);

        const { error } = await client.from('users').select('id').limit(1);
        clearTimeout(timeoutId);

        if (error) throw error;

        const connectionTime = Date.now() - startTime;
        logger.info(
          `✅ Supabase pool connection verified (${connectionTime}ms, attempt ${attempt}/${retries})`,
        );
        return true;
      } catch (error) {
        logger.error(`❌ Supabase pool connection attempt ${attempt}/${retries} failed:`, error);

        if (attempt < retries) {
          const delay = Math.pow(2, attempt) * 1000;
          logger.info(`🔄 Retrying in ${delay}ms...`);
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }

    return false;
  }

  /**
   * Reset the connection pool (for testing or manual recovery)
   */
  static reset(): void {
    if (SupabasePool.instance) {
      logger.warn('🔄 Resetting Supabase connection pool');
      SupabasePool.instance = null;
      SupabasePool.initialized = false;
      SupabasePool.retryCount = 0;
    }
  }

  /**
   * Get pool statistics
   */
  static getStats() {
    return {
      initialized: SupabasePool.initialized,
      hasInstance: SupabasePool.instance !== null,
      retryCount: SupabasePool.retryCount,
      maxRetries: SupabasePool.maxRetries,
    };
  }

  /**
   * Count active connections (Supabase abstracts this, but we track attempt count)
   */
  static incrementRetryCount(): void {
    SupabasePool.retryCount++;
    if (SupabasePool.retryCount > SupabasePool.maxRetries) {
      logger.warn('⚠️ Connection retry limit exceeded');
      SupabasePool.retryCount = 0;
    }
  }

  /**
   * Cleanup pool on application shutdown
   */
  static async cleanup(): Promise<void> {
    if (SupabasePool.instance) {
      logger.info('🔌 Cleaning up Supabase connection pool');
      // Supabase client doesn't have explicit close, but we can clear reference
      SupabasePool.instance = null;
      SupabasePool.initialized = false;
    }
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  await SupabasePool.cleanup();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await SupabasePool.cleanup();
  process.exit(0);
});

export default SupabasePool;
