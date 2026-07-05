import { createClient } from '@supabase/supabase-js';
import { logger } from './logger.js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl) {
  logger.warn('SUPABASE_URL is not set. Supabase Auth integration will not work.');
}

if (!supabaseServiceRoleKey) {
  logger.warn(
    'SUPABASE_SERVICE_ROLE_KEY is not set. Supabase Auth admin operations will not work.',
  );
}

if (!supabaseAnonKey) {
  logger.warn('SUPABASE_ANON_KEY is not set. Supabase Auth anon client will not work.');
}

/**
 * Supabase admin client (service role). Use only in trusted server contexts.
 */
export const supabaseAdmin = createClient(
  supabaseUrl || 'https://invalid-project.supabase.co',
  supabaseServiceRoleKey || 'invalid-service-role-key',
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  },
);

/**
 * Supabase anon client for public/unauthenticated operations.
 */
export const supabaseAnon = createClient(
  supabaseUrl || 'https://invalid-project.supabase.co',
  supabaseAnonKey || 'invalid-anon-key',
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  },
);
