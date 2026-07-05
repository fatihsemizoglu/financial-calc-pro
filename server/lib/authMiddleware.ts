import { Request, Response, NextFunction } from 'express';
import { createClient } from '@supabase/supabase-js';
import { verifyAccessToken } from './auth.js';
import { createSupabaseClient, runWithSupabase } from '../database.js';

const supabaseUrl = process.env.SUPABASE_URL || 'https://dkhbhrxpkfztkamyiddr.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const DEV_BYPASS_AUTH =
  process.env.NODE_ENV === 'development' && process.env.DEV_BYPASS_AUTH === 'true';

if (process.env.NODE_ENV === 'production' && process.env.DEV_BYPASS_AUTH === 'true') {
  throw new Error('DEV_BYPASS_AUTH cannot be true in production');
}

interface AuthenticatedUser {
  userId: string;
  role: string;
  email: string;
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
      error: 'Unauthorized',
      message: 'Authentication required',
      code: 'NO_TOKEN',
    });
    return;
  }

  try {
    const decodedToken = verifyAccessToken(token);
    if (decodedToken) {
      (req as AuthenticatedRequest).user = {
        userId: decodedToken.userId,
        role: decodedToken.role,
        email: '',
      };
      return next();
    }

    const {
      data: { user },
      error: authError,
    } = await supabaseAdmin.auth.getUser(token);

    if (authError || !user) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid or expired token',
        code: 'INVALID_TOKEN',
      });
      return;
    }

    (req as AuthenticatedRequest).user = {
      userId: user.id,
      role: user.user_metadata?.role || 'user',
      email: user.email || '',
    };

    next();
  } catch {
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Authentication service error',
      code: 'AUTH_ERROR',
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
        error: 'Forbidden',
        message: 'Insufficient permissions',
        code: 'INSUFFICIENT_ROLE',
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
        error: 'Forbidden',
        message: 'Insufficient permissions',
        code: 'INSUFFICIENT_PERMISSION',
        required: requiredPermissions,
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
      const decodedToken = verifyAccessToken(token);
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
        authReq.user = {
          userId: user.id,
          role: user.user_metadata?.role || 'user',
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
