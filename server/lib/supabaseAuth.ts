import { createClient, type Session, type User as SupabaseUser } from '@supabase/supabase-js';
import { logger } from './logger.js';
import { storage } from '../storage/index.js';
import { verifyPassword, getUserByUsernameWithPassword } from './auth.js';
import type { User } from '@shared/schema';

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

export interface SupabaseAuthResult {
  session: Session;
  supabaseUser: SupabaseUser;
  appUser: User;
}

/**
 * Authenticate an application user against Supabase Auth.
 * If the user exists in the local users table but not in Supabase Auth,
 * creates the Supabase Auth user on the fly and then signs in.
 */
export async function signInWithSupabaseAuth(
  username: string,
  password: string,
): Promise<SupabaseAuthResult | null> {
  const appUser = await getUserByUsernameWithPassword(username);
  if (!appUser || !appUser.isActive) {
    return null;
  }

  if (!appUser.passwordHash) {
    logger.error('User missing password hash', { username });
    return null;
  }

  const { valid } = await verifyPassword(password, appUser.passwordHash);
  if (!valid) {
    return null;
  }

  if (!appUser.email) {
    logger.error('Cannot sign in with Supabase Auth without email', { userId: appUser.id });
    return null;
  }

  let signIn = await supabaseAnon.auth.signInWithPassword({
    email: appUser.email,
    password,
  });

  if (signIn.error?.message?.includes('Invalid login credentials')) {
    const createResult = await supabaseAdmin.auth.admin.createUser({
      email: appUser.email,
      password,
      id: appUser.id,
      email_confirm: true,
      user_metadata: {
        role: appUser.role,
        username: appUser.username,
      },
    });

    if (createResult.error) {
      logger.error('Failed to create Supabase Auth user:', createResult.error);
      return null;
    }

    signIn = await supabaseAnon.auth.signInWithPassword({
      email: appUser.email,
      password,
    });
  }

  if (signIn.error || !signIn.data.session || !signIn.data.user) {
    logger.error('Supabase Auth sign in failed:', signIn.error);
    return null;
  }

  await storage.updateUserLastLogin(appUser.id);

  return {
    session: signIn.data.session,
    supabaseUser: signIn.data.user,
    appUser,
  };
}

/**
 * Refresh a Supabase Auth session using a refresh token.
 */
export async function refreshSupabaseSession(refreshToken: string): Promise<Session | null> {
  const { data, error } = await supabaseAnon.auth.refreshSession({
    refresh_token: refreshToken,
  });
  if (error || !data.session) {
    logger.error('Supabase Auth refresh failed:', error);
    return null;
  }
  return data.session;
}

/**
 * Sign out a Supabase Auth session.
 */
export async function signOutSupabaseAuth(token?: string): Promise<void> {
  if (!token) return;
  try {
    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (!error && data.user) {
      await supabaseAdmin.auth.admin.signOut(data.user.id);
    }
  } catch (e) {
    logger.warn(
      'Failed to sign out Supabase Auth session:',
      e instanceof Error ? e.message : String(e),
    );
  }
}
