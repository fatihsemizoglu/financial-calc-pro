import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service.js';
import type { AuthUser } from '../types/auth.types.js';

declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

export type AuthenticatedRequest = Request;

export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      res.status(401).json({ error: 'No authorization header' });
      return;
    }

    const [type, token] = authHeader.split(' ');

    if (type !== 'Bearer' || !token) {
      res.status(401).json({ error: 'Invalid authorization format' });
      return;
    }

    const user = await authService.getUserFromToken(token);

    if (!user) {
      res.status(401).json({ error: 'Invalid or expired token' });
      return;
    }

    req.user = user as any;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Authentication failed' });
  }
}

/**
 * Optional authentication middleware
 * Attaches user if token is valid, but doesn't fail if not
 */
export async function optionalAuthMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      next();
      return;
    }

    const [type, token] = authHeader.split(' ');

    if (type === 'Bearer' && token) {
      const user = await authService.getUserFromToken(token);
      if (user) {
        req.user = user as any;
      }
    }

    next();
  } catch {
    next();
  }
}

export default authMiddleware;
