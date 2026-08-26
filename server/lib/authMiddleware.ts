import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from './auth.js';
import {
  createSupabaseClient,
  getSupabase,
  runWithServiceRole,
  runWithSupabase,
} from '../database.js';
import { supabaseAdmin } from './supabaseAuth.js';

const DEV_BYPASS_AUTH =
  process.env.NODE_ENV === 'development' && process.env.DEV_BYPASS_AUTH === 'true';

if (process.env.NODE_ENV === 'production' && process.env.DEV_BYPASS_AUTH === 'true') {
  throw new Error('DEV_BYPASS_AUTH cannot be true in production');
}

interface AuthenticatedUser {
  userId: string;
  role: string;
  email: string;
  [key: string]: unknown;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

export interface RolePermissions {
  [role: string]: string[];
}

const PERMISSIONS: RolePermissions = {
  admin: ['*'],
  editor: [
    'read:categories',
    'read:calculations',
    'write:calculations',
    'read:blog',
    'write:blog',
    'read:comments',
    'write:comments',
    'read:feedback',
    'read:media',
    'write:media',
    'read:analytics',
  ],
  moderator: [
    'read:categories',
    'read:calculations',
    'read:blog',
    'write:blog',
    'read:comments',
    'write:comments',
    'read:feedback',
    'read:media',
  ],
  viewer: ['read:categories', 'read:calculations', 'read:blog', 'read:comments', 'read:feedback'],
};

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  if (DEV_BYPASS_AUTH) {
    (req as AuthenticatedRequest).user = {
      userId: 'dev-admin',
      role: 'admin',
      email: 'dev@localhost',
    };
    return next();
  }

  let token: string | undefined;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7);
  } else if (req.cookies?.accessToken || req.cookies?.access_token) {
    token = req.cookies.accessToken || req.cookies.access_token;
  }

  if (!token) {
    res.status(401).json({
      success: false,
      error: {
        code: 'NO_TOKEN',
        message: 'Authentication required',
      },
    });
    return;
  }

  try {
    // Try legacy custom JWT first for backward compatibility
    // verifyAccessToken is now async (checks token blacklist for revoked tokens)
    const decodedToken = await verifyAccessToken(token);
    if (decodedToken) {
      (req as AuthenticatedRequest).user = {
        userId: decodedToken.userId,
        role: decodedToken.role,
        email: '',
      };
      return next();
    }

    // Fall back to Supabase Auth session token
    const {
      data: { user },
      error: authError,
    } = await supabaseAdmin.auth.getUser(token);

    if (authError || !user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_TOKEN',
          message: 'Invalid or expired token',
        },
      });
      return;
    }

    // SECURITY: Never trust user_metadata.role — it's user-writable.
    // Look up the authoritative role from the users table via service-role.
    let dbRole = 'user';
    try {
      const { data: dbUser } = await runWithServiceRole(() => {
        const sb = getSupabase();
        return sb.from('users').select('role').eq('id', user.id).single();
      });
      if (dbUser?.role) dbRole = dbUser.role;
    } catch {
      // Fallback: use app_metadata.role (service-role write-only)
      dbRole = (user.app_metadata?.role as string) || 'user';
    }

    (req as AuthenticatedRequest).user = {
      userId: user.id,
      role: dbRole,
      email: user.email || '',
    };

    next();
  } catch {
    res.status(500).json({
      success: false,
      error: {
        code: 'AUTH_ERROR',
        message: 'Authentication service error',
      },
    });
  }
}

export function requireRole(...allowedRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const authReq = req as AuthenticatedRequest;
    if (!authReq.user) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required',
        code: 'NO_USER',
      });
      return;
    }

    if (!allowedRoles.includes(authReq.user.role)) {
      res.status(403).json({
        success: false,
        error: {
          code: 'INSUFFICIENT_ROLE',
          message: 'Insufficient permissions',
        },
      });
      return;
    }

    next();
  };
}

export function requirePermission(...requiredPermissions: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const authReq = req as AuthenticatedRequest;
    if (!authReq.user) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required',
        code: 'NO_USER',
      });
      return;
    }

    const userPermissions = PERMISSIONS[authReq.user.role] || [];

    if (userPermissions.includes('*')) {
      next();
      return;
    }

    const hasPermission = requiredPermissions.every((permission) =>
      userPermissions.includes(permission),
    );

    if (!hasPermission) {
      res.status(403).json({
        success: false,
        error: {
          code: 'INSUFFICIENT_PERMISSION',
          message: 'Insufficient permissions',
          details: { required: requiredPermissions },
        },
      });
      return;
    }

    next();
  };
}

export async function optionalAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authReq = req as AuthenticatedRequest;
  let token: string | undefined;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7);
  } else if (req.cookies?.accessToken || req.cookies?.access_token) {
    token = req.cookies.accessToken || req.cookies.access_token;
  }

  if (token) {
    try {
      // Try legacy custom JWT first for backward compatibility
      const decodedToken = await verifyAccessToken(token);
      if (decodedToken) {
        authReq.user = {
          userId: decodedToken.userId,
          role: decodedToken.role,
          email: '',
        };
        return next();
      }

      const {
        data: { user },
      } = await supabaseAdmin.auth.getUser(token);

      if (user) {
        // SECURITY: Look up authoritative role from users table, never trust user_metadata
        let dbRole = 'user';
        try {
          const { data: dbUser } = await runWithServiceRole(() => {
            const sb = getSupabase();
            return sb.from('users').select('role').eq('id', user.id).single();
          });
          if (dbUser?.role) dbRole = dbUser.role;
        } catch {
          dbRole = (user.app_metadata?.role as string) || 'user';
        }

        authReq.user = {
          userId: user.id,
          role: dbRole,
          email: user.email || '',
        };
      }
    } catch {
      // Silent fail for optional auth
    }
  }

  next();
}

export function getUserPermissions(role: string): string[] {
  return PERMISSIONS[role] || [];
}

/**
 * Bind a request-scoped Supabase client to the current request so that
 * downstream storage calls use the current user's token and Supabase RLS
 * policies are enforced.
 */
export function bindSupabaseClient(req: Request, res: Response, next: NextFunction): void {
  let token: string | undefined;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7);
  } else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }

  const client = createSupabaseClient(token);
  runWithSupabase(client, next);
}

export function hasPermission(role: string, permission: string): boolean {
  const userPermissions = PERMISSIONS[role] || [];
  return userPermissions.includes('*') || userPermissions.includes(permission);
}
