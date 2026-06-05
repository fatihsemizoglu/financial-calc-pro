// ============================================================================
// Authentication Middleware
// JWT verification and role-based access control
// ============================================================================

import { Request, Response, NextFunction } from 'express';
import { verifyToken, DecodedToken } from '../../core/auth/auth.service.js';
import { logger } from '../../shared/logger.js';

// Extend Express Request
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

// User roles
export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
  GUEST = 'guest',
}

// Authenticate JWT token
export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  
  if (!authHeader) {
    res.status(401).json({
      success: false,
      error: 'Authorization header missing',
      code: 'UNAUTHORIZED',
    });
    return;
  }
  
  const [type, token] = authHeader.split(' ');
  
  if (type !== 'Bearer' || !token) {
    res.status(401).json({
      success: false,
      error: 'Invalid authorization format',
      code: 'INVALID_TOKEN_FORMAT',
    });
    return;
  }
  
  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    logger.warn('Token verification failed', { error, path: req.path });
    res.status(401).json({
      success: false,
      error: 'Invalid or expired token',
      code: 'TOKEN_EXPIRED',
    });
  }
}

// Optional authentication (doesn't fail if no token)
export function optionalAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  
  if (!authHeader) {
    next();
    return;
  }
  
  const [type, token] = authHeader.split(' ');
  
  if (type !== 'Bearer' || !token) {
    next();
    return;
  }
  
  try {
    const decoded = verifyToken(token);
    req.user = decoded;
  } catch {
    // Ignore errors for optional auth
  }
  
  next();
}

// Check if user has required role
export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required',
        code: 'AUTH_REQUIRED',
      });
      return;
    }
    
    if (!roles.includes(req.user.role as UserRole)) {
      res.status(403).json({
        success: false,
        error: 'Insufficient permissions',
        code: 'FORBIDDEN',
        requiredRoles: roles,
      });
      return;
    }
    
    next();
  };
}

// Check if user is admin
export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  requireRole(UserRole.ADMIN)(req, res, next);
}

// Check if user is authenticated (not guest)
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: 'Authentication required',
      code: 'AUTH_REQUIRED',
    });
    return;
  }
  
  next();
}

export default {
  authenticate,
  optionalAuth,
  requireRole,
  requireAdmin,
  requireAuth,
  UserRole,
};
