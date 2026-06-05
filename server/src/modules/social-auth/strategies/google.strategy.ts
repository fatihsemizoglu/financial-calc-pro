/**
 * Google OAuth2 Strategy
 * Implements Google OAuth2 flow without passport strategy dependencies
 */
import type { SocialProfile } from '../types/social-auth.types.js';
import { logger } from '../../../shared/utils/logger.js';

export interface GoogleOAuthConfig {
  clientId: string;
  clientSecret: string;
  callbackUrl: string;
}

export interface GoogleTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  scope: string;
}

export interface GoogleUserInfo {
  id: string;
  email: string;
  verified_email: boolean;
  name: string;
  given_name: string;
  family_name: string;
  picture: string;
  locale: string;
}

export class GoogleStrategy {
  private config: GoogleOAuthConfig;

  constructor() {
    this.config = {
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      callbackUrl:
        process.env.GOOGLE_CALLBACK_URL ||
        'https://financialcalcpro.vercel.app/auth/google/callback',
    };
  }

  /**
   * Generate authorization URL for Google OAuth
   */
  getAuthorizationUrl(state: string): string {
    const params = new URLSearchParams({
      client_id: this.config.clientId,
      redirect_uri: this.config.callbackUrl,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      access_type: 'offline',
      prompt: 'consent',
    });

    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  /**
   * Exchange authorization code for access token
   */
  async exchangeCodeForToken(code: string): Promise<GoogleTokenResponse> {
    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
        code,
        grant_type: 'authorization_code',
        redirect_uri: this.config.callbackUrl,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      logger.error('Google token exchange failed', { error });
      throw new Error('Failed to exchange code for token');
    }

    return response.json() as Promise<GoogleTokenResponse>;
  }

  /**
   * Get user info from Google
   */
  async getUserInfo(accessToken: string): Promise<GoogleUserInfo> {
    const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user info from Google');
    }

    return response.json() as Promise<GoogleUserInfo>;
  }

  /**
   * Verify and get user profile from Google
   */
  async verify(code: string): Promise<SocialProfile> {
    const tokenResponse = await this.exchangeCodeForToken(code);
    const userInfo = await this.getUserInfo(tokenResponse.access_token);

    const profile: SocialProfile = {
      id: userInfo.id,
      email: userInfo.email,
      displayName: userInfo.name,
      firstName: userInfo.given_name,
      lastName: userInfo.family_name,
      avatar: userInfo.picture,
      provider: 'google',
    };

    return profile;
  }
}

export const googleStrategy = new GoogleStrategy();
