/**
 * Social Auth Controller
 * Handles OAuth2 authentication endpoints for Google and GitHub
 */
import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { socialAuthService } from '../services/social-auth.service.js';
import { googleStrategy } from '../strategies/google.strategy.js';
import { githubStrategy } from '../strategies/github.strategy.js';
import config from '../../../config/index.js';
import { logger } from '../../../shared/utils/logger.js';
import { disconnectProviderSchema } from '../dto/social-auth.dto.js';

// Use the global Request type which now includes user info
type AuthRequest = Request;

/**
 * Generate secure state parameter for CSRF protection
 */
function generateState(): string {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Store state in session or cookies for validation
 */
function storeState(res: Response, state: string): void {
  // Store state in signed cookie
  const cookieOptions = {
    httpOnly: true,
    secure: config.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    maxAge: 10 * 60 * 1000, // 10 minutes
  };

  res.cookie('oauth_state', state, cookieOptions);
}

/**
 * Validate state parameter
 */
function validateState(req: AuthRequest, expectedState: string): boolean {
  const cookieState = req.cookies?.oauth_state;
  if (!cookieState || cookieState !== expectedState) {
    logger.warn('Invalid OAuth state', { expected: expectedState, received: cookieState });
    return false;
  }
  return true;
}

/**
 * Clear state cookie
 */
function clearState(res: Response): void {
  res.clearCookie('oauth_state');
}

/**
 * Redirect to Google OAuth
 * GET /auth/google
 */
export async function googleAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const state = generateState();
    storeState(res, state);

    const authUrl = googleStrategy.getAuthorizationUrl(state);
    res.redirect(authUrl);
  } catch (error) {
    next(error);
  }
}

/**
 * Google OAuth callback
 * GET /auth/google/callback
 */
export async function googleCallback(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { code, state, error } = req.query;

    // Check for OAuth errors
    if (error) {
      logger.warn('Google OAuth error', { error });
      return res.redirect(`${config.SITE_URL}/login?error=${encodeURIComponent(error as string)}`);
    }

    if (!code || typeof code !== 'string') {
      return res.redirect(`${config.SITE_URL}/login?error=auth_code_missing`);
    }

    // Validate state
    if (!validateState(req, state as string)) {
      return res.redirect(`${config.SITE_URL}/login?error=invalid_state`);
    }

    clearState(res);

    // Handle the social login
    const result = await socialAuthService.handleSocialLogin('google', code);

    // Redirect to frontend with tokens
    const redirectUrl = new URL(`${config.SITE_URL}/auth/callback`);
    redirectUrl.searchParams.set('accessToken', result.accessToken);
    redirectUrl.searchParams.set('refreshToken', result.refreshToken);
    redirectUrl.searchParams.set('isNewUser', String(result.isNewUser));
    redirectUrl.searchParams.set('provider', 'google');

    res.redirect(redirectUrl.toString());
  } catch (error) {
    logger.error('Google OAuth callback error', { error });
    next(error);
  }
}

/**
 * Redirect to GitHub OAuth
 * GET /auth/github
 */
export async function githubAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const state = generateState();
    storeState(res, state);

    const authUrl = githubStrategy.getAuthorizationUrl(state);
    res.redirect(authUrl);
  } catch (error) {
    next(error);
  }
}

/**
 * GitHub OAuth callback
 * GET /auth/github/callback
 */
export async function githubCallback(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { code, state, error } = req.query;

    // Check for OAuth errors
    if (error) {
      logger.warn('GitHub OAuth error', { error });
      return res.redirect(`${config.SITE_URL}/login?error=${encodeURIComponent(error as string)}`);
    }

    if (!code || typeof code !== 'string') {
      return res.redirect(`${config.SITE_URL}/login?error=auth_code_missing`);
    }

    // Validate state
    if (!validateState(req, state as string)) {
      return res.redirect(`${config.SITE_URL}/login?error=invalid_state`);
    }

    clearState(res);

    // Handle the social login
    const result = await socialAuthService.handleSocialLogin('github', code);

    // Redirect to frontend with tokens
    const redirectUrl = new URL(`${config.SITE_URL}/auth/callback`);
    redirectUrl.searchParams.set('accessToken', result.accessToken);
    redirectUrl.searchParams.set('refreshToken', result.refreshToken);
    redirectUrl.searchParams.set('isNewUser', String(result.isNewUser));
    redirectUrl.searchParams.set('provider', 'github');

    res.redirect(redirectUrl.toString());
  } catch (error) {
    logger.error('GitHub OAuth callback error', { error });
    next(error);
  }
}

/**
 * Get connected social accounts
 * GET /auth/social/accounts
 */
export async function getConnectedAccounts(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const accounts = await socialAuthService.getConnectedAccounts(req.user.id);
    res.json({ accounts });
  } catch (error) {
    next(error);
  }
}

/**
 * Disconnect social account
 * POST /auth/social/disconnect/:provider
 */
export async function disconnectSocialAccount(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const provider = req.params.provider as 'google' | 'github';
    await socialAuthService.disconnectSocialAccount(req.user.id, provider);
    res.json({ success: true, message: `${provider} account disconnected` });
  } catch (error) {
    next(error);
  }
}
