import { Response, NextFunction } from 'express';
import { UserRole } from '../../../database/drizzle/schema/index.js';
import type { AuthenticatedRequest } from './auth.middleware.js';

export type AllowedRoles = readonly UserRole[];

/**
 * Role-based authorization guard
 * Requires authenticated user to have one of the specified roles
 */
export function roleGuard(...allowedRoles: AllowedRoles) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const roleString = req.user.role as string;
    const allowedRoleStrings = allowedRoles as unknown as string[];

    if (!allowedRoleStrings.includes(roleString)) {
      res.status(403).json({
        error: 'Insufficient permissions',
        requiredRoles: allowedRoles,
        currentRole: req.user.role,
      });
      return;
    }

    next();
  };
}

/**
 * Admin-only guard
 */
export const adminGuard = roleGuard(UserRole.ADMIN);

/**
 * Editor and above guard
 */
export const editorGuard = roleGuard(UserRole.ADMIN, UserRole.EDITOR);

/**
 * Authenticated user guard (any role)
 */
export const authenticatedGuard = roleGuard(
  UserRole.ADMIN,
  UserRole.EDITOR,
  UserRole.USER,
  UserRole.VIEWER,
);

export default roleGuard;
